import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const windows = { platform: "windows" as const };

test("the menu bar holds File, Edit, View, the app's menus, Go and Window", async () => {
  const app = await openGallery("./app-window.fixture.tsx", windows);
  for (const title of ["File", "Edit", "View", "Note", "Go", "Window"]) {
    expect(app.texts()).toContain(title);
  }
});

test("Go lists the destinations, the shown one checked, the first nine on Ctrl+1…9", async () => {
  const app = await openGallery("./app-window.fixture.tsx", windows);
  await app.press("text:Go");
  await app.waitFor("text:Inbox");
  expect(app.texts()).toContain("Ctrl+1");
  expect(app.texts()).toContain("Ctrl+2");
  expect(app.texts()).toContain("✓");
  expect(app.enabled("text:Archive")).toBe(false);
  await app.press("text:Inbox");
  await app.waitFor("text:picked inbox menuSelect");
});

test("a destination's shortcut chooses it, and the one shown again reports a reselect", async () => {
  for (const platform of ["macos", "windows"] as const) {
    const app = await openGallery("./app-window.fixture.tsx", { platform });
    await app.keyboard.press("mod+2");
    await app.waitFor("text:picked inbox menuSelect");
    await app.keyboard.press("mod+2");
    await app.waitFor("text:picked inbox reselect");
  }
});

test("the File menu has the app's rows, then Settings…", async () => {
  const app = await openGallery("./app-window.fixture.tsx", windows);
  await app.press("text:File");
  await app.waitFor("text:New Note");
  await app.press("text:Settings…");
  await app.waitFor("text:picked settings");
  await app.keyboard.press("mod+n");
  await app.waitFor("text:picked new");
});

test("Settings… is on ⌘, on macOS", async () => {
  const app = await openGallery("./app-window.fixture.tsx", { platform: "macos" });
  await app.keyboard.press("mod+,");
  await app.waitFor("text:picked settings");
});

test("a page's actions the app put in the menu bar run as the page's, by row or shortcut", async () => {
  const app = await openGallery("./app-window.fixture.tsx", windows);
  await app.press("text:Note");
  await app.press("text:Pin Note");
  await app.waitFor("text:picked pin menuSelect");
  const again = await openGallery("./app-window.fixture.tsx", windows);
  await again.keyboard.press("mod+shift+p");
  await again.waitFor("text:picked pin menuSelect");
});

test("a phone has no menu bar: the app is drawn as it is", async () => {
  const app = await openGallery("./app-window.fixture.tsx", { platform: "ios" });
  expect(app.texts()).toContain("picked none");
  expect(app.texts()).not.toContain("Go");
  await app.keyboard.press("mod+2").catch(() => {});
  expect(app.texts()).toContain("picked none");
});
