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

// `disabled` is a state, not a shape: a picker that goes off after mount takes the disabled field
// and gives it back, so the look cannot be settled at mount.
test("a picker disabled after mount fades, and comes back", async () => {
  const app = await open("./picker-disabled.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    reducedMotion: true,
  });

  const field = opacity(app, "input");
  expect(opacity(app, "late-date")).toBe(field);
  expect(opacity(app, "late-time")).toBe(field);

  await app.press("text:late:off");
  await app.waitUntil(() => app.texts().includes("late:on"));
  expect(opacity(app, "late-date")).toBe(1);
  expect(opacity(app, "late-time")).toBe(1);

  await app.press("text:late:on");
  await app.waitUntil(() => app.texts().includes("late:off"));
  expect(opacity(app, "late-date")).toBe(field);
  expect(opacity(app, "late-time")).toBe(field);
});

// Where the theme turns a disabled field over to its own ground, that ground has to follow the
// state too: a face settled at mount would keep the disabled one after the field came back.
test("a picker that comes back leaves the theme's disabled face", async () => {
  const app = await open("./picker-disabled.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    reducedMotion: true,
  });
  await app.press("text:Material");
  await app.waitUntil(() => app.texts().includes("late:off"));

  const off = face(app, "late-date");
  const offTime = face(app, "late-time");
  expect(off).toBe(face(app, "input"));

  await app.press("text:late:off");
  await app.waitUntil(() => app.texts().includes("late:on"));
  expect(face(app, "late-date")).not.toBe(off);
  expect(face(app, "late-time")).not.toBe(offTime);
});
