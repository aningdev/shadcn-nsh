import { expect, open, test } from "nsh/test";

import { parseCssColorToRgba } from "../../../packages/theme/effects";
import { findRequired } from "./kit";

test("a glass frame inside a glass frame keeps its opaque fill and drops its material", async () => {
  const app = await open("./nested-material.fixture.tsx", {
    platform: "web",
    colorScheme: "light",
    width: 800,
    height: 1200,
  });

  // On the web the acrylic material draws as CSS blur; inside glass everything is nested and
  // falls to its opaque fill.
  expect(findRequired(app, "page-filter=")).toBe("blur(24px) saturate(1.36)");
  expect(findRequired(app, "nested-filter=")).toBe("none");
  expect(findRequired(app, "overlay-filter=")).toBe("blur(24px) saturate(1.36)");
  expect(findRequired(app, "nested-overlay-filter=")).toBe("none");
  const fill = findRequired(app, "nested-fill=");
  expect(fill).not.toBe("none");

  // The nested frame paints its opaque face on screen, so it still reads as its own face.
  const painted = app.viewStyle("id:nested-card")!.backgroundColor!;
  const rgba = parseCssColorToRgba(painted);
  expect(rgba[3]).toBe(1);
  expect(app.viewStyle("id:page-card")!.backgroundColor).toBe(painted);
  // The nested glass role paints an opaque fill rather than a tinted one.
  const nestedOverlay = app.viewStyle("id:nested-overlay")!.backgroundColor!;
  expect(parseCssColorToRgba(nestedOverlay)[3]).toBe(1);

  // The glass highlight is drawn once: the outer frame has it, the nested one drops it.
  const outer = app.viewStyle("id:page-highlight")!;
  const inner = app.viewStyle("id:nested-highlight")!;
  expect(JSON.stringify(outer.boxShadow)).toContain('"inset":true');
  expect(JSON.stringify(inner.boxShadow ?? "")).not.toContain('"inset":true');
});
