import { expect, open, test } from "nsh/test";

// The dates family's look is classes: the app's `class` after them wins, a state variant of the
// app's wins only in that state, and `style` wins over every class.
const openDates = () =>
  open("./dates-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 760,
    height: 1500,
  });

test("an app's class restyles a calendar day, a table row and cell, and a trigger", async () => {
  const app = await openDates();
  const fill = (selector: string) => app.viewStyle(selector)?.backgroundColor;
  const destructive = fill("id:ref-destructive");
  // A day's fill: the look paints its chosen day, the app's class over it.
  expect(fill("role:button[2026-12-17]")).not.toBe(destructive);
  expect(fill("role:button[2026-10-17]")).toBe(destructive);
  // A rest day has no fill of the look's; `itemClass` paints every item of the calendar it is on.
  expect(fill("role:button[2026-12-18]")).toBeUndefined();
  expect(fill("role:button[2026-10-18]")).toBe(destructive);
  // A row's fill and a cell's ink.
  expect(fill("id:row-over")).toBe(destructive);
  expect(fill("id:row")).toBeUndefined();
  expect(app.spanStyle("text:Over").color).toBe(destructive);
  expect(app.spanStyle("text:Plain").color).not.toBe(destructive);
  // A pressed field's fill.
  expect(fill("id:trigger-over")).toBe(destructive);
  expect(fill("id:trigger")).not.toBe(destructive);
});

test("an app's state class wins only in that state", async () => {
  const app = await openDates();
  const fill = (selector: string) => app.viewStyle(selector)?.backgroundColor;
  const destructive = fill("id:ref-destructive");
  // `selected:` paints the chosen day of the calendar that asked for it, and no other day.
  expect(fill("role:button[2026-07-17]")).toBe(destructive);
  expect(fill("role:button[2026-07-18]")).toBe(fill("role:button[2026-12-18]"));
  // A chosen row keeps the look's fill while the app gives it none, and the app's `selected:`
  // class paints it when it does.
  expect(fill("id:row-chosen-look")).not.toBe(destructive);
  expect(fill("id:row-chosen-look")).not.toBe(fill("id:row"));
  expect(fill("id:row-chosen")).toBe(destructive);
});

test("style still wins over an app's class", async () => {
  const app = await openDates();
  const fill = (selector: string) => app.viewStyle(selector)?.backgroundColor;
  const accent = fill("id:ref-accent");
  // A day's `itemStyle` over its `itemClass`; the app's own style over its own class.
  expect(fill("role:button[2026-09-17]")).toBe(accent);
  expect(fill("role:button[2026-09-17]")).toBe(fill("role:button[2026-08-17]"));
  expect(fill("id:row-styled")).toBe(accent);
  expect(fill("id:row-styled")).toBe(fill("id:row-styled-ref"));
  expect(fill("id:trigger-styled")).toBe(accent);
  expect(fill("id:trigger-styled")).toBe(fill("id:trigger-styled-ref"));
});
