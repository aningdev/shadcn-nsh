import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// An outline button always draws its edge. Apple raises a light face inside it; Material 3's stays
// bare, and its exposed dropdown rests on the same outlined face.
type Gallery = Awaited<ReturnType<typeof openGallery>>;
const styleOf = (app: Gallery, id: string) => app.viewStyle(`id:${id}`);
const alpha = (hex: string) => parseInt(hex.slice(-2), 16) / 255;
const shadows = (style: ReturnType<typeof styleOf>) => style?.boxShadow ?? [];

for (const scheme of ["light", "dark"] as const) {
  test(`Apple outline face: a raised control inside a hairline edge, ${scheme}`, async () => {
    const app = await openGallery("./outline-face.fixture.tsx", {
      colorScheme: scheme,
      width: 460,
      height: 420,
    });
    const select = styleOf(app, "select-default");
    const input = styleOf(app, "input-default");
    const button = styleOf(app, "button-outline");
    expect(select).toBeDefined();
    expect(input).toBeDefined();
    expect(button).toBeDefined();
    // A Select's default trigger and an Input rest on the same field face.
    expect(select?.backgroundColor).toBe(input?.backgroundColor);
    expect(select?.borderColors).toEqual(input?.borderColors);
    expect(select?.borderWidths).toEqual(input?.borderWidths);
    expect(select?.boxShadow).toEqual(input?.boxShadow);
    // An outline button is a raised push button: its own face, its shade and an edge.
    expect(button?.backgroundColor).toBe(scheme === "light" ? "#ffffffff" : "#3d3d3fff");
    expect(shadows(button).length).toBeGreaterThan(0);
    expect(button?.borderWidths).toEqual([1, 1, 1, 1]);
    expect(button?.cornerRadii).toEqual([6, 6, 6, 6]);
    const edge = button?.borderColors?.[0] ?? "";
    expect(edge.startsWith(scheme === "light" ? "#000000" : "#ffffff")).toBe(true);
    expect(alpha(edge)).toBeGreaterThanOrEqual(0.1);
    expect(alpha(edge)).toBeLessThanOrEqual(0.15);
    expect(app.spanStyle("text:Open")?.color).toBe(scheme === "light" ? "#000000ff" : "#ffffffff");
    // The theme's existing control-height ladder and 13-point label stay.
    expect(app.layout("id:select-default")?.height).toBe(28);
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
    const button = styleOf(app, "button-outline");
    const field = styleOf(app, "select-default");
    const edge = scheme === "light" ? "#79747eff" : "#938f99ff";
    // The outlined button has a transparent container, a 1dp Outline edge and no elevation.
    expect(button?.backgroundColor).toBeUndefined();
    expect(button?.borderWidths).toEqual([1, 1, 1, 1]);
    expect(button?.borderColors).toEqual([edge, edge, edge, edge]);
    expect(button?.boxShadow).toBeUndefined();
    // Button outline is a full pill; the Select field keeps the control radius (4).
    expect(button?.cornerRadii).toEqual([999, 999, 999, 999]);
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
