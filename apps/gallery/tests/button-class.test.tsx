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

test("a disabled filled button takes the secondary face, and its content dims", async () => {
  const app = await open("./button-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const view = (id: string) => app.viewStyle(`id:${id}`);
  // The build-time theme has no disabled face of its own: the accent a filled button wears at
  // rest must not show through the disabled one, its paint (a gradient) included.
  expect(view("disabled-plain")?.backgroundColor).toBe(view("secondary")?.backgroundColor);
  expect(view("disabled-plain")?.backgroundColor).not.toBe(view("plain")?.backgroundColor);
  expect(view("disabled-plain")?.opacity).not.toBe(1);
  // A bare variant stays bare.
  expect(view("disabled-ghost")?.backgroundColor).toBe(view("ghost")?.backgroundColor);
});

test("an app's selected: class wins over an icon button's chosen fill", async () => {
  const app = await open("./button-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("icon-selected-over")).toBe(fill("over"));
  expect(fill("icon-selected-over")).not.toBe(fill("icon-selected"));
});

test("an app's aria-pressed: class wins while a toggle is on", async () => {
  const app = await open("./button-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("toggle-on-over")).toBe(fill("over"));
  expect(fill("toggle-on-over")).not.toBe(fill("toggle-on"));
});

test("style still wins over an app's class", async () => {
  const app = await open("./button-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("styled")).toBe(fill("styled-ref"));
  expect(fill("styled")).not.toBe(fill("over"));
});
