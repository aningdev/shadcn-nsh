import { expect, open, test } from "nsh/test";

import { readNullable } from "./kit";

type Sides = { border: string | null; top: string | null; bottom: string | null };

const sides = (texts: string[], key: string): Sides =>
  JSON.parse(readNullable(texts, key) ?? "null");

// 0.8 draws a rounded view whose sides differ in border color with its corner arcs: a surface's top
// or bottom stroke is that side's border color, not an inset line inside one `borderColor`.
for (const scheme of ["light", "dark"] as const) {
  test(`WinUI names its bevel as side border colors, ${scheme}`, async () => {
    const app = await open("./surface-edge.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
    });
    await app.press("text:WinUI");

    expect(readNullable(app.texts(), "split")).toBe("raised,inset,primary");
    const raised = sides(app.texts(), "raised");
    expect(scheme === "light" ? raised.bottom : raised.top).not.toBeNull();
    expect(scheme === "light" ? raised.top : raised.bottom).toBeNull();
    expect(sides(app.texts(), "primary").bottom).not.toBeNull();
  });

  test(`themes without side strokes name only chrome's bottom line, ${scheme}`, async () => {
    const app = await open("./surface-edge.fixture.tsx", { colorScheme: scheme });
    for (const theme of ["Gallery", "Apple", "Material", "Shadcn"]) {
      await app.press(`text:${theme}`);
      // Chrome's bottom line is the one side stroke a theme may set outside its border.
      const split = (readNullable(app.texts(), "split") ?? "")
        .split(",")
        .filter((role) => role !== "" && role !== "chrome");
      expect(split).toEqual([]);
      expect([sides(app.texts(), "raised").top, sides(app.texts(), "raised").bottom]).toEqual([
        null,
        null,
      ]);
    }
  });
}
