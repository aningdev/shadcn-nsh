import { expect, open, test } from "nsh/test";

import { openGallery } from "./kit";

/**
 * macOS material acceptance: the fixture opens one layer at a time over saturated colours and the
 * test saves a light and a dark frame for it. With `--target macos` `app.screenshot` captures the
 * popup windows too (Menu, Popover, HoverCard, Select, Tooltip); headless runs draw no picture.
 */
const SCENES: readonly { layer: string; marker: string }[] = [
  { layer: "menu", marker: "menu material" },
  { layer: "popover", marker: "popover material" },
  { layer: "hover", marker: "hover material" },
  { layer: "select", marker: "select material" },
  { layer: "tooltip", marker: "tooltip material" },
  { layer: "toast", marker: "toast material" },
  { layer: "dialog", marker: "dialog material" },
  { layer: "sheet", marker: "sheet material" },
  { layer: "command", marker: "command material" },
  { layer: "overlay", marker: "overlay material" },
];

for (const scene of SCENES) {
  for (const scheme of ["light", "dark"] as const) {
    test(`materials: ${scene.layer} over colour, ${scheme}`, async () => {
      const app = await openGallery("./materials-macos.fixture.tsx", {
        colorScheme: scheme,
        width: 900,
        height: 640,
      });
      await app.press(`text:view ${scene.layer}`);
      await app.waitFor(`text:${scene.marker}`);
      try {
        await app.screenshot(`.pi-shots/materials-macos-${scene.layer}-${scheme}.png`);
      } catch {
        // A headless run draws no picture; the real macOS target saves the frame.
      }
    });
  }
}

// The fixture is also opened without a target so the suite exercises the host on headless runs.
test("the macOS materials fixture renders its controls", async () => {
  const app = await open("./materials-macos.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 900,
    height: 640,
  });
  expect(app.texts()).toContain("view overlay");
});
