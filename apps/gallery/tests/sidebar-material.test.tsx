import { expect, open, test } from "nsh/test";

import { parseCssColorToRgba } from "../../../packages/theme/effects";
import { fill } from "./kit";

const alpha = (css: string) => parseCssColorToRgba(css)[3];
const rgb = (css: string) => parseCssColorToRgba(css).slice(0, 3).join(",");

test("Windows views draw the chrome role through the CSS rung in light and dark", async () => {
  const app = await open("./sidebar-material.fixture.tsx", {
    platform: "windows",
    width: 1024,
    height: 700,
  });
  await app.setColorScheme("light");
  await app.waitFor("text:Sidebar body");
  const lightSidebar = fill(app, "id:sidebar");
  const lightThemed = fill(app, "id:themed-chrome");
  expect(Math.abs(alpha(lightSidebar) - 0.88)).toBeLessThan(0.01);
  expect(Math.abs(alpha(lightThemed) - 0.88)).toBeLessThan(0.01);

  await app.setColorScheme("dark");
  await app.waitUntil(() => fill(app, "id:sidebar") !== lightSidebar);
  const darkSidebar = fill(app, "id:sidebar");
  const darkThemed = fill(app, "id:themed-chrome");
  expect(Math.abs(alpha(darkSidebar) - 0.912)).toBeLessThan(0.01);
  expect(Math.abs(alpha(darkThemed) - 0.912)).toBeLessThan(0.01);
  expect(rgb(darkSidebar)).not.toBe(rgb(lightSidebar));
  expect(rgb(darkThemed)).not.toBe(rgb(lightThemed));
});

test("macOS chrome takes the sidebar system material with no painted fill", async () => {
  const app = await open("./sidebar-material.fixture.tsx", {
    platform: "macos",
    width: 1024,
    height: 700,
  });
  for (const scheme of ["light", "dark"] as const) {
    await app.setColorScheme(scheme);
    await app.waitFor("text:Sidebar body");
    expect(app.viewStyle("id:sidebar")?.backgroundColor).toBeUndefined();
    expect(app.viewStyle("id:themed-chrome")?.backgroundColor).toBeUndefined();
  }
});
