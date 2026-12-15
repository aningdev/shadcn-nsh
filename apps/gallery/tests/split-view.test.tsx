import { expect, open, test } from "nsh/test";

const wide = { platform: "macos", width: 1024, height: 700, reducedMotion: true } as const;

test("two columns: the trigger is pressed while the sidebar shows, and hides it itself", async () => {
  const app = await open("./split-view.fixture.tsx", wide);
  await app.waitFor("text:Sidebar body");
  // The split keeps its own columns: the app passed no `columnVisibility`.
  expect(app.accessibility("label:Sidebar")?.pressed).toBe("true");
  await app.press("label:Sidebar");
  await app.waitFor("text:Reported: detailOnly");
  expect(app.texts()).toContain("why=detailOnly triggerPress pointer");
  await app.waitUntil(() => app.accessibility("label:Sidebar")?.pressed === "false");
  expect(app.shows("text:Sidebar body")).toBe(false);
  await app.press("label:Sidebar");
  await app.waitFor("text:Reported: all");
  await app.waitUntil(() => app.accessibility("label:Sidebar")?.pressed === "true");
  await app.waitFor("text:Sidebar body");
});

test("three columns: the trigger hides the sidebar with doubleColumn", async () => {
  const app = await open("./split-view-three.fixture.tsx", wide);
  await app.waitFor("text:Sidebar body");
  await app.press("label:Sidebar");
  await app.waitFor("text:Visibility: doubleColumn");
  await app.waitUntil(() => app.accessibility("label:Sidebar")?.pressed === "false");
  expect(app.shows("text:Sidebar body")).toBe(false);
  expect(app.shows("text:Content body")).toBe(true);
  await app.press("label:Sidebar");
  await app.waitFor("text:Visibility: all");
});

test("a cancelled press keeps the columns the app gave", async () => {
  const app = await open("./split-view-cancel.fixture.tsx", wide);
  await app.waitFor("text:Sidebar body");
  // The app cancels the trigger's first press: the split keeps its columns and the sidebar stays.
  await app.press("label:Sidebar");
  await app.waitFor("text:Columns: all");
  expect(app.shows("text:Sidebar body")).toBe(true);
  await app.waitUntil(() => app.accessibility("label:Sidebar")?.pressed === "true");
  // The next press is taken.
  await app.press("label:Sidebar");
  await app.waitFor("text:Columns: detailOnly");
  expect(app.shows("text:Sidebar body")).toBe(false);
});
