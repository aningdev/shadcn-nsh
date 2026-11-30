// The shell's behavior: the navigation column opens a demo, the sidebar button hides and shows it,
// the settings menu at its foot switches the palette (a themed color redraws at once) and the
// appearance, and a phone shows the index — the same menu in its header — and pushes a demo onto its
// nav stack. The app itself is the fixture (`../App.tsx`).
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

test("the settings menu at the column's foot switches the palette and the appearance", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  const ink = app.spanStyle("text:Showcase").color;
  // The palette choices of `palettes.ts`, then the appearances, in one menu.
  await app.press("label:App settings");
  await app.press("text:shadcn/ui");
  await app.wait(300);
  expect(app.spanStyle("text:Showcase").color).not.toBe(ink);
  // The choice is kept in the app's storage, and the foot of the column names it.
  expect(app.storage()["palette"]).toBe("shadcn");
  await app.waitFor("text:shadcn/ui · System");
  await app.press("label:App settings");
  await app.press("text:Dark");
  await app.wait(100);
  expect(app.storage()["appearance"]).toBe("dark");
  await app.waitFor("text:shadcn/ui · Dark");
});

test("the sidebar button hides the navigation column and shows it again", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.waitFor("label:Search demos");
  await app.press("label:Hide the sidebar");
  await app.waitFor("label:Show the sidebar");
  expect(app.shows("label:Search demos")).toBe(false);
  expect(app.shows("label:App settings")).toBe(false);
  await app.press("label:Show the sidebar");
  await app.waitFor("label:Search demos");
  await app.waitFor("label:App settings");
});

test("a phone shows the index and pushes a demo onto the stack", async () => {
  const app = await open("../App.tsx", phone);
  await app.setColorScheme("light");
  expect(app.texts()).toContain("ACTIONS");
  // The header's settings menu: the same choices. The test host lists a system header's item
  // twice; the first is pressed.
  await app.press("label:App settings >> nth=0");
  await app.press("text:Dark");
  await app.wait(100);
  expect(app.storage()["appearance"]).toBe("dark");
  await app.press("label:Button");
  await app.waitFor("text:One main action; the others quieter");
  await app.back();
  await app.waitFor("text:ACTIONS");
});
