import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const };

/** The thumb's own opacity, as the fixture's `data-dragging:opacity-40` class sets it. */
const thumbOpacity = (app: { viewStyle: (selector: string) => { opacity: number } | null }) =>
  app.viewStyle("label:Level")?.opacity;

test("a press moves the thumb and holds its drag state until the release", async () => {
  const app = await open("./slider-drag.fixture.tsx", desktop);
  expect(thumbOpacity(app)).toBe(1);
  await app.dragAndHold("label:Level", { x: 20 });
  // From the press, before the move matters: the drag state is on, so the thumb's pressed size
  // applies while a drag moves it (`active:` would only know the press, not the drag).
  expect(thumbOpacity(app)).toBeLessThan(1);
  expect(thumbOpacity(app)).toBeGreaterThan(0.3);
  await app.drop();
  expect(thumbOpacity(app)).toBe(1);
  expect(app.texts()).not.toContain("level=0");
});
