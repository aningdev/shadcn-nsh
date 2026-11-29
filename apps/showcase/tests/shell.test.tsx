// The shell's behavior: the navigation column opens a demo, hiding it leaves the theme menus in
// the content header, switching the palette redraws a themed color at once, and a phone shows the
// index and pushes a demo onto its nav stack. The app itself is the fixture (`../App.tsx`).
import { expect, open, test } from "nsh/test";

/** A desktop window: the navigation column and the chosen demo beside it. */
const wide = { platform: "macos", width: 1024, height: 700 } as const;
/** A phone: the index, demos pushed onto its stack. */
const phone = { platform: "ios" } as const;

test("the navigation column opens a demo", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  // The first group's first demo is what the desktop layout shows at first.
  await app.waitFor(
    "text:A live watchlist and a stock: candles, depth, the tape, a tick every 50 ms",
  );
  await app.press("label:Button");
  await app.waitFor("text:One main action; the others quieter");
  expect(app.texts()).toContain("Kinds");
});

test("the palette icon menu redraws a themed color without a reload", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  const ink = app.spanStyle("text:Showcase").color;
  // The palette choices of `palettes.ts`, from the icon menu in the demo header.
  await app.press("label:Choose palette");
  await app.press("text:shadcn/ui");
  await app.wait(300);
  expect(app.spanStyle("text:Showcase").color).not.toBe(ink);
  // The choice is kept in the app's storage; the picker opens back on it.
  expect(app.storage()["palette"]).toBe("shadcn");
});

test("hiding the navigation column keeps both theme menus reachable", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.waitFor("label:Search demos");
  await app.press("label:Hide the sidebar");
  await app.waitFor("label:Show the sidebar");
  expect(app.texts()).not.toContain("Search demos");
  // The demo header still carries both pickers; appearance applies immediately.
  await app.press("label:Appearance");
  await app.waitFor("text:System");
  await app.press("text:Dark");
  await app.wait(100);
  expect(app.storage()["appearance"]).toBe("dark");
  await app.press("label:Choose palette");
  await app.press("text:shadcn/ui");
  await app.wait(300);
  expect(app.storage()["palette"]).toBe("shadcn");
  // Showing the navigation column restores the search field.
  await app.press("label:Show the sidebar");
  await app.waitFor("label:Search demos");
});

test("a phone shows the index and pushes a demo onto the stack", async () => {
  const app = await open("../App.tsx", phone);
  await app.setColorScheme("light");
  expect(app.texts()).toContain("ACTIONS");
  await app.press("label:Button");
  await app.waitFor("text:One main action; the others quieter");
  await app.back();
  await app.waitFor("text:ACTIONS");
});
