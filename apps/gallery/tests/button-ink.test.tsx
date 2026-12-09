import { colors, font } from "@shadcn-nsh/theme";
import { expect, open, test } from "nsh/test";

// The label's ink and weight ride on the control as classes, so an app's `class` restyles the label
// in every state — plain, selected, pressed, disabled — without a look style to beat.
test("an app's class restyles a button's label ink in every state", async () => {
  const app = await open("./button-ink.fixture.tsx", { platform: "macos", reducedMotion: true });
  const ink = (text: string) => app.spanStyle(`text:${text}`)?.color;
  expect(ink("Ink plain")).toBe(colors.primaryForeground);
  expect(ink("Ink over")).toBe(colors.destructive);
  expect(ink("Ink on")).toBe(colors.destructive);
  expect(ink("Dimmer")).not.toBe(colors.primaryForeground);
  expect(ink("Dim over")).toBe(colors.destructive);
});

test("a button's label takes the theme's label weight from the control's class", async () => {
  const app = await open("./button-ink.fixture.tsx", { platform: "macos", reducedMotion: true });
  const weight = (text: string) => app.spanStyle(`text:${text}`)?.fontWeight;
  expect(weight("Ink plain")).toBe(font.weight("label"));
  expect(weight("Toggle on")).toBe(font.weight("label"));
});

test("an open trigger's face is an aria-expanded: class the app can beat", async () => {
  const app = await open("./button-ink.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("expanded")).not.toBe(fill("secondary"));
  expect(fill("expanded-over")).toBe(fill("secondary-ref"));
});

test("a toggle's label ink follows its press state, and the app's aria-pressed: class wins", async () => {
  const app = await open("./button-ink.fixture.tsx", { platform: "macos", reducedMotion: true });
  const ink = (text: string) => app.spanStyle(`text:${text}`)?.color;
  expect(ink("Toggle off")).toBe(colors.mutedForeground);
  expect(ink("Toggle on")).not.toBe(colors.mutedForeground);
  expect(ink("Toggle over")).toBe(colors.destructive);
});
