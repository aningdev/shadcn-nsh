import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a DatePickerTrigger takes the test id and the name it is given", async () => {
  const app = await openGallery("./date-trigger.fixture.tsx");
  expect(app.count("id:due-date")).toBe(1);
  expect(app.count("label:Due date")).toBe(1);
  await app.press("id:due-date");
  await app.waitFor("text:15");
});

test("a DatePickerTrigger's string child follows the value it is built from", async () => {
  const app = await openGallery("./date-trigger.fixture.tsx");
  await app.waitFor("text:No date");
  await app.press("text:Pick");
  await app.waitFor("text:On 2031-06-12");
  expect(app.count("text:No date")).toBe(0);
});
