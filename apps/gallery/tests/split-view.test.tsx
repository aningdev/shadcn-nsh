import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("two columns: the trigger is expanded while the sidebar shows, and hides it itself", async () => {
  const app = await openGallery("./split-view.fixture.tsx", { width: 1024, height: 700 });
  await app.waitFor("text:Sidebar body");
  // The split keeps its own columns: the app passed no `columnVisibility`.
  expect(app.accessibility("label:Sidebar")?.expanded).toBe(true);
  await app.press("label:Sidebar");
  await app.waitFor("text:Reported: detailOnly");
  expect(app.texts()).toContain("why=detailOnly triggerPress pointer");
  await app.waitUntil(() => app.accessibility("label:Sidebar")?.expanded === false);
  expect(app.shows("text:Sidebar body")).toBe(false);
  await app.press("label:Sidebar");
  await app.waitFor("text:Reported: all");
  await app.waitUntil(() => app.accessibility("label:Sidebar")?.expanded === true);
  await app.waitFor("text:Sidebar body");
});

test("three columns: the trigger hides the sidebar with doubleColumn", async () => {
  const app = await openGallery("./split-view-three.fixture.tsx", { width: 1024, height: 700 });
  await app.waitFor("text:Sidebar body");
  await app.press("label:Sidebar");
  await app.waitFor("text:Visibility: doubleColumn");
  await app.waitUntil(() => app.accessibility("label:Sidebar")?.expanded === false);
  expect(app.shows("text:Sidebar body")).toBe(false);
  expect(app.shows("text:Content body")).toBe(true);
  await app.press("label:Sidebar");
  await app.waitFor("text:Visibility: all");
});

test("a cancelled press keeps the columns the app gave", async () => {
  const app = await openGallery("./split-view-cancel.fixture.tsx", { width: 1024, height: 700 });
  await app.waitFor("text:Sidebar body");
  // The app cancels the trigger's first press: the split keeps its columns and the sidebar stays.
  await app.press("label:Sidebar");
  await app.waitFor("text:Columns: all");
  expect(app.shows("text:Sidebar body")).toBe(true);
  await app.waitUntil(() => app.accessibility("label:Sidebar")?.expanded === true);
  // The next press is taken.
  await app.press("label:Sidebar");
  await app.waitFor("text:Columns: detailOnly");
  expect(app.shows("text:Sidebar body")).toBe(false);
});

test("split-view column content follows a string/element switch", async () => {
  const app = await openGallery("./split-view-kind.fixture.tsx", { width: 1024, height: 700 });
  const sidebar = (content: string) =>
    app.accessibility(`role:tabpanel[Folders Swap ${content}]`)?.name ?? "";
  const detail = (content: string) =>
    app.accessibility(`role:tabpanel[Note ${content}]`)?.name ?? "";
  expect(app.shows("text:Sidebar kind string")).toBe(true);
  expect(app.shows("text:Detail kind string")).toBe(true);
  expect(sidebar("Sidebar kind string")).toBe("Folders Swap Sidebar kind string");
  expect(detail("Detail kind string")).toBe("Note Detail kind string");
  await app.press("text:Swap");
  await app.waitUntil(
    () => app.shows("text:Sidebar kind element") && app.shows("text:Detail kind element"),
  );
  expect(app.shows("text:Sidebar kind string")).toBe(false);
  expect(sidebar("Sidebar kind element")).toBe("Folders Swap Sidebar kind element");
  expect(detail("Detail kind element")).toBe("Note Detail kind element");
  await app.press("text:Swap");
  await app.waitUntil(
    () => app.shows("text:Sidebar kind string") && app.shows("text:Detail kind string"),
  );
  expect(app.shows("text:Sidebar kind element")).toBe(false);
  expect(sidebar("Sidebar kind string")).toBe("Folders Swap Sidebar kind string");
  expect(detail("Detail kind string")).toBe("Note Detail kind string");
});
