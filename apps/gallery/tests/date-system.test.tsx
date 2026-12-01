import { expect, open, test } from "nsh/test";

// `nsh/mobile` controls draw nothing in a headless run, so the system picker has no node to look
// at. The drawn trigger and the drawn segments do: their presence is the evidence that a picker
// kept (or left) the drawn drawing, and their absence, with the fixture's own texts, that it
// went to the system.
test("iOS apple hands a plain DatePicker to the system, and draws what it cannot express", async () => {
  const app = await open("./date-system.fixture.tsx", { platform: "ios" });
  await app.wait(100);
  expect(app.texts()).toContain("two months");

  // A plain day, a bare earliest day: the system picker draws itself, with no trigger.
  expect(app.count("id:plain-trigger")).toBe(0);
  expect(app.count("id:matcher-trigger")).toBe(0);
  expect(app.count("id:months-trigger")).toBe(0);
  // A range has no single-day form, so the drawn trigger is there from the start.
  expect(app.count("id:range-trigger")).toBe(1);

  // A part added while the app runs is one the system cannot express: the trigger appears.
  await app.press("text:two months");
  await app.wait(20);
  expect(app.count("id:months-trigger")).toBe(1);

  // A matcher that is not a bare day, then none at all.
  await app.press("text:function matcher");
  await app.wait(20);
  expect(app.count("id:matcher-trigger")).toBe(1);
  await app.press("text:no matcher");
  await app.wait(20);
  expect(app.count("id:matcher-trigger")).toBe(0);

  // A field that turns invalid falls back to the drawn trigger, and back to the system.
  expect(app.count("id:work-trigger")).toBe(0);
  await app.press("text:invalidate");
  await app.wait(20);
  expect(app.count("id:work-trigger")).toBe(1);
  await app.press("text:plain");
  await app.wait(20);
  expect(app.count("id:work-trigger")).toBe(0);
  await app.press("text:disable");
  await app.wait(20);
  expect(app.count("id:work-trigger")).toBe(0);
});

test("iOS apple follows a Field's state, and an uncontrolled TimeField keeps its picked time", async () => {
  const app = await open("./date-system.fixture.tsx", { platform: "ios" });
  await app.wait(100);

  // An invalid field draws the well: the hour and minute segments are there.
  expect(app.count("text:09")).toBe(1);
  await app.press("text:09");
  await app.keyboard.press("ArrowUp");
  await app.wait(20);
  expect(app.count("text:10")).toBe(1);

  // The field turns valid: the system picker takes over, and the drawn segments go.
  await app.press("text:toggle alarm");
  await app.wait(20);
  expect(app.count("text:10")).toBe(0);
  expect(app.count("text:30")).toBe(0);

  // Invalid again: the drawn field returns with the time picked before, not its `defaultValue`.
  await app.press("text:toggle alarm");
  await app.wait(20);
  expect(app.count("text:10")).toBe(1);
  expect(app.count("text:30")).toBe(1);
  expect(app.count("text:09")).toBe(0);

  // Minute precision is what the system shows; a second keeps the drawn field.
  expect(app.count("text:08")).toBe(0);
  expect(app.count("text:07")).toBe(1);
});
