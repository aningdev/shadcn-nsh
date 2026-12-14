import { expect, open, test } from "nsh/test";

const windows = { platform: "windows" as const };

test("the bar shows the application menu's titles", async () => {
  const app = await open("./menubar.fixture.tsx", windows);
  expect(app.texts()).toContain("File");
  expect(app.texts()).toContain("View");
  expect(app.shows("text:New Window")).toBe(false);
  expect(app.accessibility("id:menubar")).toMatchObject({ role: "toolbar", label: "Menu bar" });
});

test("off the desktops the bar draws nothing", async () => {
  const app = await open("./menubar.fixture.tsx", { platform: "macos" });
  expect(app.texts()).not.toContain("File");
});

test("a title opens its menu with the items, a shortcut, a mark and a disabled row", async () => {
  const app = await open("./menubar.fixture.tsx", windows);
  await app.press("text:File");
  await app.waitFor("text:New Window");
  expect(app.texts()).toContain("Ctrl+N");
  expect(app.texts()).toContain("✓");
  expect(app.enabled("text:Close")).toBe(false);
  // The mark sits in its own column before the label; the shortcut sits at the far end of the row.
  const mark = app.layout("text:✓");
  const label = app.layout("text:Sidebar");
  const shortcut = app.layout("text:Ctrl+N");
  expect(mark?.x).toBeLessThan(label?.x ?? 0);
  expect(shortcut?.x).toBeGreaterThan(label?.x ?? 0);
  // The bar's height is the row's: a title stands as tall as a menu row.
  expect(app.layout("id:menubar")?.height).toBe(
    app.layout("role:menuitem[New Window Ctrl+N]")?.height,
  );
});

test("a menu on the bar wears the popup surface", async () => {
  const app = await open("./menubar.fixture.tsx", windows);
  await app.press("text:File");
  await app.waitFor("text:New Window");
  expect(app.viewStyle("role:menu")?.backgroundColor).toBe(
    app.viewStyle("id:popover-probe")?.backgroundColor,
  );
});

test("a row lights up under the pointer", async () => {
  const app = await open("./menubar.fixture.tsx", windows);
  await app.press("text:File");
  await app.waitFor("text:New Window");
  await app.hover("text:picked none");
  const resting = app.viewStyle("role:menuitem[New Window Ctrl+N]")?.backgroundColor ?? null;
  await app.hover("text:New Window");
  const lit = app.viewStyle("role:menuitem[New Window Ctrl+N]")?.backgroundColor ?? null;
  expect(lit).not.toBe(null);
  expect(lit).not.toBe(resting);
});

test("choosing an item runs it and closes the menu", async () => {
  const app = await open("./menubar.fixture.tsx", windows);
  await app.press("text:File");
  await app.press("text:New Window");
  await app.waitUntil(() => app.texts().includes("picked new"));
  expect(app.shows("text:New Window")).toBe(false);
});

test("a submenu opens from its trigger and runs its item", async () => {
  const app = await open("./menubar.fixture.tsx", windows);
  await app.press("text:File");
  await app.press("text:Export");
  await app.waitFor("text:PDF");
  await app.press("text:PDF");
  await app.waitUntil(() => app.texts().includes("picked pdf"));
});
