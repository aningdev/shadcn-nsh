import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// nsh#5612: on Windows a focused resize handle takes the arrow keys and moves its seam (base's
// keyboard handling); the indicator draws the keyboard focus ring through its group.
test("Resizable: a focused handle follows the arrow keys on Windows", async () => {
  const app = await openGallery("./resizable-keys.fixture.tsx", { platform: "windows" });
  const width = () => app.layout("id:left-pane")?.width ?? 0;
  const startWidth = width();
  await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.waitUntil(() => width() > startWidth);
  const wider = width();
  await app.keyboard.press("left");
  await app.waitUntil(() => width() < wider);
  expect(width()).toBeLessThanOrEqual(wider);
});
