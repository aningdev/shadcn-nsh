import { expect, open, test } from "nsh/test";

// A button's look is classes: the app's `class` after them wins, a state variant of the app's
// wins only in that state, and `style` wins over every class.
test("an app's class restyles a button's fill", async () => {
  const app = await open("./button-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("over")).not.toBe(fill("plain"));
  expect(fill("icon-over")).toBe(fill("over"));
  expect(fill("round-over")).toBe(fill("over"));
  expect(fill("icon-over")).not.toBe(fill("icon"));
  expect(fill("round-over")).not.toBe(fill("round"));
});

test("an app's selected: class wins over the look's selected fill, and only when selected", async () => {
  const app = await open("./button-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("selected-rule-on")).toBe(fill("over"));
  expect(fill("selected-plain")).not.toBe(fill("over"));
  expect(fill("selected-rule-off")).toBe(fill("plain"));
});

test("style still wins over an app's class", async () => {
  const app = await open("./button-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("styled")).toBe(fill("styled-ref"));
  expect(fill("styled")).not.toBe(fill("over"));
});
