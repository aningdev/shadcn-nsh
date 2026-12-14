import { expect, open, test } from "nsh/test";

// A disclosure-family look is classes: the app's `class` after them wins, a state variant of the
// app's wins only in that state, and `style` wins over every class.
test("an app's class restyles a trigger, a separator, a tree and a carousel control", async () => {
  const app = await open("./disclosure-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("acc-over")).not.toBe(fill("acc-plain"));
  expect(fill("col-over")).not.toBe(fill("col-plain"));
  expect(fill("sep-over")).not.toBe(fill("sep-plain"));
  expect(fill("tree-over")).toBe(fill("acc-over"));
  expect(fill("prev-over")).toBe(fill("acc-over"));
  expect(fill("next-over")).toBe(fill("acc-over"));
  expect(fill("prev-plain")).not.toBe(fill("prev-over"));
  expect(fill("dot-over")).toBe(fill("acc-over"));
});

test("an app's state class wins over the look's state, and only in that state", async () => {
  const app = await open("./disclosure-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  const opacity = (id: string) => app.viewStyle(`id:${id}`)?.opacity;
  expect(fill("col-rule-on")).toBe(fill("col-over"));
  expect(fill("item-on")).toBe(fill("acc-over"));
  expect(fill("item-off")).not.toBe(fill("acc-over"));
  // A dot keeps no index: it hides on the slide shown through its item's `group-selected:` state.
  expect(opacity("dot-on")).toBe(0);
  expect(opacity("dot-off")).not.toBe(0);
  // A disabled item's trigger keeps the row's fade, a style of the look's, and the app's class
  // still restyles its fill.
  expect(opacity("acc-disabled")).toBeLessThan(1);
  expect(fill("acc-disabled")).toBe(fill("acc-plain"));
});

test("style still wins over an app's class", async () => {
  const app = await open("./disclosure-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("acc-styled")).toBe(fill("accent-ref"));
  expect(fill("acc-styled")).not.toBe(fill("acc-over"));
});
