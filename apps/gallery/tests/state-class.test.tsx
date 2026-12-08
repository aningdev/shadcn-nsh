import { expect, open, test } from "nsh/test";

// A look's hover and open states are classes: an app's state variant paints in that state only, and
// a hover look is read again when the theme changes.
test("an app's hover: class paints a button's ground under the pointer", async () => {
  const app = await open("./state-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  const rest = fill("hover-over");
  expect(rest).toBe(fill("plain"));
  await app.hover("id:hover-over");
  expect(fill("hover-over")).not.toBe(rest);
  await app.hover("id:plain");
  expect(fill("hover-over")).toBe(rest);
});

test("a button's hover look follows a theme switch", async () => {
  const app = await open("./state-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  await app.hover("id:plain");
  const before = fill("plain");
  await app.press("text:Theme apple");
  await app.hover("id:plain");
  const after = fill("plain");
  expect(after).not.toBe(before);
  await app.press("text:Theme build-time");
  await app.hover("id:plain");
  expect(fill("plain")).toBe(before);
});

test("an app's aria-expanded: class on a select trigger applies while its list is open", async () => {
  const app = await open("./state-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  const rest = fill("select");
  expect(rest).toBe(fill("select-plain"));
  await app.press("id:select");
  expect(fill("select")).not.toBe(rest);
  expect(fill("select-plain")).toBe(rest);
});
