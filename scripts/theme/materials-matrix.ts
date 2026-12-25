/**
 * The material matrix: which blur tier each theme's surface roles use, read from the compiled
 * theme specs. Pure data, no file system, so the docs site can render it too.
 *
 * `scripts/theme/materials.ts` writes it as `docs/theme-materials.md` (`bun run docs:materials`);
 * `check:theme` fails when that page is stale. The site's `ThemeMaterialMatrix` reads this module.
 */
import { DEFAULT_MATERIAL_INTENSITY } from "../../packages/theme/materials";
import { CORE_THEMES } from "../../packages/theme/themes";

/** The columns: the core themes, in the order the docs list them. */
export const MATRIX_THEMES = [
  { id: "nsh-gallery", label: "NSH Gallery" },
  { id: "shadcn", label: "shadcn/ui" },
  { id: "apple", label: "Apple" },
  { id: "material", label: "Material" },
  { id: "winui", label: "WinUI 3" },
] as const;

/** The seven structural surface roles, in the order `docs/theme.md` lists them. */
export const MATRIX_ROLES = [
  "card",
  "chrome",
  "inset",
  "overlay",
  "modal",
  "hint",
  "dock",
] as const;

/** Shown where a theme declares no material on a role (an opaque surface). */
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

/** A material name as a cell, or `—` for an opaque surface; omits the default intensity 0.5. */
export function materialLabel(material: unknown, intensity?: unknown): string {
  if (typeof material !== "string") return NONE;
  return typeof intensity === "number" && intensity !== DEFAULT_MATERIAL_INTENSITY
    ? `${material} @ ${intensity}`
    : material;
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
      light: { ...surface, ...(isObject(surface.light) ? surface.light : {}) },
      dark: { ...surface, ...(isObject(surface.dark) ? surface.dark : {}) },
    };
  }
  return { light: surface, dark: surface };
}

/** Build the matrix from the compiled theme specs in `CORE_THEMES`. */
export function materialMatrix(themes: typeof CORE_THEMES = CORE_THEMES): MaterialMatrix {
  const byId = new Map(themes.map((theme) => [theme.id, theme.spec]));
  const specs = MATRIX_THEMES.map(({ id }) => {
    const spec = byId.get(id);
    if (!spec) throw new Error(`materials: missing theme ${id}`);
    return spec as unknown as { surfaces: Json };
  });

  const surfaces = MATRIX_ROLES.map((role) => ({
    name: role,
    cells: specs.map(({ surfaces: themeSurfaces }) => {
      const layers = layersOf(themeSurfaces[role]);
      return foldModes(
        materialLabel(layers.light.material, layers.light.intensity),
        materialLabel(layers.dark.material, layers.dark.intensity),
      );
    }),
  }));

  return { themes: MATRIX_THEMES, surfaces };
}
