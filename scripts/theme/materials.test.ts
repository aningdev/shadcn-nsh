/**
 * Tests for the glass matrix (`materials-matrix.ts`) and its page (`docs/theme-materials.md`).
 */
import { describe, expect, test } from "bun:test";

import { materials } from "../../packages/theme/materials";
import { renderPage } from "./materials";
import { materialLabel, materialMatrix, MATRIX_THEMES, NONE } from "./materials-matrix";

const column = (id: string) => MATRIX_THEMES.findIndex((t) => t.id === id);

describe("materialMatrix", () => {
  const matrix = materialMatrix();
  const cell = (name: string, theme: string) => {
    const row = matrix.surfaces.find((r) => r.name === name);
    if (!row) throw new Error(`no surface row ${name}`);
    return row.cells[column(theme)];
  };

  test("one row per surface role and one cell per theme", () => {
    expect(matrix.surfaces.length).toBe(7);
    for (const row of matrix.surfaces) {
      expect(row.cells.length).toBe(MATRIX_THEMES.length);
    }
  });

  test("NSH Gallery only wears regular glass on the dock; shadcn/ui has no material", () => {
    expect(cell("dock", "nsh-gallery")).toBe("glass-regular");
    expect(cell("dock", "shadcn")).toBe(NONE);
    for (const role of ["card", "chrome", "overlay", "modal", "hint"]) {
      expect(cell(role, "nsh-gallery")).toBe(NONE);
      expect(cell(role, "shadcn")).toBe(NONE);
    }
  });

  test("Apple wears acrylic at intensity 1 on modal, acrylic on chrome and floating roles, and regular glass on dock", () => {
    expect(cell("chrome", "apple")).toBe("acrylic");
    expect(cell("overlay", "apple")).toBe("acrylic");
    expect(cell("modal", "apple")).toBe("acrylic @ 1");
    expect(cell("hint", "apple")).toBe("acrylic");
    expect(cell("dock", "apple")).toBe("glass-regular");
  });

  test("WinUI 3 wears acrylic at intensity 1 on chrome and modal, and acrylic on every other material role", () => {
    expect(cell("chrome", "winui")).toBe("acrylic @ 1");
    expect(cell("overlay", "winui")).toBe("acrylic");
    expect(cell("modal", "winui")).toBe("acrylic @ 1");
    expect(cell("hint", "winui")).toBe("acrylic");
    expect(cell("dock", "winui")).toBe("acrylic");
  });

  test("Material has no glass: every surface is opaque", () => {
    for (const row of matrix.surfaces) {
      expect(row.cells[column("material")]).toBe(NONE);
    }
  });

  test("materialLabel names a material, appends a non-default intensity, or none", () => {
    expect(materialLabel("acrylic")).toBe("acrylic");
    expect(materialLabel("acrylic", 0.5)).toBe("acrylic");
    expect(materialLabel("acrylic", 1)).toBe("acrylic @ 1");
    expect(materialLabel("glass-regular", 0.8)).toBe("glass-regular @ 0.8");
    expect(materialLabel(undefined)).toBe(NONE);
    expect(materialLabel(null)).toBe(NONE);
  });

  test("the page renders the surface, material and layer tables", () => {
    const page = renderPage(matrix);
    expect(page).toContain("## 1 表面角色");
    expect(page).toContain("## 2 内置材质");
    expect(page).toContain("## 3 层级 × 平台");
    expect(Object.keys(materials)).toEqual(["glass-regular", "glass-clear", "acrylic"]);
    // The table is padded to its widest cell, so compare with runs of spaces collapsed.
    expect(page.replaceAll(/ {2,}/g, " ")).toContain("| `glass-regular` |");
    expect(page.replaceAll(/ {2,}/g, " ")).toContain("| `acrylic` |");
    expect(page).toContain("acrylic @ 1");
    expect(page.replaceAll(/ {2,}/g, " ")).toContain("| macOS backdrop material |");
    expect(page.replaceAll(/ {2,}/g, " ")).toContain(
      "| `popover` | opaque | native | native | opaque | css | css | menu，behindWindow，state active |",
    );
  });
});
