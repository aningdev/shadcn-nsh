// Theme Specimen: the page opens, and each theme button rewrites the contract readout.
import { expect, open, test } from "nsh/test";

/** A desktop window: the navigation column and the chosen demo beside it. */
const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;

test("Theme Specimen switches Apple, Material, WinUI 3, Editorial Paper, and back to NSH Gallery", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Theme Specimen");
  await app.waitFor("text:Theme contract");
  await app.waitFor("text:Surface roles");
  await app.waitFor("text:Materials & Physics");
  await app.waitFor("text:Theme: NSH Gallery");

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
  await app.waitFor("text:material: acrylic");
  expect(app.texts().includes("material: mica")).toBe(false);

  await app.press("label:Theme Editorial Paper");
  await app.waitFor("text:Theme: Editorial Paper");
  await app.waitFor("text:Radius: 4");
  await app.waitFor(
    "text:L1 axes: corner sm, size lg, border regular, shadow sm, speed normal, interaction underline",
  );

  await app.press("label:Theme NSH Gallery");
  await app.waitFor("text:Theme: NSH Gallery");
  await app.waitFor("text:Switch: fade");
  await app.waitFor("text:Materials & Physics");
});

test("Theme Specimen labels each surface's material and what it draws", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Theme Specimen");
  await app.waitFor("text:Theme: NSH Gallery");
  await app.waitFor("text:layer dock · role dock");
  await app.waitFor("text:material: glass-regular");
  await app.waitFor("text:draws: system glass regular");

  await app.press("label:Theme WinUI 3");
  await app.waitFor("text:material: acrylic");
  expect(app.texts().includes("material: mica")).toBe(false);
});
