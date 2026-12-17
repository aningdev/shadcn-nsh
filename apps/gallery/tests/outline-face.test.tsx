import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// The outline/raised face: Apple's NSPopUpButton and NSButton share it, and Material 3's outlined
// button and exposed dropdown rest on the same bare outlined face.
type Gallery = Awaited<ReturnType<typeof openGallery>>;
const styleOf = (app: Gallery, id: string) => app.viewStyle(`id:${id}`);
const alpha = (hex: string) => parseInt(hex.slice(-2), 16) / 255;
const red = (hex: string) => parseInt(hex.slice(1, 3), 16) / 255;
const shadows = (style: ReturnType<typeof styleOf>) => style?.boxShadow ?? [];

for (const scheme of ["light", "dark"] as const) {
  test(`Apple outline face: white / lifted grey, hairline edge, small shadow, ${scheme}`, async () => {
    const app = await openGallery("./outline-face.fixture.tsx", {
      colorScheme: scheme,
      width: 460,
      height: 420,
    });
    const select = styleOf(app, "select-outline");
    const button = styleOf(app, "button-outline");
    expect(select).toBeDefined();
    expect(button).toBeDefined();
    // Select outline and Button outline share the raised face.
    expect(select?.backgroundColor).toBe(button?.backgroundColor);
    expect(select?.borderColors?.[0]).toBe(button?.borderColors?.[0]);
    expect(select?.borderWidths).toEqual([1, 1, 1, 1]);
    expect(select?.cornerRadii).toEqual([8, 8, 8, 8]);
    expect(button?.cornerRadii).toEqual([6, 6, 6, 6]);
    expect(select?.boxShadow?.length ?? 0).toBe(1);
    expect(button?.boxShadow).toEqual(select?.boxShadow);
    const edge = select?.borderColors?.[0] ?? "";
    expect(alpha(edge)).toBeGreaterThanOrEqual(0.1);
    expect(alpha(edge)).toBeLessThanOrEqual(0.15);

    const drop = shadows(select)[0]!;
    if (scheme === "light") {
      expect(select?.backgroundColor).toBe("#ffffffff");
      expect(shadows(select).length).toBe(1);
      expect(drop.inset).toBe(false);
      expect(drop.x).toBe(0);
      expect(drop.y).toBeLessThanOrEqual(0.5);
      expect(drop.blur).toBeLessThanOrEqual(1);
      expect(alpha(drop.color)).toBeGreaterThanOrEqual(0.1);
      expect(alpha(drop.color)).toBeLessThanOrEqual(0.15);
      expect(app.spanStyle("text:Open")?.color).toBe("#000000ff");
    } else {
      // Lighter grey over the window: about white 18–25%.
      const face = select?.backgroundColor ?? "";
      expect(red(face)).toBeGreaterThanOrEqual(0.18);
      expect(red(face)).toBeLessThanOrEqual(0.25);
      // The dark edge is a faint white highlight; the lift is an inset top highlight, not a shadow.
      expect(edge.startsWith("#ffffff")).toBe(true);
      expect(shadows(select).filter((s) => !s.inset).length).toBe(0);
      expect(drop.inset).toBe(true);
      expect(drop.y).toBe(1);
      expect(alpha(drop.color)).toBeLessThanOrEqual(0.1);
      expect(app.spanStyle("text:Open")?.color).toBe("#ffffffff");
    }
    // The theme's existing control-height ladder and 13-point label stay.
    expect(app.layout("id:select-outline")?.height).toBe(28);
    expect(app.spanStyle("text:Open")?.fontSize).toBe(13);
    expect(app.spanStyle("text:Open")?.fontWeight).toBe(400);
    // Other users of the face and the shared controls stay put.
    expect(styleOf(app, "button-secondary")?.backgroundColor).toBe(
      scheme === "light" ? "#efeff0ff" : "#323236ff",
    );
    expect(styleOf(app, "button-filled")?.backgroundColor).toBe(
      scheme === "light" ? "#007affff" : "#0a84ffff",
    );
    expect(styleOf(app, "segmented")?.backgroundColor).toBeUndefined();
    app.dispose();
  });

  test(`Material outline faces: bare container, Outline edge, exposed dropdown box, ${scheme}`, async () => {
    const app = await openGallery("./outline-face.fixture.tsx", {
      colorScheme: scheme,
      width: 460,
      height: 420,
    });
    await app.press("id:theme-material");
    const outline = styleOf(app, "select-outline");
    const button = styleOf(app, "button-outline");
    const field = styleOf(app, "select-default");
    const edge = scheme === "light" ? "#79747eff" : "#938f99ff";
    // Outlined buttons and the Select outline trigger have a transparent container, a 1dp Outline
    // edge and no elevation.
    for (const face of [outline, button]) {
      expect(face?.backgroundColor).toBeUndefined();
      expect(face?.borderWidths).toEqual([1, 1, 1, 1]);
      expect(face?.borderColors).toEqual([edge, edge, edge, edge]);
      expect(face?.boxShadow).toBeUndefined();
    }
    // Button outline is a full pill; the Select outline trigger keeps the control radius (4).
    expect(button?.cornerRadii).toEqual([999, 999, 999, 999]);
    expect(outline?.cornerRadii).toEqual([4, 4, 4, 4]);
    // Select default rests as the M3 outlined exposed dropdown: bare container, 1dp Outline edge
    // all around, 4 corner, and the theme's desktop control height.
    expect(field?.backgroundColor).toBeUndefined();
    expect(field?.borderWidths).toEqual([1, 1, 1, 1]);
    expect(field?.borderColors).toEqual([edge, edge, edge, edge]);
    expect(field?.cornerRadii).toEqual([4, 4, 4, 4]);
    expect(field?.boxShadow).toBeUndefined();
    expect(app.layout("id:select-default")?.height).toBe(32);
    // M3 label medium stays 500; the outline button's ink/size are component-owned (see summary).
    expect(app.spanStyle("text:Open")?.fontWeight).toBe(500);
    app.dispose();
  });
}
