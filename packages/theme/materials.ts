/**
 * The material table: one definition per material, shared by every theme. A material carries the
 * system parameters for each platform. Themes and roles name a material; a theme may override a
 * few fields of one.
 */

import type { BackdropMaterial, MacOsBackdrop } from "nsh";

import type { AppTheme, ColorExpr, GlassEffectName, Mode } from "./schema";

/** The hairline glass edge, per appearance: light hairline on light, faint white on dark. */
export const GLASS_EDGE = {
  light: "#FFFFFF99",
  dark: "#FFFFFF2E",
} as const;

/** The minimum opacity for CSS material fills on reading layers (modal, popover, toast, tooltip). */
export const MATERIAL_READ_FLOOR = { light: 0.85, dark: 0.96 } as const;

/** The minimum opacity for CSS material fills on Linux, where no blur is drawn. */
export const MATERIAL_LINUX_FLOOR = { light: 0.92, dark: 0.96 } as const;

/**
 * The intensity every glass-class material (`clear`, `glass`, `mist`, `frosted`) is written for: the
 * table's own values. Toward 0 the glass is clearer, toward 1 thicker.
 */
export const DEFAULT_MATERIAL_INTENSITY = 0.5;

/** How far the ends of the intensity go. Blur is multiplied, since it is seen in ratios. */
const INTENSITY = {
  /** Blur's multiplier at 1; its reciprocal at 0. */
  blur: 2.7,
  /** What is left of the fill's opacity at 0. */
  clearOpacity: 0.4,
  /** What is left of the fill's transparency at 1. */
  thickTransparency: 0.25,
  /** The highlight's multiplier at 0 and at 1: clear glass is told by its light. */
  highlight: { clear: 1.4, thick: 0.6 },
} as const;

const mix = (from: number, to: number, at: number) => from + (to - from) * at;
const round = (value: number) => Math.round(value * 1000) / 1000;

/** An alpha at `intensity`: less of it toward 0, less of what shows through toward 1. */
function alphaAt(alpha: number, intensity: number): number {
  const at = intensity * 2 - 1;
  return round(
    at < 0
      ? alpha * mix(1, INTENSITY.clearOpacity, -at)
      : 1 - (1 - alpha) * mix(1, INTENSITY.thickTransparency, at),
  );
}

/** The multiplier a glass-class material's blur takes at `intensity`. */
export function materialBlurScale(intensity: number): number {
  return INTENSITY.blur ** (intensity * 2 - 1);
}

/** The CSS rung's highlight on glass-class materials, as white alphas per appearance. */
const CSS_HIGHLIGHT = {
  /** The 135° gradient's first and last stop. */
  start: { light: 0.1, dark: 0.08 },
  end: { light: 0.04, dark: 0.03 },
  /** The line along the top. */
  top: { light: 0.5, dark: 0.2 },
} as const;

/** The CSS rung's highlight alphas for `material` in `mode`: the gradient's two stops, the top line. */
export function materialHighlight(
  material: Pick<Material, "intensity">,
  mode: Mode,
): { readonly start: number; readonly end: number; readonly top: number } {
  const at = material.intensity * 2 - 1;
  const { clear, thick } = INTENSITY.highlight;
  const scale = at < 0 ? mix(1, clear, -at) : mix(1, thick, at);
  return {
    start: round(CSS_HIGHLIGHT.start[mode] * scale),
    end: round(CSS_HIGHLIGHT.end[mode] * scale),
    top: round(CSS_HIGHLIGHT.top[mode] * scale),
  };
}

/** `materialHighlight` as CSS: the 135° gradient, and the inner shadow along the top. */
export function materialHighlightCss(
  material: Pick<Material, "intensity">,
  mode: Mode,
): { readonly gradient: string; readonly top: string } {
  const { start, end, top } = materialHighlight(material, mode);
  const white = (alpha: number) => `rgba(255, 255, 255, ${alpha})`;
  return {
    gradient: `linear-gradient(135deg, ${white(start)} 0%, ${white(0)} 38%, ${white(0)} 68%, ${white(end)} 100%)`,
    top: `inset 0 1px 0 ${white(top)}`,
  };
}

/**
 * What a material is tinted with: a colour, or `{ fill: alpha }` for more of the layer's own fill.
 * An inverted layer (a dark tooltip in a light theme) keeps its ink readable only under its own fill.
 */
export type TintExpr = ColorExpr | { readonly fill: number };

/** Whether a tint is the layer's own fill rather than a colour of its own. */
export function isFillTint(tint: TintExpr): tint is { readonly fill: number } {
  return typeof tint === "object" && "fill" in tint;
}

/** A tint: one for both appearances or one per appearance. */
export type MaterialTint = TintExpr | { readonly light: TintExpr; readonly dark: TintExpr };

/** The fields a material definition and a theme override share. */
export interface MaterialFields {
  /** Platforms with Liquid Glass draw system glass; omitted draws no glass. */
  readonly glass?: GlassEffectName;
  /** The iOS `backdropMaterial`, drawn at full strength. */
  readonly ios?: BackdropMaterial;
  /** The macOS semantic material name; omitted uses the layer's name from `layers.ts`. */
  readonly macos?: NonNullable<MacOsBackdrop["material"]>;
  /** CSS rung blur radius in pixels. */
  readonly blur?: number;
  /** CSS rung backdrop saturation multiplier. */
  readonly saturate?: number;
  /** CSS rung fill opacity per appearance. */
  readonly opacity?: { readonly light: number; readonly dark: number };
  /** Native and CSS tint; omitted lets the system material tint itself and the CSS fill stay untinted. */
  readonly tint?: MaterialTint;
}

/** A material definition in the table. A root material states the platform and CSS fields. */
export type MaterialDefinition = MaterialFields &
  (
    | { readonly extends: string }
    | {
        readonly extends?: undefined;
        readonly ios: BackdropMaterial;
        readonly blur: number;
        readonly saturate: number;
        readonly opacity: { readonly light: number; readonly dark: number };
      }
  );

/** A theme's override of an existing material: top-level fields replace whole. */
export type MaterialOverride = MaterialFields;

/** A resolved material: the table entry with its `name` and theme overrides applied. */
export interface Material extends MaterialFields {
  readonly name: string;
  readonly ios: BackdropMaterial;
  readonly blur: number;
  readonly saturate: number;
  readonly opacity: { readonly light: number; readonly dark: number };
  /** The intensity its values are at; a material that is no glass stays at the default. */
  readonly intensity: number;
}

/** Merge a material patch onto a base material or override: top-level fields replace one by one. */
export function mergeMaterial<T extends MaterialFields>(base: T, patch: MaterialOverride): T {
  const out: Record<string, unknown> = { ...base } as Record<string, unknown>;
  for (const key of ["glass", "ios", "macos", "blur", "saturate", "opacity", "tint"] as const) {
    const value = patch[key];
    if (value !== undefined) out[key] = value;
  }
  return out as T;
}

/**
 * Define a material table. Keys stay literal in the returned type; `extends` names another entry of
 * the same table, and an unknown parent or a cycle throws.
 */
export function defineMaterials<const T extends Record<string, MaterialDefinition>>(
  defs: T,
): { readonly [K in keyof T]: Material } {
  const resolved = new Map<string, Material>();
  const resolving = new Set<string>();

  const resolve = (name: string): Material => {
    const done = resolved.get(name);
    if (done !== undefined) return done;
    const def = defs[name];
    if (def === undefined) throw new Error(`unknown material parent "${name}"`);
    if (resolving.has(name)) throw new Error(`material "${name}" extends in a cycle`);
    resolving.add(name);

    let base: Material;
    if (def.extends !== undefined) {
      base = resolve(def.extends);
    } else {
      if (def.ios === undefined) {
        throw new Error(`material "${name}" needs ios`);
      }
      if (typeof def.blur !== "number") {
        throw new Error(`material "${name}" needs blur`);
      }
      if (typeof def.saturate !== "number") {
        throw new Error(`material "${name}" needs saturate`);
      }
      if (def.opacity === undefined) {
        throw new Error(`material "${name}" needs opacity`);
      }
      base = {
        name,
        ios: def.ios,
        blur: def.blur,
        saturate: def.saturate,
        opacity: def.opacity,
        intensity: DEFAULT_MATERIAL_INTENSITY,
      };
    }
    const merged = mergeMaterial(base, def);
    const out: Material = { ...merged, name };
    resolved.set(name, out);
    resolving.delete(name);
    return out;
  };

  const out: Record<string, Material> = {};
  for (const name of Object.keys(defs)) out[name] = resolve(name);
  return out as { readonly [K in keyof T]: Material };
}

/** The built-in material table. Add an app's own material here. */
export const materials = defineMaterials({
  clear: {
    glass: "clear",
    ios: "ultraThin",
    blur: 4,
    saturate: 1.25,
    opacity: { light: 0.5, dark: 0.75 },
  },
  glass: {
    glass: "regular",
    ios: "regular",
    blur: 12,
    saturate: 1.33,
    opacity: { light: 0.62, dark: 0.75 },
  },
  mist: {
    glass: "regular",
    ios: "chrome",
    tint: {
      light: { fill: 0.452 },
      dark: { fill: 0.484 },
    },
    blur: 18,
    saturate: 1.31,
    opacity: { light: 0.66, dark: 0.75 },
  },
  frosted: {
    glass: "regular",
    ios: "thick",
    tint: {
      light: { fill: 0.493 },
      dark: { fill: 0.527 },
    },
    blur: 22,
    saturate: 1.35,
    opacity: { light: 0.74, dark: 0.8 },
  },
  acrylic: {
    ios: "regular",
    blur: 24,
    saturate: 1.36,
    opacity: { light: 0.7, dark: 0.78 },
  },
  smoked: {
    ios: "thick",
    macos: "hudWindow",
    tint: {
      light: { color: "foreground", alpha: 0.14 },
      dark: { color: "background", alpha: 0.3 },
    },
    blur: 20,
    saturate: 1.24,
    opacity: { light: 0.63, dark: 0.72 },
  },
  mica: {
    ios: "thick",
    blur: 36,
    saturate: 1.2,
    opacity: { light: 0.88, dark: 0.92 },
  },
});

/** Every material name in the table. */
export type MaterialName = keyof typeof materials;

/** Whether the table defines `name`. */
export function hasMaterial(name: string): boolean {
  return Object.hasOwn(materials, name);
}

/**
 * `material` at `intensity` (0..1): blur, fill opacity, the tint of its own fill and the highlight
 * move together. Only glass-class materials follow it; the others are returned as they are.
 */
function materialAt(material: Material, intensity: number): Material {
  if (material.glass === undefined || intensity === material.intensity) return material;
  const { light, dark } = material.opacity;
  const tintAt = (mode: Mode): TintExpr | undefined => {
    const tint = tintOf(material, mode);
    return tint !== undefined && isFillTint(tint) ? { fill: alphaAt(tint.fill, intensity) } : tint;
  };
  const tint = { light: tintAt("light"), dark: tintAt("dark") };
  return {
    ...material,
    blur: round(material.blur * materialBlurScale(intensity)),
    opacity: { light: alphaAt(light, intensity), dark: alphaAt(dark, intensity) },
    ...(tint.light !== undefined && tint.dark !== undefined
      ? { tint: { light: tint.light, dark: tint.dark } }
      : {}),
    intensity,
  };
}

/** The intensity `theme` draws its glass at until the app chooses one. */
export function themeMaterialIntensity(theme: Pick<AppTheme, "spec">): number {
  return theme.spec.materialIntensity ?? DEFAULT_MATERIAL_INTENSITY;
}

/**
 * The material `name` for `theme`: the entry in `table` plus that theme's override, at `intensity`
 * (the theme's own when omitted).
 */
export function materialOf(
  theme: Pick<AppTheme, "spec">,
  name: string,
  intensity: number = themeMaterialIntensity(theme),
  table: Readonly<Record<string, Material>> = materials,
): Material {
  const base = Object.hasOwn(table, name) ? table[name] : undefined;
  if (base === undefined) throw new Error(`unknown material "${name}"`);
  const override = (theme.spec.materials as Record<string, MaterialOverride> | undefined)?.[name];
  return materialAt(override === undefined ? base : mergeMaterial(base, override), intensity);
}

/** The effective CSS fill opacity of a material: reading layers and Linux raise it to their floor. */
export function effectiveMaterialOpacity(
  material: Pick<Material, "opacity">,
  mode: Mode,
  options: { readonly reading?: boolean; readonly linux?: boolean } = {},
): number {
  let opacity = material.opacity[mode];
  if (options.reading) opacity = Math.max(opacity, MATERIAL_READ_FLOOR[mode]);
  if (options.linux) opacity = Math.max(opacity, MATERIAL_LINUX_FLOOR[mode]);
  return opacity;
}

/** The native and CSS tint of a material in `mode`, or `undefined` when it states none. */
export function tintOf(material: Pick<MaterialFields, "tint">, mode: Mode): TintExpr | undefined {
  const tint = material.tint;
  if (tint === undefined) return undefined;
  return typeof tint === "object" && tint !== null && "light" in tint ? tint[mode] : tint;
}
