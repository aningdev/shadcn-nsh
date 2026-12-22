/**
 * Tests for the glass matrix (`materials-matrix.ts`) and its page (`docs/theme-materials.md`).
 */
import { describe, expect, test } from "bun:test";

import { materials } from "../../packages/theme/materials";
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
    expect(matrix.surfaces.length).toBe(7);
    for (const row of matrix.surfaces) {
      expect(row.cells.length).toBe(MATRIX_THEMES.length);
    }
  });

  test("NSH Gallery and shadcn/ui only wear glass on the glass role", () => {
    expect(cell("glass", "nsh-gallery")).toBe("glass");
    expect(cell("glass", "shadcn")).toBe(NONE);
    for (const role of ["card", "chrome", "overlay", "modal", "hint"]) {
      expect(cell(role, "nsh-gallery")).toBe(NONE);
      expect(cell(role, "shadcn")).toBe(NONE);
    }
  });

  test("Apple wears glass on its chrome, floating roles and the glass role", () => {
    expect(cell("chrome", "apple")).toBe("regular");
    expect(cell("overlay", "apple")).toBe("regular");
    expect(cell("modal", "apple")).toBe("thick");
    expect(cell("hint", "apple")).toBe("regular");
    expect(cell("glass", "apple")).toBe("glass");
  });

  test("WinUI 3 wears thick chrome, thin glass and its floating roles", () => {
    expect(cell("chrome", "winui")).toBe("thick");
    expect(cell("overlay", "winui")).toBe("regular");
    expect(cell("modal", "winui")).toBe("thick");
    expect(cell("hint", "winui")).toBe("regular");
    expect(cell("glass", "winui")).toBe("clear");
  });

  test("Material has no glass: every surface is opaque", () => {
    for (const row of matrix.surfaces) {
      expect(row.cells[column("material")]).toBe(NONE);
    }
  });

  test("materialLabel names a material or none", () => {
    expect(materialLabel("thick")).toBe("thick");
    expect(materialLabel("glass-frosted")).toBe("glass-frosted");
    expect(materialLabel(undefined)).toBe(NONE);
    expect(materialLabel(null)).toBe(NONE);
  });

  test("the page renders the surface, material and layer tables", () => {
    const page = renderPage(matrix);
    expect(page).toContain("## 1 表面角色");
    expect(page).toContain("## 2 内置材质");
    expect(page).toContain("## 3 层级 × 平台");
    expect(Object.keys(materials)).toEqual([
      "clear",
      "regular",
      "thick",
      "glass",
      "glass-clear",
      "glass-tinted",
      "glass-frosted",
      "glass-bar",
    ]);
    // The table is padded to its widest cell, so compare with runs of spaces collapsed.
    expect(page.replace(/ {2,}/g, " ")).toContain("| `glass-bar` |");
    expect(page.replace(/ {2,}/g, " ")).toContain("| macOS backdrop material |");
    expect(page.replace(/ {2,}/g, " ")).toContain(
      "| `popover` | opaque | native | native | opaque | opaque | opaque | menu，behindWindow，state active |",
    );
  });
});
