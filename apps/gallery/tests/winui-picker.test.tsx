import { type App, expect, open, test } from "nsh/test";

const triggers = ["select", "select-outline", "date", "time", "combobox"];

const faces = (app: App) => triggers.map((id) => app.viewStyle(`id:${id}`)?.backgroundColor);

function dumped(app: App, name: string): Record<string, unknown> {
  const line = app.texts().find((text) => text.startsWith(`${name}=`));
  if (!line) throw new Error(`missing ${name}`);
  return JSON.parse(line.slice(name.length + 1));
}

for (const scheme of ["light", "dark"] as const) {
  test(`WinUI picker triggers rest as the standard button, ${scheme}`, async () => {
    const app = await open("./winui-picker.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
      reducedMotion: true,
    });
    // texts() reads what is on screen: the fixture's lines sit below the triggers.
    await app.setViewport(900, 1400);

    // Gallery keeps its field wells; its outline select stays the raised surface.
    const gallery = faces(app);
    expect(gallery[1]).not.toBe(gallery[0]);
    expect(gallery.filter((face) => face === gallery[0]).length).toBe(4);

    await app.press("text:WinUI");
    const light = scheme === "light";
    const rest = light ? "#ffffffb3" : "#ffffff0f";
    const hover = light ? "#f9f9f980" : "#ffffff15";
    expect(faces(app)).toEqual(triggers.map(() => rest));

    // The edge is the standard button's: the elevation line is one of its two horizontal strokes.
    const button = dumped(app, "button");
    const time = dumped(app, "time");
    for (const key of ["backgroundColor", "borderColor"]) {
      expect(time[key]).toBe(button[key]);
    }
    expect(time.boxShadow).toEqual(button.boxShadow);
    expect(button.borderTopColor).toBeUndefined();
    expect(button.borderBottomColor).toBeUndefined();
    expect(JSON.stringify(button.boxShadow)).toContain('"inset":true');

    for (const id of triggers) {
      await app.hover(`id:${id}`);
      expect(app.viewStyle(`id:${id}`)?.backgroundColor).toBe(hover);
    }

    // Only the combobox being typed in becomes a text field, on the field's own ground.
    await app.press("label:Assignee");
    await app.hover("text:WinUI");
    const focused = faces(app);
    expect(focused.slice(0, 4)).toEqual([rest, rest, rest, rest]);
    expect(focused[4]).not.toBe(rest);
  });
}
