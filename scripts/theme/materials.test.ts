/**
 * Tests for the material matrix (`materials-matrix.ts`) and its page (`docs/theme-materials.md`).
 */
import { describe, expect, test } from "bun:test";

import { renderPage } from "./materials";
import { MATRIX_THEMES, materialLabel, materialMatrix, NONE } from "./materials-matrix";

const column = (id: string) => MATRIX_THEMES.findIndex((t) => t.id === id);

describe("materialMatrix", () => {
  const matrix = materialMatrix();
  const cell = (name: string, theme: string) => {
    const row = matrix.surfaces.find((r) => r.name === name);
    if (!row) throw new Error(`no surface row ${name}`);
    return row.cells[column(theme)];
  };

  test("one row per surface role and one cell per theme", () => {
    expect(matrix.surfaces.length).toBe(10);
    for (const row of [...matrix.surfaces, ...matrix.lenses]) {
      expect(row.cells.length).toBe(MATRIX_THEMES.length);
    }
  });

  test("NSH Gallery and shadcn/ui use no material", () => {
    for (const row of matrix.surfaces) {
      expect(row.cells[column("nsh-gallery")]).toBe(NONE);
      expect(row.cells[column("shadcn")]).toBe(NONE);
    }
  });

  test("Apple wears the system presets on its roles", () => {
    expect(cell("chrome", "apple")).toBe("system/sidebar");
    expect(cell("raised", "apple")).toBe("system/header");
    expect(cell("overlay", "apple")).toBe("system/menu");
    expect(cell("modal", "apple")).toBe("system/sheet");
    expect(cell("hint", "apple")).toBe("system/tooltip");
    expect(cell("glass", "apple")).toBe("system/glass");
  });

  test("Material wears the system presets and marks them native", () => {
    expect(cell("chrome", "material")).toBe("system/sidebar · native");
    expect(cell("raised", "material")).toBe("system/header · native");
    expect(cell("overlay", "material")).toBe("system/menu · native");
    expect(cell("modal", "material")).toBe("system/sheet · native");
    expect(cell("hint", "material")).toBe("system/tooltip · native");
    expect(cell("glass", "material")).toBe("system/glass · native");
  });

  test("WinUI 3 wears the system presets without the native mark", () => {
    expect(cell("chrome", "winui")).toBe("system/sidebar");
    expect(cell("raised", "winui")).toBe("system/header");
    expect(cell("overlay", "winui")).toBe("system/menu");
    expect(cell("modal", "winui")).toBe("system/sheet");
    expect(cell("hint", "winui")).toBe("system/tooltip");
    expect(cell("glass", "winui")).toBe("system/glass");
  });

  test("Solid Glass draws its glass with liquid-glass and no native mark", () => {
    expect(cell("glass", "solid-glass")).toBe("liquid-glass/clear");
    expect(cell("chrome", "solid-glass")).toBe("vibrancy/chrome");
    expect(cell("overlay", "solid-glass")).toBe("custom");
  });

  test("a control lens shows the borrowed role and its material", () => {
    const lens = matrix.lenses.find((r) => r.name === "slider.thumb.face");
    expect(lens?.cells[column("solid-glass")]).toBe("`glass` → liquid-glass/clear");
    expect(lens?.cells[column("material")]).toBe("—");
  });

  test("materialLabel names a spec without a preset as custom", () => {
    expect(materialLabel({ fallbackOpacity: 0.8 })).toBe("custom");
    expect(materialLabel("vibrancy/thin")).toBe("vibrancy/thin");
    expect(materialLabel(undefined)).toBe(NONE);
  });

  test("the page renders both tables", () => {
    const page = renderPage(matrix);
    expect(page).toContain("## 1 表面角色");
    expect(page).toContain("## 2 控件透镜");
    // The table is padded to its widest cell, so compare with runs of spaces collapsed.
    expect(page.replace(/ {2,}/g, " ")).toContain(
      "| `glass` | — | — | liquid-glass/clear | system/glass | system/glass · native | system/glass |",
    );
  });
});
