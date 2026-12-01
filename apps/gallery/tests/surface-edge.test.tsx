import { expect, open, test } from "nsh/test";

type Line = { x: number; y: number; inset: boolean };

const read = (texts: string[], key: string) =>
  texts.find((t) => t.startsWith(`${key}:`))?.slice(key.length + 1);

// NSH draws no corner arcs where a rounded view's sides differ in border color: a surface's top or
// bottom stroke is an inset line inside one `borderColor`, never a side color of its own.
for (const scheme of ["light", "dark"] as const) {
  test(`no theme's surface resolves a side border color apart from its border, ${scheme}`, async () => {
    const app = await open("./surface-edge.fixture.tsx", { colorScheme: scheme });
    for (const theme of ["WinUI", "Gallery", "Glass", "Apple", "Material", "Shadcn"]) {
      await app.press(`text:${theme}`);
      expect(read(app.texts(), "split")).toBe("");
    }
  });

  test(`the WinUI raised surface draws its bevel as an inset line, ${scheme}`, async () => {
    const app = await open("./surface-edge.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
    });
    await app.press("text:WinUI");
    const raised = JSON.parse(read(app.texts(), "raised") ?? "null");
    // Light's bevel is the bottom (y -1), dark's the top (y 1); the other side equals the border.
    expect(raised.map(({ x, y, inset }: Line) => ({ x, y, inset }))).toEqual([
      { x: 0, y: scheme === "light" ? -1 : 1, inset: true },
    ]);
    const accent = JSON.parse(read(app.texts(), "accent") ?? "null");
    expect(accent.map(({ x, y, inset }: Line) => ({ x, y, inset }))).toEqual([
      { x: 0, y: -1, inset: true },
    ]);
    // A press draws no bevel, and says so over the rest style.
    expect(JSON.parse(read(app.texts(), "press") ?? "{}").boxShadow).toBe("none");
  });

  test(`a theme without side strokes draws no line, ${scheme}`, async () => {
    const app = await open("./surface-edge.fixture.tsx", { colorScheme: scheme });
    for (const theme of ["Apple", "Material", "Shadcn"]) {
      await app.press(`text:${theme}`);
      const raised: Line[] | string | null = JSON.parse(read(app.texts(), "raised") ?? "null");
      expect(Array.isArray(raised) && raised.some((l) => l.inset && l.y === -1)).toBe(false);
    }
  });
}
