import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

import { parseCssColorToRgba } from "../../../packages/theme/effects";

const text = (app: App, prefix: string) =>
  app
    .texts()
    .find((line) => line.startsWith(prefix))!
    .slice(prefix.length);

test("a material frame inside a material frame draws its tint only", async () => {
  const app = await open("./nested-material.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 800,
    height: 1200,
  });

  // On the page the raised material blurs; inside the glass it keeps the fill and loses the blur.
  expect(text(app, "page-filter=")).toContain("blur(");
  expect(text(app, "nested-filter=")).toBe("none");
  const fill = text(app, "nested-fill=");
  expect(fill).not.toBe("none");

  // The nested frame paints that tint on screen, so it still reads as its own face.
  const painted = app.viewStyle("id:nested-raised")!.backgroundColor!;
  const rgba = parseCssColorToRgba(painted);
  const want = parseCssColorToRgba(fill);
  expect(rgba.slice(0, 3)).toEqual(want.slice(0, 3));
  expect(Math.abs(rgba[3] - want[3]) < 0.01).toBe(true);
  expect(app.viewStyle("id:page-raised")!.backgroundColor).toBe(painted);

  // A floating layer is a layer of its own wherever it is: its reading panel still blurs.
  expect(text(app, "overlay-filter=")).toContain("blur(");
});
