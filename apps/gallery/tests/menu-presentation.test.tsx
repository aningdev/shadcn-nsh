import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const WINDOW = { width: 390, height: 844 };

test("MenuContent chooses a sheet or a popup explicitly and draws the grabber content", async () => {
  const app = await openGallery("./menu-presentation.fixture.tsx", WINDOW);
  await app.press("text:Open sheet menu");
  await app.waitFor("text:Sheet row");
  expect(app.shows("text:Grip marker")).toBe(true);
  const sheetRow = app.layout("text:Sheet row")!;
  // The sheet rises from the bottom: a row near the window's end, below a popup's trigger.
  expect(WINDOW.height - (sheetRow.y + sheetRow.height)).toBeLessThan(120);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Sheet row"));

  await app.press("text:Open popover menu");
  await app.waitFor("text:Popover row");
  expect(app.shows("text:Grip marker")).toBe(false);
  const trigger = app.layout("text:Open popover menu")!;
  const popupRow = app.layout("text:Popover row")!;
  expect(popupRow.y).toBeGreaterThanOrEqual(trigger.y + trigger.height);
  expect(popupRow.y).toBeLessThan(240);
});
