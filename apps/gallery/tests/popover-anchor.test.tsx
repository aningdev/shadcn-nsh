import { expect, open, test } from "nsh/test";

// `anchor` hangs the panel on another view in the same root, not on the trigger: the trigger
// stays where it is, the panel starts at the anchor's edge.
test("a Popover hangs on the view its anchor names, not on its trigger", async () => {
  const app = await open("./popover-anchor.fixture.tsx", { width: 640, height: 520 });
  await app.press("text:More");
  await app.waitFor("text:Anchored body");
  await app.wait(400);
  const anchor = app.layout("id:anchor")!;
  const trigger = app.layout("text:More")!;
  const panel = app.layout("id:anchored-panel")!;
  expect(Math.round(panel.x - anchor.x)).toBe(0);
  expect(panel.y).toBeGreaterThanOrEqual(anchor.y + anchor.height + 6);
  expect(panel.y).toBeLessThanOrEqual(anchor.y + anchor.height + 10);
  expect(Math.abs(panel.x - trigger.x)).toBeGreaterThan(100);
});
