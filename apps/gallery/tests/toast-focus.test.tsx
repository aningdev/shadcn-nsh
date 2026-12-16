import { expect, open, test } from "nsh/test";

async function openFocus() {
  const app = await open("./toast-focus.fixture.tsx", { clock: {}, platform: "macos" });
  await app.press("id:raise-timed");
  await app.waitFor("text:Timed notice");
  expect(app.count("label:Notifications")).toBe(1);
  return app;
}

test("a toast's timer pauses while focus is inside it", async () => {
  const app = await openFocus();
  await app.type("id:outside", "x");
  await app.keyboard.press("tab");
  await app.clock!.runFor(1200);
  expect(app.shows("text:Timed notice")).toBe(true);
  await app.keyboard.press("tab");
  await app.waitFor("text:Timed notice", { state: "gone" });
});
