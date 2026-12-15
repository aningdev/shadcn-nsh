/**
 * The material matrix: which system material each theme's surface roles use, read from the compiled
 * theme specs. Pure data, no file system, so the docs site can render it too.
 *
 * `scripts/theme/materials.ts` writes it as `docs/theme-materials.md` (`bun run docs:materials`);
 * `check:theme` fails when that page is stale. The site's `ThemeMaterialMatrix` reads this module.
 */
import { ALL_THEMES } from "../../packages/theme/themes";

/** The columns, in the order the docs list the themes. */
export const MATRIX_THEMES = [
  { id: "nsh-gallery", label: "NSH Gallery" },
  { id: "shadcn", label: "shadcn/ui" },
  { id: "apple", label: "Apple" },
  { id: "material", label: "Material" },
  { id: "winui", label: "WinUI 3" },
] as const;

/** The nine surface roles, in the order `docs/theme.md` lists them. */
export const MATRIX_ROLES = [
  "card",
  "chrome",
  "inset",
  "raised",
  "overlay",
  "modal",
  "hint",
  "glass",
  "primary",
] as const;

/** Shown where a theme has no material for a row. */
export const NONE = "—";

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** One row: a surface role, with one cell per matrix theme. */
export interface MatrixRow {
  readonly name: string;
  readonly cells: readonly string[];
}

export interface MaterialMatrix {
  readonly themes: typeof MATRIX_THEMES;
  readonly surfaces: readonly MatrixRow[];
}

/** A material as a cell: its preset id, `custom` for a spec with no preset, `native` when it hands off. */
export function materialLabel(material: unknown): string {
  if (material === undefined || material === null) return NONE;
  if (typeof material === "string") return material;
  if (!isObject(material)) return NONE;
  const base = typeof material.preset === "string" ? material.preset : "custom";
  return material.native ? `${base} · native` : base;
}

/** Fold two appearance values into one cell: `a` if equal, `a / b` if not. */
export function foldModes(light: string, dark: string): string {
  return light === dark ? light : `${light} / ${dark}`;
}

/** A surface's layer for each appearance: its `light` / `dark` pair, or the one layer both use. */
function layersOf(surface: unknown): { light: Json; dark: Json } {
  if (!isObject(surface)) return { light: {}, dark: {} };
  if ("light" in surface || "dark" in surface) {
    return {
      light: isObject(surface.light) ? surface.light : {},
      dark: isObject(surface.dark) ? surface.dark : {},
    };
  }
  return { light: surface, dark: surface };
}

/** Build the matrix from the compiled theme specs in `ALL_THEMES`. */
export function materialMatrix(themes: typeof ALL_THEMES = ALL_THEMES): MaterialMatrix {
  const byId = new Map(themes.map((theme) => [theme.id, theme.spec]));
  const specs = MATRIX_THEMES.map(({ id }) => {
    const spec = byId.get(id);
    if (!spec) throw new Error(`materials: missing theme ${id}`);
    return spec as unknown as { surfaces: Json };
  });

  const surfaces = MATRIX_ROLES.map((role) => ({
    name: role,
    cells: specs.map(({ surfaces }) => {
      const layers = layersOf(surfaces[role]);
      return foldModes(materialLabel(layers.light.material), materialLabel(layers.dark.material));
    }),
  }));

  return { themes: MATRIX_THEMES, surfaces };
}
