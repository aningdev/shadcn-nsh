import { expect, open, test } from "nsh/test";

type Sides = { border: string | null; top: string | null; bottom: string | null };

const read = (texts: string[], key: string) => {
  const text = texts.find((t) => t.startsWith(`${key}:`))?.slice(key.length + 1);
  return text === undefined || text === "" ? null : text;
};

const sides = (texts: string[], key: string): Sides => JSON.parse(read(texts, key) ?? "null");

// 0.8 draws a rounded view whose sides differ in border color with its corner arcs: a surface's top
// or bottom stroke is that side's border color, not an inset line inside one `borderColor`.
for (const scheme of ["light", "dark"] as const) {
  test(`WinUI names its bevel as side border colors, ${scheme}`, async () => {
    const app = await open("./surface-edge.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
    });
    await app.press("text:WinUI");

    expect(read(app.texts(), "split")).toBe("raised,inset,primary");
    const raised = sides(app.texts(), "raised");
    expect(scheme === "light" ? raised.bottom : raised.top).not.toBeNull();
    expect(scheme === "light" ? raised.top : raised.bottom).toBeNull();
    expect(sides(app.texts(), "primary").bottom).not.toBeNull();
  });

  test(`themes without side strokes name none, ${scheme}`, async () => {
    const app = await open("./surface-edge.fixture.tsx", { colorScheme: scheme });
    for (const theme of ["Gallery", "Glass", "Apple", "Material", "Shadcn"]) {
      await app.press(`text:${theme}`);
      expect(read(app.texts(), "split") ?? "").toBe("");
      expect([sides(app.texts(), "raised").top, sides(app.texts(), "raised").bottom]).toEqual([
        null,
        null,
      ]);
    }
  });
}
