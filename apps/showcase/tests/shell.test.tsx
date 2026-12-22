// The shell's behavior, after the official gallery's: the sidebar opens a demo and its row is the
// selected one, the toggle in the sidebar's top row hides it (the demo pane's row then carries the
// toggle), `mod+b` does the same, the demo list is one stop of Tab with the arrows moving through it,
// the settings menu at the sidebar's foot switches the palette (a themed color redraws at once) and
// the appearance, its accent submenu recolours every palette and offers the system accent only where the
// platform reports one, and a narrow window shows the phone layout with the open demo kept, both
// ways. The app itself is the fixture (`../App.tsx`).
import { expect, open, test } from "nsh/test";

/** A desktop window: the sidebar and the chosen demo beside it. */
const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;
/** A phone: the index, demos pushed onto its stack. */
const phone = { platform: "ios", clock: {} } as const;

test("the sidebar opens a demo, and its row is the selected one", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  // The first group's first demo is what the desktop layout shows at first.
  await app.waitFor("text:Composite");
  await app.press("label:Button");
  await app.waitFor("text:One main action; the others quieter");
  expect(app.texts()).toContain("Kinds");
  // The demo's group and name are in the demo pane's title-bar row.
  expect(app.texts()).toContain("Actions");
});

test("the name at the sidebar's foot opens the library's site", async () => {
  const app = await open("../App.tsx", wide);
  await app.press("role:link[shadcn-nsh]");
  expect(app.openedUrls()).toEqual(["https://shadcn-nsh.aning.dev/"]);
});

test("the sidebar's selected row takes the list's selectedHover fill under the pointer", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.waitFor("text:Composite");
  await app.press("label:Button");
  await app.waitFor("text:One main action; the others quieter");
  const selectedFill = app.viewStyle("label:Button")?.backgroundColor;
  expect(selectedFill).toBeTruthy();
  await app.hover("label:Button");
  const hoveredFill = app.viewStyle("label:Button")?.backgroundColor;
  expect(hoveredFill).not.toBe(selectedFill);
  // The selected row's pointer fill is its own step, not the unselected row's hover wash.
  await app.hover("label:Toggle");
  const plainHover = app.viewStyle("label:Toggle")?.backgroundColor;
  expect(plainHover).toBeTruthy();
  expect(hoveredFill).not.toBe(plainHover);
});

test("the settings menu at the sidebar's foot switches the palette and the appearance", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  const ink = app.spanStyle("text:Showcase").color;
  // The palette choices of `palettes.ts`, then the appearances, in one menu.
  await app.press("label:App settings");
  await app.press("text:shadcn/ui");
  await app.waitUntil(
    () => app.storage()["palette"] === "shadcn" && app.spanStyle("text:Showcase").color !== ink,
  );
  expect(app.spanStyle("text:Showcase").color).not.toBe(ink);
  // The choice is kept in the app's storage.
  expect(app.storage()["palette"]).toBe("shadcn");
  await app.press("label:App settings");
  await app.press("text:Dark");
  await app.waitUntil(() => app.storage()["appearance"] === "dark");
  expect(app.storage()["appearance"]).toBe("dark");
});

test("the accent submenu recolours the app, across palettes and back to the built-in", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Button");
  await app.waitFor("text:One main action; the others quieter");
  const primary = () => app.viewStyle("role:button[Save]")?.backgroundColor;
  const builtIn = primary();
  const choose = async (label: string) => {
    await app.press("label:App settings");
    await app.press("text:Accent color");
    await app.waitFor("text:Graphite");
    await app.press(`text:${label}`);
  };
  await choose("Purple");
  await app.waitUntil(() => app.storage()["accent"] === "purple" && primary() !== builtIn);
  const purple = primary();
  // Another palette keeps the colour picked.
  await app.press("label:App settings");
  await app.press("text:shadcn/ui");
  await app.waitUntil(() => app.storage()["palette"] === "shadcn");
  expect(primary()).toBe(purple);
  await choose("Built-in");
  await app.waitUntil(() => app.storage()["accent"] === "theme" && primary() !== purple);
});

test("a phone offers colours but no system accent: iOS reports none", async () => {
  const app = await open("../App.tsx", phone);
  await app.press("label:App settings >> nth=0");
  await app.press("text:Accent color");
  await app.waitFor("text:Purple");
  expect(app.shows("text:System accent")).toBe(false);
});

test("the toggle in the sidebar's top row hides it, and the pane's row shows it again", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.waitFor("label:Search demos");
  await app.press("label:Toggle sidebar");
  await app.waitFor("label:Search demos", { state: "gone" });
  // The sidebar's settings go with it; the pane's row carries the toggle still.
  expect(app.shows("label:App settings")).toBe(false);
  expect(app.shows("label:Toggle sidebar")).toBe(true);
  await app.press("label:Toggle sidebar");
  await app.waitFor("label:Search demos");
  await app.waitFor("label:App settings");
});

test("mod+b hides and shows the sidebar", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.waitFor("label:Search demos");
  await app.keyboard.press("mod+b");
  await app.waitFor("label:Search demos", { state: "gone" });
  await app.keyboard.press("mod+b");
  await app.waitFor("label:Search demos");
});

test("the demo list is one Tab stop, and the arrows select", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Button");
  await app.waitFor("text:One main action; the others quieter");
  // The search takes the keys, then Tab leaves it for the list: one stop for all of the rows.
  await app.keyboard.press("mod+k");
  await app.keyboard.press("tab");
  await app.keyboard.press("down");
  await app.waitFor("text:Where it goes");
  await app.keyboard.press("down");
  await app.waitFor("text:View switcher");
  await app.keyboard.press("up");
  await app.waitFor("text:Where it goes");
  // Past the list, Tab reaches the settings at its foot: the arrows are the page's again.
  await app.keyboard.press("tab");
  await app.keyboard.press("down");
  await app.waitFor("text:Where it goes");
});

test("a narrow window shows the phone layout, the open demo kept both ways", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Button");
  await app.waitFor("text:One main action; the others quieter");
  // Narrower than a desktop's 700: the demo stays open, pushed on the phone's stack.
  await app.setViewport(500, 700);
  await app.waitFor("text:One main action; the others quieter");
  await app.back();
  await app.waitFor("text:ACTIONS");
  // Back to the desktop layout: the demo the phone had pushed is the one shown.
  await app.press("label:Button");
  await app.waitFor("text:One main action; the others quieter");
  await app.setViewport(1024, 700);
  await app.waitFor("text:One main action; the others quieter");
  await app.waitFor("label:Search demos");
});

test("a phone shows the index and pushes a demo onto the stack", async () => {
  const app = await open("../App.tsx", phone);
  await app.setColorScheme("light");
  expect(app.texts()).toContain("ACTIONS");
  // The header's settings menu: the same choices. The test host lists a system header's item
  // twice (the header and its menu), so the first one opens it.
  await app.press("label:App settings >> nth=0");
  await app.press("text:Dark");
  await app.waitUntil(() => app.storage()["appearance"] === "dark");
  expect(app.storage()["appearance"]).toBe("dark");
  await app.press("label:Button");
  await app.waitFor("text:One main action; the others quieter");
  await app.back();
  await app.waitFor("text:ACTIONS");
});
