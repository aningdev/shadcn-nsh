import { expect, open, test } from "nsh/test";

test("a top toast swipes up to dismiss and ignores a swipe down", async () => {
  const app = await open("./toast-swipe.fixture.tsx", {
    clock: {},
    platform: "macos",
    width: 390,
    height: 844,
  });
  await app.press("id:raise-top");
  await app.waitFor("text:Top notice");
  await app.drag("id:top", { y: 80 });
  await app.clock!.runFor(100);
  expect(app.shows("text:Top notice")).toBe(true);
  await app.drag("id:top", { y: -120 });
  await app.waitFor("text:Top notice", { state: "gone" });
  expect(app.texts()).toContain("events=top:swipe");
});

test("a bottom toast swipes down to dismiss and ignores a swipe up", async () => {
  const app = await open("./toast-swipe.fixture.tsx", {
    clock: {},
    platform: "macos",
    width: 390,
    height: 844,
  });
  await app.press("id:raise-bottom");
  await app.waitFor("text:Bottom notice");
  await app.drag("id:bottom", { y: -80 });
  await app.clock!.runFor(100);
  expect(app.shows("text:Bottom notice")).toBe(true);
  await app.drag("id:bottom", { y: 120 });
  await app.waitFor("text:Bottom notice", { state: "gone" });
  expect(app.texts()).toContain("events=bottom:swipe");
});
