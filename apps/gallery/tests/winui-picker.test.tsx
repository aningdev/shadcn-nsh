import { type App, expect, test } from "nsh/test";

import { openGallery } from "./kit";

const triggers = ["select", "date", "time", "combobox"];

const faces = (app: App) => triggers.map((id) => app.viewStyle(`id:${id}`)?.backgroundColor);

for (const scheme of ["light", "dark"] as const) {
  test(`WinUI picker triggers rest as the standard button, ${scheme}`, async () => {
    const app = await openGallery("./winui-picker.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
    });
    // texts() reads what is on screen: the fixture's lines sit below the triggers.
    await app.setViewport(900, 1400);

    // Gallery rests every picker trigger in the same field face.
    const gallery = faces(app);
    expect(gallery).toEqual(triggers.map(() => gallery[0]));

    await app.press("text:WinUI");
    const light = scheme === "light";
    const rest = light ? "#ffffffff" : "#2e2e2eff";
    const hover = light ? "#f9f9f980" : "#ffffff15";
    expect(faces(app)).toEqual(triggers.map(() => rest));

    // The time field's own view rests on the standard button's face.
    expect(app.viewStyle("id:time")?.backgroundColor).toBe(rest);

    for (const id of triggers) {
      await app.hover(`id:${id}`);
      expect(app.viewStyle(`id:${id}`)?.backgroundColor).toBe(hover);
    }

    // Only the combobox being typed in becomes a text field, on the field's own ground.
    await app.press("label:Assignee");
    await app.hover("text:WinUI");
    const focused = faces(app);
    expect(focused.slice(0, 3)).toEqual([rest, rest, rest]);
    expect(focused[3]).toBe(light ? "#ffffffff" : "#2a2a2aff");
    if (!light) expect(focused[3]).not.toBe(rest);
  });
}
