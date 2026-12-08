// Theme Specimen: the page opens, and each theme button rewrites the contract readout.
import { expect, open, test } from "nsh/test";

/** A desktop window: the navigation column and the chosen demo beside it. */
const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;

test("Theme Specimen switches Apple, Material, WinUI 3, Editorial Paper, and back to NSH Gallery", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Theme Specimen");
  await app.waitFor("text:Theme contract");
  await app.waitFor("text:Foundation Materials — Side-by-Side Stage");
  await app.waitFor("text:Clear Lens");
  await app.waitFor("text:Materials");
  await app.waitFor("id:material-chrome-metal");
  await app.waitFor("text:Theme: NSH Gallery");
  await app.waitFor("text:Liquid Glass & Physics");

  await app.press("label:Theme Apple");
  await app.waitFor("text:Theme: Apple");
  await app.waitFor("text:Switch: dissolve");
  await app.waitFor("text:L1 axes: none, written in L2");

  await app.press("label:Theme Material");
  await app.waitFor("text:Theme: Material");
  await app.waitFor("text:Switch: radial-wipe");

  await app.press("label:Theme WinUI 3");
  await app.waitFor("text:Theme: WinUI 3");
  await app.waitFor("text:Switch: fade");
  await app.waitFor("text:Spring: 500/46/1");
  await app.waitFor(
    "text:glass: material fluent-acrylic/thin, texture none, blur 32, fallback 0.78",
  );

  await app.press("label:Theme Editorial Paper");
  await app.waitFor("text:Theme: Editorial Paper");
  await app.waitFor("text:Radius: 4");
  await app.waitFor("text:card: material none, texture paper-grain, blur none, fallback none");

  await app.press("label:Theme NSH Gallery");
  await app.waitFor("text:Theme: NSH Gallery");
  await app.waitFor("text:Switch: fade");
  await app.waitFor("text:Liquid Glass & Physics");
});

test("Theme Specimen shows the four foundation materials and the button's material lens", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Theme Specimen");
  await app.waitFor("text:Theme: NSH Gallery");
  await app.waitFor("text:Control lens: opaque surface");

  for (const [label, material, physics, chrome, glass, lens] of [
    ["Vibrancy", "vibrancy", "smooth", "vibrancy/chrome", "vibrancy/thin", "vibrancy"],
    [
      "Liquid Glass",
      "liquid-glass",
      "droplet",
      "vibrancy/chrome",
      "liquid-glass/clear",
      "liquid-glass",
    ],
    [
      "Fluent Acrylic",
      "fluent-acrylic",
      "settled",
      "fluent-mica/base",
      "fluent-acrylic/thin",
      "fluent-acrylic",
    ],
    [
      "Fluent Mica",
      "fluent-mica",
      "settled",
      "fluent-mica/base",
      "fluent-acrylic/thin",
      "fluent-acrylic",
    ],
  ] as const) {
    await app.press(`label:Theme ${label}`);
    await app.waitFor(`text:Theme: ${label}`);
    await app.waitFor(`text:glass · ${glass}`);
    await app.waitFor(`text:Control lens: ${lens}`);
    await app.waitFor(
      `text:L1 axes: elevation soft-shadow, material ${material}, physics ${physics}, shape rounded, stroke translucent`,
    );
    expect(app.texts().some((text) => text.startsWith(`chrome: material ${chrome},`))).toBe(true);
  }
});
