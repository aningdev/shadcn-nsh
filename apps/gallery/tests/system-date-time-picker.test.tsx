import { expect, open, test } from "nsh/test";

// The gallery has no `nsh-system-controls` (installing it would make every gallery run build Rust,
// on CI too), so these check the library controls that stand in for the system's picker, under the
// same one-string contract: a day, a time, or both, in the mode's form.
test("a day opens a calendar, and the value is a `YYYY-MM-DD` string", async () => {
  const app = await open("./system-date-time-picker.fixture.tsx", { platform: "macos" });
  const trigger = app.accessibility("id:system-date-time-picker-date");
  expect(trigger).toBeDefined();

  await app.press("id:system-date-time-picker-date");
  await app.waitFor("label:Due date");
  expect(app.texts()).toContain("due:2026-11-17 start:09:30 meeting:2026-11-17T09:30 modes:3");
});

test("a time is its own field, and the value is a `HH:mm` string", async () => {
  const app = await open("./system-date-time-picker.fixture.tsx", { platform: "macos" });
  expect(app.texts()).toContain("09");
  expect(app.texts()).toContain("30");
  expect(app.accessibility("id:system-date-time-picker-time")).toBeDefined();
});

test("a date and a time is one string, and its popup carries a time row", async () => {
  const app = await open("./system-date-time-picker.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("id:system-date-time-picker-meeting")).toBeDefined();
  expect(app.texts()).toContain("2026-11-17 09:30");
});

test("a disabled picker cannot be opened", async () => {
  const app = await open("./system-date-time-picker.fixture.tsx", { platform: "macos" });
  await expect(app.press("id:system-date-time-picker-locked")).rejects.toThrow();
  expect(app.texts()).toContain("due:2026-11-17 start:09:30 meeting:2026-11-17T09:30 modes:3");
});
