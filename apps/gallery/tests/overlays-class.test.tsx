import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// An overlay's look is classes: the app's `class` after them wins, and `style` wins over every
// class. The panels are read through the parts that carry a painted node of their own (a popover's
// surface, an image viewer's ground) and through the ink a panel hands down to the text it holds.
test("an app's class restyles the panel an overlay paints", async () => {
  const app = await openGallery("./overlays-class.fixture.tsx");
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("pop-over")).toBe(fill("ref-fill"));
  expect(fill("pop-over")).not.toBe(fill("pop-plain"));
  expect(fill("view-over-ground")).toBe(fill("ref-fill"));
  expect(fill("view-over-ground")).not.toBe(fill("view-plain-ground"));
});

test("an app's ink class reaches the text an overlay's panel holds", async () => {
  const app = await openGallery("./overlays-class.fixture.tsx");
  const ink = (text: string) => app.spanStyle(`text:${text}`).color;
  expect(ink("Dialog over text")).toBe(ink("Reference ink"));
  expect(ink("Dialog over text")).not.toBe(ink("Dialog plain text"));
  // A sheet's title takes the class on its own part, having an ink of its own.
  expect(ink("Sheet over text")).toBe(ink("Reference ink"));
});

test("style still wins over an app's class on an overlay", async () => {
  const app = await openGallery("./overlays-class.fixture.tsx");
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  const ink = (text: string) => app.spanStyle(`text:${text}`).color;
  expect(fill("pop-styled")).toBe(fill("ref-accent"));
  expect(fill("pop-styled")).not.toBe(fill("ref-fill"));
  expect(ink("Dialog styled text")).toBe(ink("Accent ink"));
  expect(ink("Dialog styled text")).not.toBe(ink("Reference ink"));
});
