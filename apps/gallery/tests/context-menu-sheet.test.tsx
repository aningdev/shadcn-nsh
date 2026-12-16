import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("ContextMenuContent accepts an explicit sheet presentation and grabber content", async () => {
  const app = await openGallery("./context-menu-sheet.fixture.tsx", { width: 390, height: 844 });
  await app.rightClick("text:Context area");
  await app.waitFor("text:Copy context row");
  expect(app.shows("text:Grip marker")).toBe(true);
  const row = app.layout("text:Copy context row")!;
  expect(844 - (row.y + row.height)).toBeLessThan(160);
});
