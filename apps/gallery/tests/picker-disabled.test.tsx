import { type App, expect, open, test } from "nsh/test";

/** The picker-like fields the fixture shows disabled, beside the text field's own well. */
const fields = ["select", "select-outline", "date", "time", "combobox", "color"];

function face(app: App, id: string): string | null | undefined {
  return app.viewStyle(`id:${id}`)?.backgroundColor;
}

function opacity(app: App, id: string): number | undefined {
  return app.viewStyle(`id:${id}`)?.opacity;
}

for (const scheme of ["light", "dark"] as const) {
  test(`a disabled picker fades where the theme fades its fields, ${scheme}`, async () => {
    const app = await open("./picker-disabled.fixture.tsx", {
      platform: "macos",
      colorScheme: scheme,
      reducedMotion: true,
    });

    const field = opacity(app, "input");
    expect(field).toBe(0.5);
    for (const id of fields) expect(opacity(app, id)).toBe(field);

    // It stays on its own face: the fade is the whole state.
    expect(face(app, "select-outline")).not.toBe(face(app, "select"));
  });
}

for (const theme of [
  { name: "Material", label: "text:Material" },
  { name: "WinUI", label: "text:WinUI" },
] as const) {
  for (const scheme of ["light", "dark"] as const) {
    test(`a disabled picker turns over to the disabled field in ${theme.name}, ${scheme}`, async () => {
      const app = await open("./picker-disabled.fixture.tsx", {
        platform: "macos",
        colorScheme: scheme,
        reducedMotion: true,
      });
      await app.press(theme.label);

      const field = face(app, "input");
      expect(field).toBeDefined();
      // The face swaps, so nothing is faded over it.
      expect(opacity(app, "input")).toBe(1);
      for (const id of fields) {
        expect(face(app, id)).toBe(field);
        expect(opacity(app, id)).toBe(1);
      }
    });
  }
}
