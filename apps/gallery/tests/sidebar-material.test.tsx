import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

import { parseCssColorToRgba } from "../../../packages/theme/effects";

const fill = (app: App, id: string) => app.viewStyle(`id:${id}`)?.backgroundColor ?? "";
const alpha = (css: string) => parseCssColorToRgba(css)[3];
const rgb = (css: string) => parseCssColorToRgba(css).slice(0, 3).join(",");

test("Windows sidebar draws an opaque fill that follows light and dark", async () => {
  const app = await open("./sidebar-material.fixture.tsx", {
    platform: "windows",
    width: 1024,
    height: 700,
  });
  await app.setColorScheme("light");
  await app.waitFor("text:Sidebar body");
  const lightSidebar = fill(app, "sidebar");
  const lightThemed = fill(app, "themed-chrome");
  expect(alpha(lightSidebar)).toBe(1);
  expect(alpha(lightThemed)).toBe(1);

  await app.setColorScheme("dark");
  await app.waitUntil(() => fill(app, "sidebar") !== lightSidebar);
  const darkSidebar = fill(app, "sidebar");
  const darkThemed = fill(app, "themed-chrome");
  expect(alpha(darkSidebar)).toBe(1);
  expect(alpha(darkThemed)).toBe(1);
  expect(rgb(darkSidebar)).not.toBe(rgb(lightSidebar));
  expect(rgb(darkThemed)).not.toBe(rgb(lightThemed));
});

test("ThemedSurface follows the color scheme on macOS", async () => {
  const app = await open("./sidebar-material.fixture.tsx", {
    platform: "macos",
    width: 1024,
    height: 700,
  });
  await app.setColorScheme("light");
  await app.waitFor("text:Sidebar body");
  const lightSidebar = fill(app, "sidebar");
  const lightThemed = fill(app, "themed-chrome");

  await app.setColorScheme("dark");
  await app.waitUntil(() => fill(app, "themed-chrome") !== lightThemed);
  expect(fill(app, "themed-chrome")).not.toBe(lightThemed);
  expect(fill(app, "sidebar")).not.toBe(lightSidebar);
});
