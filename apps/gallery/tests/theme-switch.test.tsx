import { expect, open, test } from "nsh/test";

/** What the probe page rendered, by the `key:value` line each reading is, and the drawn raised
 * button's fill (`app.viewStyle` reports a view's fill, its opacity and its effective opacity). */
type Look = {
  fill: string;
  run: string;
  rail: string;
  theme: string;
  appearance: string;
};

const read = (texts: string[], key: string) =>
  texts.find((text) => text.startsWith(`${key}:`))?.slice(key.length + 1) ?? "";

const look = (app: Awaited<ReturnType<typeof open>>): Look => ({
  fill: app.viewStyle("id:raised")?.backgroundColor ?? "none",
  run: read(app.texts(), "run"),
  rail: read(app.texts(), "rail"),
  theme: read(app.texts(), "theme"),
  appearance: read(app.texts(), "appearance"),
});

/** A color the engine resolved: `#rrggbbaa`, what a `var(--token)` alias reads as. */
const resolved = /^#[0-9a-f]{6,8}$/i;

/** A run is a gradient in every theme: one color at both stops where the theme draws it flat. A
 * stop is a named alias by then, and the themes' remaining literals are `oklch()` the engine reads. */
const oneGradient = /^linear-gradient\(180deg, .+ 0%, .+ 100%\)$/;

/** A rail: its 1-point edge, resolved, and the shade it hangs off where the theme draws one. */
const railShape = /^inset 0 0 0 1px .+(, .+)?$/;

test("selectTheme swaps a drawn button's fill to the neutral theme, and null brings it back", async () => {
  const app = await open("./theme-switch.fixture.tsx");
  await app.setColorScheme("light");
  const ink = app.spanStyle("text:Ink").color;

  const before = look(app);
  expect(before.theme).toBe("build-time");
  expect(before.fill).toMatch(resolved);
  expect(before.run).toMatch(oneGradient);
  expect(before.rail).toMatch(railShape);

  await app.press("text:Shadcn");

  const after = look(app);
  expect(after.theme).toBe("shadcn");
  expect(after.fill).toMatch(resolved);
  expect(after.run).toMatch(oneGradient);
  expect(after.rail).toBe("none");
  // Another theme, another fill and another run: the neutral theme's raised face is a step darker,
  // and its run runs the chart ramp instead of the brand one.
  expect(after.fill).not.toBe(before.fill);
  expect(after.run).not.toBe(before.run);
  // The tokens came with the finishes: the same text, another color.
  expect(app.spanStyle("text:Ink").color).not.toBe(ink);

  await app.press("text:Build-time");

  expect(app.texts().length).toBeGreaterThan(0);
  expect(look(app)).toEqual(before);
  expect(app.spanStyle("text:Ink").color).toBe(ink);
});

test("an appearance change reaches both themes", async () => {
  const app = await open("./theme-switch.fixture.tsx");
  await app.setColorScheme("light");

  await app.press("text:Shadcn");
  const light = look(app);
  expect(light.theme).toBe("shadcn");
  expect(light.fill).toMatch(resolved);

  await app.setColorScheme("dark");
  const dark = look(app);
  expect(dark).toMatchObject({ theme: "shadcn", appearance: "dark" });
  expect(dark.fill).toMatch(resolved);
  expect(dark.run).toMatch(oneGradient);
  expect(dark.rail).toBe("none");
  expect(dark.fill).not.toBe(light.fill);
  expect(dark.run).not.toBe(light.run);

  await app.press("text:Build-time");
  const back = look(app);
  expect(back.fill).toMatch(resolved);
  expect(back.run).toMatch(oneGradient);
  expect(back.rail).toMatch(railShape);
  expect(back.fill).not.toBe(dark.fill);
});

test("a theme setTheme refuses throws and leaves the finishes as they were", async () => {
  const app = await open("./theme-switch.fixture.tsx");
  await app.setColorScheme("light");
  await app.press("text:Shadcn");
  const before = look(app);

  await app.press("text:Broken");

  const texts = app.texts();
  expect(read(texts, "failure")).toBe("TypeError");
  expect(look(app)).toEqual(before);
});
