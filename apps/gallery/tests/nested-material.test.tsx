import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

import { parseCssColorToRgba } from "../../../packages/theme/effects";

const text = (app: App, prefix: string) =>
  app
    .texts()
    .find((line) => line.startsWith(prefix))!
    .slice(prefix.length);

test("a glass frame inside a glass frame draws its opaque fill only", async () => {
  const app = await open("./nested-material.fixture.tsx", {
    platform: "web",
    colorScheme: "light",
    width: 800,
    height: 1200,
  });

  // On the page the surfaces blur; even a floating role inside glass is nested and opaques.
  expect(text(app, "page-filter=")).toContain("blur(");
  expect(text(app, "nested-filter=")).toBe("none");
  expect(text(app, "overlay-filter=")).toContain("blur(");
  expect(text(app, "nested-overlay-filter=")).toBe("none");
  const fill = text(app, "nested-fill=");
  expect(fill).not.toBe("none");

  // The nested frame paints its opaque face on screen, so it still reads as its own face.
  const painted = app.viewStyle("id:nested-raised")!.backgroundColor!;
  const rgba = parseCssColorToRgba(painted);
  expect(rgba[3]).toBe(1);
  expect(app.viewStyle("id:page-raised")!.backgroundColor).toBe(painted);
  // The nested glass role paints an opaque fill rather than a tinted one.
  const nestedOverlay = app.viewStyle("id:nested-overlay")!.backgroundColor!;
  expect(parseCssColorToRgba(nestedOverlay)[3]).toBe(1);
});
