import { expect, open, test } from "nsh/test";

// `onChangeStart` is a range's start while the end is still to pick; the value follows only a
// complete range, and a start the app did not write as its value goes when the popup closes.
test("Dates: a range reports its start, and a half range goes when the popup closes", async () => {
  const app = await open("./date-picker-range.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.press("id:stay-date");
  await app.waitFor("role:button[2026-05-10]");
  // The app's header and footer around the calendar.
  expect(app.shows("text:Check in")).toBe(true);
  expect(app.shows("id:stay-footer")).toBe(true);
  await app.press("role:button[2026-05-10]");
  await app.wait(50);
  expect(app.texts()).toContain("start=2026-05-10..");
  expect(app.texts()).toContain("stay=none");
  // The picker shows the start while the end is to pick, as its calendar's band does.
  expect(app.shows("text:2026-05-10 – …")).toBe(true);

  await app.keyboard.press("escape");
  await app.wait(50);
  // Nothing was committed, and the value the app knows did not change: the half range is gone,
  // and the trigger is back to the default range.
  expect(app.texts()).toContain("stay=none");
  expect(app.shows("text:2026-05-01 – 2026-05-07")).toBe(true);

  await app.press("id:stay-date");
  await app.waitFor("role:button[2026-05-12]");
  // A preset's description is a second line, so the button is taller than a control row.
  expect(app.layout("role:button[This week]")?.height).toBeGreaterThan(28);
  expect(app.shows("text:May 1 – May 7")).toBe(true);
  await app.press("role:button[2026-05-10]");
  await app.wait(50);
  await app.press("role:button[2026-05-12]");
  await app.wait(50);
  // A complete range is the value.
  expect(app.texts()).toContain("stay=2026-05-10..2026-05-12");
});
