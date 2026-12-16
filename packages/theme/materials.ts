/**
 * The built-in material presets: CSS recipes that draw where the system material is not used, and
 * the default fallback each blur tier names when a surface omits `fallback`.
 *
 * Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
 */

import type { BlurMaterial, MaterialPreset, MaterialRecipe, Mode } from "./schema";

/** The hairline glass edge, per appearance: light hairline on light, faint white on dark. */
export const GLASS_EDGE = {
  light: "#FFFFFF99",
  dark: "#FFFFFF2E",
} as const;

const both = (recipe: MaterialRecipe): MaterialPreset => ({ light: recipe, dark: recipe });

/** The nine named material presets. Colour literals live here, in the theme package. */
export const MATERIAL_PRESETS: Readonly<Record<string, MaterialPreset>> = {
  frosted: {
    light: {
      fill: "#FFFFFF59",
      blur: 24,
      saturate: 1.4,
      edge: "#FFFFFF8C",
    },
    dark: {
      fill: "#1C1C1E59",
      blur: 24,
      saturate: 1.4,
      edge: "#FFFFFF1F",
    },
  },
  liquid: {
    light: {
      fill: "#FFFFFF0F",
      blur: 4,
      saturate: 1.8,
      sheen: [
        { x: 0, y: 2, blur: 1, color: "#FFFFFFE6" },
        { x: 0, y: -2, blur: 1, color: "#FFFFFF59" },
        { x: 0, y: 0, blur: 28, color: "#FFFFFF59" },
      ],
    },
    dark: {
      fill: "#FFFFFF0A",
      blur: 4,
      saturate: 1.8,
      sheen: [
        { x: 0, y: 1, blur: 1, color: "#FFFFFF66" },
        { x: 0, y: -1, blur: 1, color: "#FFFFFF1F" },
        { x: 0, y: 0, blur: 24, color: "#FFFFFF1F" },
      ],
    },
  },
  satin: {
    light: {
      fill: "#FAF9F68C",
      blur: 48,
      edge: "#FFFFFF66",
    },
    dark: {
      fill: "#2C2C2E8C",
      blur: 48,
      edge: "#FFFFFF1F",
    },
  },
  smoked: both({
    fill: "#14141373",
    blur: 16,
    saturate: 1.2,
    edge: "#FFFFFF24",
    ink: "#FFFFFF",
  }),
  amber: both({
    fill: "#E5522B38",
    blur: 18,
    saturate: 1.6,
    edge: "#FFFFFF59",
    ink: "#FFFFFF",
  }),
  pearl: {
    light: {
      gradient: "linear-gradient(140deg, #FFFFFFA6, #ECE8F459 45%, #E8F2EE73)",
      blur: 28,
    },
    dark: {
      gradient: "linear-gradient(140deg, #3A3A3CA6, #2A283359 45%, #26302C73)",
      blur: 28,
    },
  },
  obsidian: both({
    gradient: "linear-gradient(165deg, #FFFFFF29, #0A0A0AB8 40%)",
    blur: 10,
    sheen: [{ x: 0, y: 1, blur: 0, color: "#FFFFFF59" }],
    ink: "#FFFFFF",
  }),
  aluminium: both({
    gradient:
      "repeating-linear-gradient(90deg, #FFFFFF14 0 1px, transparent 1px 3px), linear-gradient(180deg, #D9D9D6, #B7B6B2 55%, #CFCECA)",
    blur: 0,
    ink: "#1C1C1E",
  }),
  clear: {
    light: {
      fill: "#FFFFFF0A",
      blur: 2,
      edge: "#FFFFFFB3",
      sheen: [{ x: 0, y: 1, blur: 0, color: "#FFFFFF" }],
    },
    dark: {
      fill: "#0000000A",
      blur: 2,
      edge: "#FFFFFF40",
      sheen: [{ x: 0, y: 1, blur: 0, color: "#FFFFFF40" }],
    },
  },
};

/** The fallback preset each blur tier names when a surface does not state one. */
export const MATERIAL_FALLBACK: Readonly<Record<BlurMaterial, string>> = {
  ultraThin: "clear",
  thin: "clear",
  regular: "frosted",
  thick: "satin",
  chrome: "satin",
};

/** The recipe a preset draws in `mode`. */
export function recipeOf(preset: MaterialPreset, mode: Mode): MaterialRecipe {
  return "light" in preset ? preset[mode] : preset;
}

/** The preset a name resolves to for `spec`: a theme's own preset wins over a built-in. */
export function findPreset(
  name: string,
  themeMaterials?: Readonly<Record<string, MaterialPreset>>,
): MaterialPreset | undefined {
  return themeMaterials?.[name] ?? MATERIAL_PRESETS[name];
}

/** The fallback preset name a system material uses when it omits `fallback`. */
export function fallbackOf(blur: BlurMaterial): string {
  return MATERIAL_FALLBACK[blur];
}

/** Whether a recipe object carries a valid recipe shape (for patch merging and validation). */
export function isMaterialRecipe(value: unknown): value is MaterialRecipe {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  if (typeof record.blur !== "number") return false;
  return Object.keys(record).every((key) =>
    ["fill", "gradient", "blur", "saturate", "edge", "sheen", "ink"].includes(key),
  );
}

/** Whether a value is a two-appearance preset. */
export function isPairedPreset(
  value: unknown,
): value is { readonly light: MaterialRecipe; readonly dark: MaterialRecipe } {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  if (!Object.keys(record).every((key) => key === "light" || key === "dark")) return false;
  return isMaterialRecipe(record.light) && isMaterialRecipe(record.dark);
}

/** Whether a material spec is the user's preset choice rather than the system form. */
export function isPresetMaterial(value: unknown): value is { readonly preset: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { preset?: unknown }).preset === "string"
  );
}
