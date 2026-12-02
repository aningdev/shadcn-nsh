import { expect, open, test } from "nsh/test";

test("toast raises, updates and dismisses", async () => {
  const app = await open("./toast-host.fixture.tsx");
  await app.press("Raise");
  await app.waitFor("text:Hello");
  expect(app.texts()).toContain("status=raised a");
  await app.press("Update");
  await app.waitFor("text:Updated");
  expect(app.texts()).toContain("status=updated");
  await app.press("Dismiss");
  await app.waitFor("text:status=dismissed null");
  expect(app.texts().some((line) => line === "Updated")).toBe(false);
});

test("an action dismisses with its label, and update misses an unknown id", async () => {
  const app = await open("./toast-host.fixture.tsx");
  await app.press("With undo");
  await app.waitFor("text:Gone");
  await app.press("Undo");
  await app.waitFor("text:status=dismissed Undo");
  await app.press("Missing");
  await app.waitFor("text:status=no");
});

test("toast.update switches a loading toast from Spinner to its result icon", async () => {
  const app = await open("./toast-host.fixture.tsx");
  await app.press("Loading");
  await app.waitFor("text:Saving");
  expect(app.shows("id:toast-spinner")).toBe(true);
  expect(app.shows("id:toast-mark-success")).toBe(false);
  await app.press("Done");
  await app.waitFor("text:Saved");
  expect(app.shows("id:toast-spinner")).toBe(false);
  expect(app.shows("id:toast-mark-success")).toBe(true);
});
