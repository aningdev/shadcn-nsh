import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// `onChangeStart` is a range's start while the end is still to pick; the value follows only a
// complete range, and a start the app did not write as its value goes when the popup closes.
test("Dates: a range reports its start, and a half range goes when the popup closes", async () => {
  const app = await openGallery("./date-picker-range.fixture.tsx");
  await app.press("id:stay-date");
  await app.waitFor("role:button[2026-05-10]");
  expect(app.shows("label:Previous month")).toBe(true);
  expect(app.shows("label:Next month")).toBe(true);
  // The app's header and footer around the calendar.
  expect(app.shows("text:Check in")).toBe(true);
  expect(app.shows("id:stay-footer")).toBe(true);
  await app.press("role:button[2026-05-10]");
  await app.waitUntil(() => app.texts().includes("start=2026-05-10.."));
  expect(app.texts()).toContain("start=2026-05-10..");
  expect(app.texts()).toContain("stay=none");
  // The picker shows the start while the end is to pick, as its calendar's band does.
  expect(app.shows("text:5/10/26 – …")).toBe(true);

  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts().includes("stay=none"));
  // Nothing was committed, and the value the app knows did not change: the half range is gone,
  // and the trigger is back to the default range.
  expect(app.texts()).toContain("stay=none");
  expect(app.shows("text:5/1/26 – 5/7/26")).toBe(true);

  await app.press("id:stay-date");
  await app.waitFor("role:button[2026-05-12]");
  // A preset's description is a second line, so the button is taller than a control row.
  expect(app.layout("role:button[This week]")?.height).toBeGreaterThan(28);
  expect(app.shows("text:May 1 – May 7")).toBe(true);
  await app.press("role:button[2026-05-10]");
  await app.press("role:button[2026-05-12]");
  await app.waitUntil(() => app.texts().includes("stay=2026-05-10..2026-05-12"));
  // A complete range is the value.
  expect(app.texts()).toContain("stay=2026-05-10..2026-05-12");
  expect(app.texts()).toContain("stayWhy=itemPress pointer");
});

// The presets' column is one Tab stop: Down moves to the next preset and Return chooses it.
test("Dates: the presets are one keyboard stop and the arrows choose between them", async () => {
  const app = await openGallery("./date-picker-range.fixture.tsx");
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("role:button[2026-05-10]");
  for (let i = 0; i < 5; i++) await app.keyboard.press("shift+tab");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.texts().includes("stay=2026-05-08..2026-05-14"));
  expect(app.texts()).toContain("stay=2026-05-08..2026-05-14");
  expect(app.texts()).toContain("stayWhy=itemPress keyboard");
  expect(app.texts()).toContain("open=false");
  expect(app.shows("role:button[2026-05-10]")).toBe(false);
});

// A controlled picker whose app writes the start as its value: closing on the half reports the
// last complete range through `onChange`, so the app's state returns to a complete range.
test("Dates: a controlled range returns to its last complete value when the popup closes on a half", async () => {
  const app = await openGallery("./date-picker-range.fixture.tsx");
  await app.press("id:held-date");
  await app.waitFor("role:button[2026-06-10]");
  await app.press("role:button[2026-06-10]");
  await app.waitUntil(() => app.texts().includes("held=2026-06-10.."));
  // The app wrote the start as its value, so the picker shows it; nothing is committed yet.
  expect(app.texts()).toContain("held=2026-06-10..");
  expect(app.texts()).toContain("heldChanges=0");
  expect(app.shows("text:6/10/26 – …")).toBe(true);

  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts().includes("held=2026-06-01..2026-06-04"));
  // The last complete range came back through `onChange`.
  expect(app.texts()).toContain("held=2026-06-01..2026-06-04");
  expect(app.texts()).toContain("heldChanges=1");
  expect(app.shows("text:6/1/26 – 6/4/26")).toBe(true);
});

// The touch sheet draws the app's own header and footer, as the pointer popup does.
test("Dates: the touch sheet draws the app's header and footer", async () => {
  const app = await openGallery("./date-picker-range.fixture.tsx", {
    platform: "ios",
  });
  await app.press("id:stay-date");
  await app.waitFor("role:button[2026-05-10]");
  expect(app.shows("text:Check in")).toBe(true);
  expect(app.shows("id:stay-footer")).toBe(true);
  expect(app.shows("text:Apply footer")).toBe(true);
});

// A picker that opens on a range: its middle days are selected but sit on the band, not the start's
// fill, so they keep a day's own ink rather than the fill's.
test("Dates: a range's middle days keep their ink when the picker opens on it", async () => {
  const app = await openGallery("./date-picker-range.fixture.tsx");
  await app.press("id:held-date");
  await app.waitFor("role:button[2026-06-10]");
  expect(app.spanStyle("role:button[2026-06-03] >> text:3").color).toBe(
    app.spanStyle("role:button[2026-06-16] >> text:16").color,
  );
});
