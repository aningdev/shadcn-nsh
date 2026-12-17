import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// The trigger writes its date in the user's short date pattern and its time in the user's hour
// cycle; month words in the calendar come from Intl, not from a list in the library.
test("Dates: the trigger and calendar follow the user's date settings", async () => {
  const app = await openGallery("./date-locale.fixture.tsx", {
    locale: "de-DE",
    localeSettings: { hourCycle: "h23", firstDayOfWeek: 1 },
  });
  await app.waitFor("text:03.12.26");
  expect(app.shows("text:03.12.26 15:05")).toBe(true);
  expect(app.shows("text:März")).toBe(true);

  const chinese = await openGallery("./date-locale.fixture.tsx", {
    locale: "zh-CN",
    localeSettings: { hourCycle: "h23" },
  });
  await chinese.waitFor("text:2026/12/3");
  expect(chinese.shows("text:2026/12/3 15:05")).toBe(true);
  expect(chinese.shows("text:三月")).toBe(true);

  const en = await openGallery("./date-locale.fixture.tsx", {
    locale: "en-US",
    localeSettings: { hourCycle: "h12" },
  });
  await en.waitFor("text:12/3/26");
  expect(en.shows("text:12/3/26 3:05 PM")).toBe(true);
  expect(en.shows("text:March")).toBe(true);

  const canadian = await openGallery("./date-locale.fixture.tsx", {
    locale: "en-CA",
    localeSettings: { hourCycle: "h23" },
  });
  await canadian.waitFor("text:2026-12-03");
  expect(canadian.shows("text:2026-12-03 15:05")).toBe(true);
  expect(canadian.shows("text:March")).toBe(true);
});

// English text on a Chinese region (Windows: display language English, regional format Chinese):
// the date keeps the region's pattern, but its words are in the language the app's text is in.
test("Dates: month names follow the app's text language, not the region format", async () => {
  const app = await openGallery("./date-locale.fixture.tsx", {
    locale: "zh-CN",
    localeSettings: { languages: ["en-US"], hourCycle: "h23" },
  });
  await app.waitFor("text:2026/12/3 15:05");
  expect(app.shows("text:March")).toBe(true);
  expect(app.shows("text:三月")).toBe(false);
});
