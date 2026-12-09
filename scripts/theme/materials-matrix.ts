/**
 * The material matrix: which material each theme's surface roles and control lenses use, read from
 * the compiled theme specs. Pure data, no file system, so the docs site can render it too.
 *
 * `scripts/theme/materials.ts` writes it as `docs/theme-materials.md` (`bun run docs:materials`);
 * `check:theme` fails when that page is stale. The site's `ThemeMaterialMatrix` reads this module.
 */
import { ALL_THEMES } from "../../packages/theme/themes";

/** The columns, in the order the docs list the themes. `solid-glass` is the glass example theme. */
export const MATRIX_THEMES = [
  { id: "nsh-gallery", label: "NSH Gallery" },
  { id: "shadcn", label: "shadcn/ui" },
  { id: "solid-glass", label: "Solid Glass" },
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

/** Shown where a theme has no material, or no control lens, for a row. */
export const NONE = "—";

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** One row: a surface role (or the `tabs.indicator` surface) or a control slot, with one cell per matrix theme. */
export interface MatrixRow {
  /** The role (`raised`) or the slot path (`button.secondary.face`). */
  readonly name: string;
  /** The cells, in `MATRIX_THEMES` order. */
  readonly cells: readonly string[];
}

export interface MaterialMatrix {
  readonly themes: typeof MATRIX_THEMES;
  readonly surfaces: readonly MatrixRow[];
  readonly lenses: readonly MatrixRow[];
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

/** A control face that borrows a surface: `{ surface: "glass" }` and nothing else. */
function surfaceRef(value: unknown): string | undefined {
  if (!isObject(value)) return undefined;
  const keys = Object.keys(value);
  return keys.length === 1 && typeof value.surface === "string" ? value.surface : undefined;
}

/** Every borrowed face in `controls`, keyed by slot path, with the role for each appearance. */
function lensesOf(controls: unknown): Map<string, { light?: string; dark?: string }> {
  const found = new Map<string, { light?: string; dark?: string }>();
  const walk = (node: unknown, path: string[]) => {
    const ref = surfaceRef(node);
    if (ref !== undefined) {
      const last = path[path.length - 1];
      const mode = last === "light" || last === "dark" ? last : undefined;
      const slot = (mode ? path.slice(0, -1) : path).join(".");
      const entry = found.get(slot) ?? {};
      if (mode) entry[mode] = ref;
      else {
        entry.light = ref;
        entry.dark = ref;
      }
      found.set(slot, entry);
      return;
    }
    if (isObject(node))
      for (const [key, child] of Object.entries(node)) walk(child, [...path, key]);
  };
  walk(controls, []);
  return found;
}

/** Build the matrix from the compiled theme specs in `ALL_THEMES`. */
export function materialMatrix(themes: typeof ALL_THEMES = ALL_THEMES): MaterialMatrix {
  const byId = new Map(themes.map((theme) => [theme.id, theme.spec]));
  const specs = MATRIX_THEMES.map(({ id }) => {
    const spec = byId.get(id);
    if (!spec) throw new Error(`materials: missing theme ${id}`);
    return spec as unknown as { surfaces: Json; controls: unknown };
  });

  const row = (name: string, read: (spec: { surfaces: Json; controls: unknown }) => unknown) => ({
    name,
    cells: specs.map((spec) => {
      const layers = layersOf(read(spec));
      return foldModes(materialLabel(layers.light.material), materialLabel(layers.dark.material));
    }),
  });
  // The nine roles, then the selected tab's indicator: a surface the `tabs` slot keeps.
  const surfaces = [
    ...MATRIX_ROLES.map((role) => row(role, ({ surfaces }) => surfaces[role])),
    row(
      "tabs.indicator",
      ({ controls }) => (controls as { tabs: { indicator: unknown } }).tabs.indicator,
    ),
  ];

  const slots = new Set<string>();
  const perTheme = specs.map(({ controls }) => lensesOf(controls));
  for (const lenses of perTheme) for (const slot of lenses.keys()) slots.add(slot);

  const lenses = [...slots].map((slot) => ({
    name: slot,
    cells: specs.map(({ surfaces }, column) => {
      const entry = perTheme[column]!.get(slot) ?? {};
      const cell = (mode: "light" | "dark") => {
        const role = entry[mode];
        if (role === undefined) return NONE;
        const layer = layersOf(surfaces[role])[mode];
        return `\`${role}\` → ${materialLabel(layer.material)}`;
      };
      return foldModes(cell("light"), cell("dark"));
    }),
  }));

  return { themes: MATRIX_THEMES, surfaces, lenses };
}
