import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a calendar whose value is the last date there is shows a month", async () => {
  const app = await openGallery("./calendar-last-date.fixture.tsx");
  expect(app.shows("text:December")).toBe(true);
  expect(app.shows("text:31")).toBe(true);
});
