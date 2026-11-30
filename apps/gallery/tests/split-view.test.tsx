import { expect, open, test } from "nsh/test";

const wide = { platform: "macos", width: 1024, height: 700, reducedMotion: true } as const;

test("two columns: the trigger hides the sidebar with detailOnly and shows it again", async () => {
  const app = await open("./split-view.fixture.tsx", wide);
  await app.waitFor("text:Sidebar body");
  await app.press("label:Hide the sidebar");
  await app.waitFor("text:Visibility: detailOnly");
  await app.waitFor("label:Show the sidebar");
  expect(app.shows("text:Sidebar body")).toBe(false);
  await app.press("label:Show the sidebar");
  await app.waitFor("text:Visibility: all");
  await app.waitFor("text:Sidebar body");
});

test("three columns: the trigger hides the sidebar with doubleColumn", async () => {
  const app = await open("./split-view-three.fixture.tsx", wide);
  await app.waitFor("text:Sidebar body");
  await app.press("label:Hide the sidebar");
  await app.waitFor("text:Visibility: doubleColumn");
  await app.waitFor("label:Show the sidebar");
  expect(app.shows("text:Sidebar body")).toBe(false);
  expect(app.shows("text:Content body")).toBe(true);
  await app.press("label:Show the sidebar");
  await app.waitFor("text:Visibility: all");
});
