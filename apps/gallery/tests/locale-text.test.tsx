import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const FIXTURE = "./locale-text.fixture.tsx";

test("the numbers components write are in the app's language", async () => {
  const german = await openGallery(FIXTURE, { locale: "de-DE" });
  await german.waitFor("text:Upload");
  expect(german.texts()).toContain("42\u00a0%");
  expect(german.texts()).toContain("0,5");
  expect(german.texts()).toContain("2,4 MB");

  const english = await openGallery(FIXTURE, { locale: "en-US" });
  await english.waitFor("text:Upload");
  expect(english.texts()).toContain("42%");
  expect(english.texts()).toContain("0.5");
  expect(english.texts()).toContain("2.4 MB");
});

test("a time field counts hours on the user's clock, unless the app names one", async () => {
  // A 12-hour clock chosen on a German system: the setting decides, not the language.
  const twelve = await openGallery(FIXTURE, {
    locale: "de-DE",
    localeSettings: { hourCycle: "h12" },
  });
  await twelve.waitFor("text:Upload");
  expect(twelve.texts()).toContain("03");
  expect(twelve.texts()).toContain("PM");
  expect(twelve.texts()).toContain("16");

  const day = await openGallery(FIXTURE, {
    locale: "en-US",
    localeSettings: { hourCycle: "h23" },
  });
  await day.waitFor("text:Upload");
  expect(day.texts()).toContain("15");
  expect(day.texts()).not.toContain("PM");
});

test("filled tabs and segments cap their text; underlined tabs grow with it", async () => {
  const heights = async (fontScale: number) => {
    const app = await openGallery(FIXTURE, { fontScale });
    await app.waitFor("text:Upload");
    return ["Filled tab", "Segment", "Lined tab"].map(
      (label) => app.layout(`text:${label}`)?.height ?? 0,
    );
  };
  const [filled, segment, lined] = await heights(1);
  const [filledLarge, segmentLarge, linedLarge] = await heights(2);
  expect(filledLarge! / filled!).toBeLessThan(1.5);
  expect(segmentLarge! / segment!).toBeLessThan(1.5);
  expect(linedLarge! / lined!).toBeGreaterThan(1.8);
});
