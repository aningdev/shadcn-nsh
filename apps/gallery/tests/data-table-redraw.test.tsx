import { expect, open, test } from "nsh/test";

test("a new selection draws only the old and the new row again, and new columns still arrive", async () => {
  const app = await open("./data-table-redraw.fixture.tsx", { width: 480, height: 1000 });
  await app.waitFor("text:Row 3");
  await app.press("text:Read");
  expect(app.texts()).toContain("drawn=20");

  await app.press("text:Next row");
  await app.press("text:Read");
  expect(app.texts()).toContain("drawn=2");

  await app.press("text:New columns");
  expect(app.shows("text:Amount")).toBe(true);
  expect(app.shows("text:Total")).toBe(false);
});
