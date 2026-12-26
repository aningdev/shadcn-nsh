import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a table's cells follow its columns when the rows stay the same", async () => {
  const app = await openGallery("./data-table-columns.fixture.tsx");
  await app.waitFor("text:Ada");
  await app.press("text:Drop the first");
  await app.waitUntil(() => !app.shows("text:Name"));
  expect(app.shows("text:Oslo")).toBe(true);
  expect(app.shows("text:12")).toBe(true);
  expect(app.shows("text:Ada")).toBe(false);
});
