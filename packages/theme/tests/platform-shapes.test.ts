import { expect, mock, test } from "bun:test";

import { apple, material, nshGallery, shadcn, winui } from "../themes";

type Mode = "light" | "dark";
let mode: Mode = "light";
let themeFile = nshGallery.theme;

const makeSignal = <T>(initial: T) => {
  let value = initial;
  return Object.assign((() => value) as () => T, {
    set(next: T) {
      value = next;
    },
  });
};

await mock.module("nsh", () => ({
  platform: { os: "macos", desktop: true, idiom: "desktop" },
  colorScheme: () => mode,
  accentColor: () => null,
  signal: makeSignal,
  computed: (fn: () => unknown) => () => fn(),
  effect: () => {},
  pixelRatio: () => 2,
  reduceMotion: () => false,
  shadersAvailable: () => false,
  setTheme: (theme: typeof nshGallery.theme | null) => {
    themeFile = theme ?? nshGallery.theme;
  },
  Easing: {
    linear: (t: number) => t,
    out: (f: (t: number) => number) => f,
    in: (f: (t: number) => number) => f,
    inOut: (f: (t: number) => number) => f,
    cubic: (t: number) => t,
    bezier: () => (t: number) => t,
  },
  token: (name: string) => {
    if (name in themeFile.cssVars.theme) {
      const raw = themeFile.cssVars.theme[name];
      return name.startsWith("radius") ? Number.parseFloat(raw ?? "0") : raw;
    }
    return themeFile.cssVars[mode][name];
  },
}));

const { control } = await import("../runtime/controls");
const { colors, alpha } = await import("../runtime/colors");
const { feedback } = await import("../runtime/feedback");
const { selectTheme } = await import("../runtime/state");

test("spinner shape and progress sweep resolve per theme", () => {
  const expected = [
    [null, { shape: "ring", sweep: "single" }],
    [shadcn, { shape: "ring", sweep: "single" }],
    [material, { shape: "ring", sweep: "single" }],
    [apple, { shape: "petals", sweep: "single" }],
    [winui, { shape: "arc", sweep: "dual" }],
  ] as const;
  for (const [theme, values] of expected) {
    selectTheme(theme);
    expect({
      theme: theme?.id ?? "base",
      shape: control("spinner").shape,
      sweep: control("progress").sweep,
    }).toEqual({
      theme: theme?.id ?? "base",
      ...values,
    });
  }
  selectTheme(null);
});

test("Apple's focus ring resolves to its halo", () => {
  selectTheme(apple);
  expect(apple.spec.feedback.focus).toMatchObject({
    style: "halo",
    width: 3,
    offset: 0,
    haloOpacity: 0.5,
  });
  expect(feedback.focusRing()).toMatchObject({
    borderColor: colors.ring,
    outlineStyle: "solid",
    outlineWidth: 3,
    outlineOffset: 0,
    outlineColor: alpha(colors.ring, 0.5),
  });
  selectTheme(null);
});
