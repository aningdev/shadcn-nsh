import { expect, open, test } from "nsh/test";

// Radix's names for the base's placement: `side` is its `placement`, `align` stays, `sideOffset`
// is its `offset` (the gap) and `collisionPadding` its `margin` (the safe area).
test("side and align place the panel where the base's placement and align did", async () => {
  const app = await open("./popover-position.fixture.tsx", { clock: {} });
  await app.press("id:top-start");
  await app.waitFor("text:Top start body");
  await app.clock!.runFor(400);
  const trigger = app.layout("id:top-start")!;
  const panel = app.layout("id:top-start-panel")!;
  // Above the trigger, `sideOffset` away, its start edge on the trigger's.
  expect(Math.round(trigger.y - (panel.y + panel.height))).toBe(6);
  expect(Math.round(panel.x - trigger.x)).toBe(0);
});

test("sideOffset is the gap between the panel and its trigger", async () => {
  const app = await open("./popover-position.fixture.tsx", { clock: {} });
  await app.press("id:bottom-end");
  await app.waitFor("text:Bottom end body");
  await app.clock!.runFor(400);
  const trigger = app.layout("id:bottom-end")!;
  const panel = app.layout("id:bottom-end-panel")!;
  // Below the trigger, `sideOffset` away, its end edge on the trigger's.
  expect(Math.round(panel.y - (trigger.y + trigger.height))).toBe(10);
  expect(Math.round(panel.x + panel.width - (trigger.x + trigger.width))).toBe(0);
});

test("collisionPadding is the base's margin: the panel keeps that far from the window", async () => {
  const app = await open("./popover-position.fixture.tsx", { clock: {}, width: 390, height: 1400 });
  await app.press("id:padded");
  await app.waitFor("text:Padded body");
  await app.clock!.runFor(400);
  const panel = app.layout("id:padded-panel")!;
  // The trigger runs into the window's end edge; the panel stops `collisionPadding` short of it.
  expect(Math.round(panel.x + panel.width)).toBe(390 - 40);
});
