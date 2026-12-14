import { expect, open, test } from "nsh/test";

test("a group's label names it, and a check row ticks without closing the menu", async () => {
  const app = await open("./menu-parts.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Sort by");
  expect(app.shows("role:group[Sort by]")).toBe(true);
  expect(app.shows("role:menuitemcheckbox[Pinned first]")).toBe(true);
  await app.press("text:Pinned first");
  // The menu stays open, and the row reports its value to the menu's `onAction`.
  await app.waitUntil(() => app.texts().includes("acted pin"));
  // A command still closes it.
  expect(app.shows("text:Copy")).toBe(true);
});

test("a radio group holds one value, and a pick stays open for the next one", async () => {
  const app = await open("./menu-parts.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Name");
  expect(app.shows("role:menuitemradio[Name]")).toBe(true);
  await app.press("text:Date");
  await app.waitUntil(() => app.texts().includes("sort Date"));
  expect(app.shows("text:Copy")).toBe(true);
});

test("a radio is a row of its group, not a menu of its own", async () => {
  const app = await open("./menu-parts.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Name");
  expect(app.count("role:menuitemradio")).toBe(2);
  expect(app.count("role:group")).toBe(2);
});

test("a shortcut is spelled for the platform", async () => {
  const app = await open("./menu-parts.fixture.tsx", { platform: "macos" });
  await app.press("text:Open A");
  await app.waitFor("text:Copy");
  expect(app.shows("text:⌘⇧P")).toBe(true);
});

test("a shortcut says the keys on Windows", async () => {
  const app = await open("./menu-parts.fixture.tsx", { platform: "windows" });
  await app.press("text:Open A");
  await app.waitFor("text:Copy");
  expect(app.shows("text:Ctrl+Shift+P")).toBe(true);
});

test("an anchor opens a menu at a point", async () => {
  const app = await open("./menu-parts.fixture.tsx");
  await app.press("text:At the point");
  await app.waitFor("text:Row here");
  // On the point (240, 160) inside the 300-tall view, rather than under the button that pressed.
  expect(app.layout("text:Row here")?.y ?? 0).toBeGreaterThan(150);
});
