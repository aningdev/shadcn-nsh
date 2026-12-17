// Theme Specimen: the page opens, and each theme button rewrites the contract readout.
import { open, test } from "nsh/test";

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
  await app.waitFor("text:fallback: satin");

  await app.press("label:Theme Editorial Paper");
  await app.waitFor("text:Theme: Editorial Paper");
  await app.waitFor("text:Radius: 4");
  await app.waitFor(
    "text:L1 axes: elevation hairline, shape sharp, stroke crisp, motion fluid, feedback underline, density airy",
  );

  await app.press("label:Theme NSH Gallery");
  await app.waitFor("text:Theme: NSH Gallery");
  await app.waitFor("text:Switch: fade");
  await app.waitFor("text:Materials & Physics");
});

test("Theme Specimen shows the four CSS fallback material presets with their CSS", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Theme Specimen");
  await app.waitFor("text:Material presets");
  await app.waitFor(
    "text:The four CSS fallbacks of the system materials: clear for ultraThin / thin, frosted for regular, satin for thick / chrome, and liquid for the glass set",
  );
  for (const name of ["Frosted", "Liquid", "Satin", "Clear"]) {
    await app.waitFor(`label:Material ${name}`);
  }
  await app.waitFor("text:regular · blur 24 · tint 35%");
  await app.waitFor("text:glass set · blur 4 · saturate 180%");
  await app.waitFor("text:thick / chrome · blur 48 · tint 55%");
  await app.waitFor("text:ultraThin / thin · blur 2 · tint 4%");
});

test("Theme Specimen labels each surface's material, fallback and what it draws", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Theme Specimen");
  await app.waitFor("text:Theme: NSH Gallery");
  await app.waitFor("text:layer dock · role glass");
  await app.waitFor("text:material: regular · glass regular");
  await app.waitFor("text:fallback: liquid");
  await app.waitFor("text:draws: opaque fill");

  await app.press("label:Theme WinUI 3");
  await app.waitFor("text:fallback: clear");
  await app.waitFor("text:fallback: frosted");
});
