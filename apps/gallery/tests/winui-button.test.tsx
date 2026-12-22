import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

type Gallery = Awaited<ReturnType<typeof openGallery>>;

/** `secondary` is a fill with no edge, `outline` an edge with no fill, whatever the theme. */
function expectVariants(app: Gallery) {
  const secondary = app.viewStyle("id:secondary");
  expect(secondary?.backgroundColor).toBeDefined();
  expect(secondary?.borderColors?.every((color) => color.endsWith("00")) ?? true).toBe(true);
  expect(secondary?.boxShadow ?? []).toEqual([]);
  const outline = app.viewStyle("id:outline");
  expect(outline?.backgroundColor).toBeUndefined();
  expect(outline?.borderColors?.every((color) => !color.endsWith("00"))).toBe(true);
  expect(outline?.boxShadow ?? []).toEqual([]);
}

for (const scheme of ["light", "dark"] as const) {
  test(`secondary fills and outline edges in NSH Gallery and WinUI, ${scheme}`, async () => {
    const app = await openGallery("./winui-button.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
    });
    expectVariants(app);
    await app.press("text:WinUI");
    expectVariants(app);
    expect(app.layout("id:secondary")?.height).toBe(32);
    expect(app.layout("id:outline")?.height).toBe(32);

    // The pointer deepens the grey, and washes the outline inside the edge it keeps.
    const rest = app.viewStyle("id:secondary")?.backgroundColor;
    await app.hover("id:secondary");
    expect(app.viewStyle("id:secondary")?.backgroundColor).not.toBe(rest);
    const edge = app.viewStyle("id:outline")?.borderColors;
    await app.hover("id:outline");
    expect(app.viewStyle("id:outline")?.backgroundColor).toBeDefined();
    expect(app.viewStyle("id:outline")?.borderColors).toEqual(edge);
  });
}
