import { expect, test } from "nsh/test";

import { parseCssColorToRgba } from "../../../packages/theme/effects";
import { openGallery } from "./kit";

test("WinUI window content draws its thin face, top-left corner and top/left edge", async () => {
  const app = await openGallery("./window-content.fixture.tsx", {
    platform: "windows",
    width: 1024,
    height: 700,
  });
  await app.waitFor("text:Sidebar body");
  await app.waitFor("text:fill=window");
  const detail = app.viewStyle("id:detail");
  expect(detail?.backgroundColor).toBeDefined();
  expect(parseCssColorToRgba(detail!.backgroundColor!)[3]).toBeLessThan(1);
  expect(detail?.cornerRadii?.[0]).toBe(8);
  expect(detail?.cornerRadii?.[1] ?? 0).toBe(0);
  expect(detail?.borderWidths?.[0]).toBeGreaterThan(0);
  expect(detail?.borderWidths?.[1] ?? 0).toBe(0);
  expect(detail?.borderWidths?.[2] ?? 0).toBe(0);
  expect(detail?.borderWidths?.[3]).toBeGreaterThan(0);

  await app.press("id:toggle");
  await app.waitFor("text:theme=shadcn");
  await app.waitUntil(() => app.texts().some((line) => line.startsWith("fill=opaque")));
  const opaque = app.viewStyle("id:detail");
  expect(opaque?.backgroundColor).toBeDefined();
  expect(parseCssColorToRgba(opaque!.backgroundColor!)[3]).toBe(1);
  expect(opaque?.cornerRadii).toBeUndefined();
  expect(opaque?.borderWidths).toBeUndefined();
});

test("SplitView columns own the window content surface; NavPages inside them draw no layer", async () => {
  const app = await openGallery("./window-content-nav.fixture.tsx", {
    platform: "windows",
    width: 1024,
    height: 700,
  });
  await app.waitFor("text:Sidebar body");
  await app.waitFor("text:Page body");

  const sidebarPage = app.viewStyle("id:sidebarNavPage");
  expect(sidebarPage?.backgroundColor).toBeUndefined();
  expect(sidebarPage?.cornerRadii).toBeUndefined();
  expect(sidebarPage?.borderWidths).toBeUndefined();

  const framed = app.viewStyle("id:detail");
  expect(framed?.backgroundColor).toBeDefined();
  expect(parseCssColorToRgba(framed!.backgroundColor!)[3]).toBeLessThan(1);
  expect(framed?.cornerRadii?.[0]).toBe(8);
  expect(framed?.borderWidths?.[0]).toBeGreaterThan(0);
  expect(framed?.borderWidths?.[3]).toBeGreaterThan(0);

  const nested = app.viewStyle("id:nav-page");
  expect(nested?.backgroundColor).toBeUndefined();
  expect(nested?.cornerRadii).toBeUndefined();
  expect(nested?.borderWidths).toBeUndefined();

  await app.press("id:toggle-sidebar");
  await app.waitUntil(() => app.viewStyle("id:detail")?.cornerRadii === undefined);
  const full = app.viewStyle("id:detail");
  expect(full?.backgroundColor).toBeDefined();
  expect(parseCssColorToRgba(full!.backgroundColor!)[3]).toBeLessThan(1);
  expect(full?.borderWidths).toBeUndefined();
  expect(app.viewStyle("id:nav-page")?.backgroundColor).toBeUndefined();
});

test("a standalone NavPage draws only the window content face, without corner or edge", async () => {
  const app = await openGallery("./window-content-standalone.fixture.tsx", {
    platform: "windows",
    width: 1024,
    height: 700,
  });
  await app.waitFor("text:Standalone body");
  const page = app.viewStyle("id:standalone-page");
  expect(page?.backgroundColor).toBeDefined();
  expect(parseCssColorToRgba(page!.backgroundColor!)[3]).toBeLessThan(1);
  expect(page?.cornerRadii).toBeUndefined();
  expect(page?.borderWidths).toBeUndefined();
});
