// The preferences store: the defaults until storage answers, each kept choice checked against
// what the app offers now, every choice applied at once and kept as one JSON entry, a theme still
// loading dropped when another is chosen, and the choices another tab keeps followed.

import { beforeEach, expect, mock, spyOn, test } from "bun:test";

const makeSignal = <T>(initial: T) => {
  let value = initial;
  const read = (() => value) as (() => T) & { set: (next: T) => void };
  read.set = (next: T) => {
    value = next;
  };
  return read;
};

let stored: Record<string, string> = {};
let listeners: ((change: { key?: string | null; value?: string | null }) => void)[] = [];
let failWrites = false;
const applied: string[] = [];

await mock.module("nsh", () => ({
  signal: (initial: unknown) => makeSignal(initial),
  untracked: <T>(read: () => T) => read(),
  setColorScheme: (scheme: string) => applied.push(`scheme:${scheme}`),
  Storage: {
    getItem: async (key: string) => stored[key] ?? null,
    setItem: async (key: string, value: string) => {
      if (failWrites) throw new Error("full");
      stored[key] = value;
    },
    on: (_event: "change", listener: (typeof listeners)[number]) => {
      listeners.push(listener);
      return () => {};
    },
  },
}));
await mock.module("nsh/i18n", () => ({
  setLocale: (tag: string | null) => applied.push(`locale:${tag}`),
}));
await mock.module("../../theme/index.ts", () => ({
  selectTheme: (theme: { id: string } | null, accent: string | null) =>
    applied.push(`theme:${theme?.id ?? "preset"}${accent === null ? "" : ` ${accent}`}`),
}));

const { createPreferences } = await import("../lib/preferences");

const spec = {
  key: "preferences",
  theme: { options: ["native", "apple", "lazy"], default: "native" },
  appearance: { default: "system" },
  locale: { options: ["en", "zh"], default: null },
} as const;

let resolveLazy: (theme: { id: string }) => void = () => {};
// The theme module is mocked, so a theme here is only its id.
const themeOf = ((id: string) =>
  id === "lazy"
    ? new Promise<{ id: string }>((resolve) => (resolveLazy = resolve))
    : { id }) as never;

beforeEach(() => {
  stored = {};
  listeners = [];
  failWrites = false;
  applied.length = 0;
});

test("before restore the store holds the defaults and applies nothing", () => {
  const preferences = createPreferences(spec, { theme: themeOf });
  expect(preferences.value()).toEqual({ theme: "native", appearance: "system", locale: null });
  expect(applied).toEqual([]);
});

test("restore applies the kept choices, the defaults where nothing is kept", async () => {
  stored.preferences = JSON.stringify({ theme: "apple", appearance: "dark" });
  const preferences = createPreferences(spec, { theme: themeOf });
  await preferences.restore();
  expect(preferences.value()).toEqual({ theme: "apple", appearance: "dark", locale: null });
  expect(applied).toEqual(["theme:apple", "scheme:dark", "locale:null"]);
});

test("a kept choice the app no longer offers, or an entry that is not JSON, falls back", async () => {
  stored.preferences = JSON.stringify({ theme: "gone", appearance: "sepia", locale: "fr" });
  const first = createPreferences(spec, { theme: themeOf });
  await first.restore();
  expect(first.value()).toEqual({ theme: "native", appearance: "system", locale: null });

  stored.preferences = "dark";
  const second = createPreferences(spec, { theme: themeOf });
  await second.restore();
  expect(second.value()).toEqual({ theme: "native", appearance: "system", locale: null });
});

test("set applies only what changed and keeps the whole set as one entry", async () => {
  const preferences = createPreferences(spec, { theme: themeOf });
  await preferences.restore();
  applied.length = 0;
  preferences.set({ locale: "zh" });
  expect(applied).toEqual(["locale:zh"]);
  await Promise.resolve();
  expect(JSON.parse(stored.preferences!)).toEqual({
    theme: "native",
    appearance: "system",
    locale: "zh",
  });
  preferences.set({ locale: null });
  expect(preferences.value().locale).toBeNull();
});

test("a choice the spec does not offer is ignored", async () => {
  const preferences = createPreferences(spec, { theme: themeOf });
  await preferences.restore();
  applied.length = 0;
  preferences.set({ theme: "gone" as never });
  expect(preferences.value().theme).toBe("native");
  expect(applied).toEqual([]);
});

test("a theme still loading is dropped when another is chosen", async () => {
  const preferences = createPreferences(spec, { theme: themeOf });
  await preferences.restore();
  applied.length = 0;
  preferences.set({ theme: "lazy" });
  preferences.set({ theme: "apple" });
  resolveLazy({ id: "lazy" });
  await Promise.resolve();
  expect(applied).toEqual(["theme:apple"]);
});

test("restore waits for a kept theme that is still loading", async () => {
  stored.preferences = JSON.stringify({ theme: "lazy", appearance: "dark" });
  const preferences = createPreferences(spec, { theme: themeOf });
  let settled = false;
  const restoring = preferences.restore().then(() => (settled = true));
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(settled).toBe(false);
  expect(preferences.value().theme).toBe("lazy");
  resolveLazy({ id: "lazy" });
  await restoring;
  expect(applied).toEqual(["scheme:dark", "locale:null", "theme:lazy"]);
});

test("a theme that does not load is logged, and restore still settles", async () => {
  stored.preferences = JSON.stringify({ theme: "lazy" });
  const logged = spyOn(console, "error").mockImplementation(() => {});
  const preferences = createPreferences(spec, {
    theme: () => Promise.reject(new Error("offline")),
  });
  await preferences.restore();
  expect(applied).toEqual(["scheme:system", "locale:null"]);
  expect(logged.mock.calls[0]?.[0]).toBe('The theme "lazy" did not load.');
  logged.mockRestore();
});

const accented = {
  key: "preferences",
  theme: spec.theme,
  accent: { options: ["system", "#af52de"], default: null },
} as const;

test("the accent is applied with the theme it is chosen under, once per change", async () => {
  stored.preferences = JSON.stringify({ theme: "apple", accent: "#af52de" });
  const preferences = createPreferences(accented, { theme: themeOf });
  await preferences.restore();
  expect(applied).toEqual(["theme:apple #af52de"]);
  preferences.set({ theme: "native" });
  preferences.set({ accent: null });
  preferences.set({ theme: "apple", accent: "system" });
  expect(applied.slice(1)).toEqual(["theme:native #af52de", "theme:native", "theme:apple system"]);
});

test("an accent the app does not offer falls back to what the theme states", async () => {
  stored.preferences = JSON.stringify({ accent: "#000000" });
  const preferences = createPreferences(accented, { theme: themeOf });
  await preferences.restore();
  expect(preferences.value().accent).toBeNull();
});

test("an accent chosen while its theme loads is the one drawn", async () => {
  const preferences = createPreferences(accented, { theme: themeOf });
  await preferences.restore();
  applied.length = 0;
  preferences.set({ theme: "lazy" });
  const first = resolveLazy;
  preferences.set({ accent: "#af52de" });
  first({ id: "lazy" });
  resolveLazy({ id: "lazy" });
  await Promise.resolve();
  expect(applied).toEqual(["theme:lazy #af52de"]);
});

test("an accent without themes is drawn into the build-time theme", async () => {
  const preferences = createPreferences({
    key: "accent",
    accent: { options: ["#af52de"], default: "#af52de" },
  });
  await preferences.restore();
  expect(applied).toEqual(["theme:preset #af52de"]);
});

test("a write storage refuses leaves the choice in effect for this run", async () => {
  const preferences = createPreferences(spec, { theme: themeOf });
  await preferences.restore();
  failWrites = true;
  preferences.set({ appearance: "light" });
  await Promise.resolve();
  expect(preferences.value().appearance).toBe("light");
  expect(stored.preferences).toBeUndefined();
});

test("choices another tab keeps are followed; other keys are not", async () => {
  const preferences = createPreferences(spec, { theme: themeOf });
  await preferences.restore();
  await preferences.restore();
  expect(listeners).toHaveLength(1);
  applied.length = 0;
  listeners[0]!({ key: "draft", value: "{}" });
  expect(applied).toEqual([]);
  listeners[0]!({ key: "preferences", value: JSON.stringify({ appearance: "dark" }) });
  expect(preferences.value().appearance).toBe("dark");
  expect(applied).toEqual(["scheme:dark"]);
  // Every entry removed: back to the defaults.
  listeners[0]!({ key: null, value: null });
  expect(preferences.value().appearance).toBe("system");
});

test("a spec without a preference neither applies nor keeps it", async () => {
  const preferences = createPreferences({ key: "look", appearance: { default: "dark" } });
  await preferences.restore();
  expect(preferences.value()).toEqual({ appearance: "dark" });
  expect(applied).toEqual(["scheme:dark"]);
});
