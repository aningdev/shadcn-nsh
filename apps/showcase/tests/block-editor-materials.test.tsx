// macOS acceptance frames of the Block editor's floating panels: the slash menu, the format bar
// and a block's menu, each on the light and dark macOS look. The panels sit in the editor window,
// over its overlay surface; a headless run draws no picture and the catch leaves it there.
import { expect, open, test } from "nsh/test";

/** A desktop window: the navigation column and Block editor beside it. */
const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;

type App = Awaited<ReturnType<typeof open>>;

async function openEditor(scheme: "light" | "dark"): Promise<App> {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme(scheme);
  await app.press("label:Block editor");
  await app.waitFor("text:Q4 launch plan");
  return app;
}

for (const scheme of ["light", "dark"] as const) {
  test(`Block editor materials: slash menu, ${scheme}`, async () => {
    const app = await openEditor(scheme);
    await app.type("label:Document", "/");
    await app.waitFor("id:slash-menu");
    expect(app.texts()).toContain("Heading 1");
    try {
      await app.screenshot(`.pi-shots/block-editor-slash-menu-${scheme}.png`);
    } catch {
      // A headless run draws no picture; the real macOS target saves the frame.
    }
  });

  test(`Block editor materials: format bar, ${scheme}`, async () => {
    const app = await openEditor(scheme);
    await app.type("label:Document", "Z");
    await app.keyboard.press("mod+a");
    await app.waitFor("id:format-bar");
    expect(app.count("label:Text color")).toBe(1);
    try {
      await app.screenshot(`.pi-shots/block-editor-format-bar-${scheme}.png`);
    } catch {
      // A headless run draws no picture; the real macOS target saves the frame.
    }
  });

  test(`Block editor materials: block menu, ${scheme}`, async () => {
    const app = await openEditor(scheme);
    await app.hover("text:Q4 launch plan");
    await app.waitFor("id:block-handle", { timeout: 2000 });
    await app.press("label:Drag to move, press for the menu");
    await app.waitFor("id:block-menu");
    expect(app.texts()).toContain("TURN INTO");
    try {
      await app.screenshot(`.pi-shots/block-editor-block-menu-${scheme}.png`);
    } catch {
      // A headless run draws no picture; the real macOS target saves the frame.
    }
  });
}
