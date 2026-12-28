import { type App, expect, test } from "nsh/test";

import { openGallery } from "./kit";

const triggers = ["select", "date", "time", "combobox"];

/** A field's height, face, edge and corners. */
const box = (app: App, id: string) => {
  const style = app.viewStyle(`id:${id}`);
  return {
    height: app.layout(`id:${id}`)?.height,
    face: style?.backgroundColor,
    edges: style?.borderColors,
    widths: style?.borderWidths,
    corners: style?.cornerRadii,
  };
};

for (const scheme of ["light", "dark"] as const) {
  test(`picker triggers are drawn as the input beside them, in Gallery and WinUI, ${scheme}`, async () => {
    const app = await openGallery("./winui-picker.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
    });
    await app.setViewport(900, 1400);
    for (const theme of ["gallery", "winui"]) {
      if (theme === "winui") await app.press("text:WinUI");
      await app.hover("text:WinUI");
      const rest = box(app, "input");
      for (const id of triggers) expect({ id, ...box(app, id) }).toEqual({ id, ...rest });
      expect(box(app, "select-soft")).toEqual(box(app, "input-soft"));

      await app.hover("id:input");
      const hovered = box(app, "input");
      for (const id of triggers) {
        await app.hover(`id:${id}`);
        expect({ id, ...box(app, id) }).toEqual({ id, ...hovered });
      }
    }
    // WinUI's field: a darker line under it than around it.
    const [top, , bottom] = box(app, "select").edges ?? [];
    expect(bottom).not.toBe(top);
  });
}
