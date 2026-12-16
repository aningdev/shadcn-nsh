import { MATERIAL_PRESETS, isPresetMaterial } from "../../packages/theme/materials";
import type { ThemeParadigm } from "../../packages/theme/paradigm";
import { parseColor, readableForeground, toOklchText } from "../../packages/theme/relative-color";
import type {
  AccentSource,
  AppTheme,
  CoreColorKey,
  GlassRole,
  PairedForegroundKey,
  ThemePatch,
  ThemeSpec,
} from "../../packages/theme/schema";
import { applySeeds } from "../../packages/theme/seeds";
import type { ThemeSeeds } from "../../packages/theme/seeds";
import appleTheme from "../../packages/theme/themes/apple";
import materialTheme from "../../packages/theme/themes/material";
import nshGalleryTheme from "../../packages/theme/themes/nsh-gallery";
import shadcnTheme from "../../packages/theme/themes/shadcn";
import winuiTheme from "../../packages/theme/themes/winui";
// The Theme Studio's configuration: the state the inspector edits and the two forms it takes —
// a sparse `ThemePatch` to apply live, and the TypeScript source of the theme it describes.
// Pure TypeScript on purpose (no `nsh` import): the nsh app and the website both import it.
import { PALETTES, type PaletteId } from "../website/demos/palettes";

export const STUDIO_VERSION = 1 as const;

/** The seven L1 paradigm axes and their options, in the order the panel shows them. */
export const PARADIGM_AXES = {
  elevation: ["flat", "hairline", "soft-shadow"],
  physics: ["plain", "droplet", "smooth", "settled"],
  shape: ["sharp", "rounded", "soft", "pill"],
  stroke: ["crisp", "hairline", "translucent"],
  motion: ["snappy", "fluid", "springy", "instant"],
  feedback: ["tint", "underline", "lift", "ring"],
  density: ["compact", "balanced", "airy"],
} as const satisfies Record<keyof ThemeParadigm, readonly string[]>;

export type ParadigmAxis = keyof typeof PARADIGM_AXES;
export const PARADIGM_AXIS_NAMES = Object.keys(PARADIGM_AXES) as ParadigmAxis[];

/** The common system font stacks the font fields offer (`system-ui` and `monospace` included). */
export const FONT_OPTIONS = {
  sans: [
    "system-ui",
    "Inter",
    "SF Pro Text",
    "Helvetica Neue",
    "Segoe UI",
    "Roboto",
    "Noto Sans",
    "PingFang SC",
    "Microsoft YaHei",
    "Arial",
  ],
  mono: [
    "monospace",
    "ui-monospace",
    "SF Mono",
    "SFMono-Regular",
    "Menlo",
    "Monaco",
    "Cascadia Mono",
    "Consolas",
    "Courier New",
  ],
} as const;

/** The core color roles the panel lists, in CSS order. */
export const CORE_COLOR_KEYS: readonly CoreColorKey[] = [
  "background",
  "card",
  "popover",
  "muted",
  "foreground",
  "muted-foreground",
  "primary",
  "primary-foreground",
  "primary-ink",
  "secondary",
  "accent",
  "border",
  "line",
  "input",
  "ring",
  "info",
  "success",
  "warning",
  "destructive",
];

const PAIRED_KEYS: readonly PairedForegroundKey[] = [
  "card-foreground",
  "popover-foreground",
  "secondary-foreground",
  "accent-foreground",
];

const COLOR_KEYS: readonly string[] = [...CORE_COLOR_KEYS, ...PAIRED_KEYS];

/** One appearance's color overrides: any subset of the core palette. */
export type StudioPalette = Partial<Record<string, string>>;

export interface StudioColors {
  light?: StudioPalette;
  dark?: StudioPalette;
}

export type RadiusCurve = "continuous" | "circular";

/** The roles that may carry a material (`GLASS_ROLES`). */
export const MATERIAL_ROLES: readonly GlassRole[] = ["chrome", "overlay", "modal", "hint", "glass"];

/** The preset choices for a role: the built-ins plus the base theme's own presets. */
export function materialPresetsOf(base: PaletteId): string[] {
  return [
    ...new Set([
      ...Object.keys(MATERIAL_PRESETS),
      ...Object.keys(BASE_THEMES[base].spec.materials ?? {}),
    ]),
  ];
}

/** Everything the Theme Studio edits. Unset fields inherit the base theme. */
export interface StudioConfig {
  v: typeof STUDIO_VERSION;
  base: PaletteId;
  /** Follow the platform's system accent; omitted inherits the base theme's choice. */
  accent?: AccentSource;
  /** When true, editing one appearance's color writes the same color to the other appearance. */
  linkModes?: boolean;
  paradigm?: ThemeParadigm;
  seeds?: ThemeSeeds;
  colors?: StudioColors;
  font?: { sans?: string; mono?: string };
  curve?: RadiusCurve;
  /** Role → preset name; omitted means the base theme's system material. */
  materials?: Partial<Record<GlassRole, string>>;
}

export const DEFAULT_BASE: PaletteId = "nsh-gallery";

const PALETTE_IDS = PALETTES.map((palette) => palette.id);

/** The base theme of `id`, resolved (used for live inheritance and sparse comparisons). */
export const BASE_THEMES: Record<PaletteId, AppTheme> = {
  "nsh-gallery": nshGalleryTheme,
  shadcn: shadcnTheme,
  apple: appleTheme,
  material: materialTheme,
  winui: winuiTheme,
};

export function baseSpecOf(id: PaletteId): ThemeSpec {
  return BASE_THEMES[id].spec;
}

/** The values a base theme gives the three seeds when the configuration sets none of them. */
export interface SeedDefaults {
  radius: number;
  controlHeight: number;
  duration: number;
}

export function baseSeedsOf(id: PaletteId): SeedDefaults {
  const spec = baseSpecOf(id);
  return {
    radius: spec.tokens.radius.control,
    controlHeight: spec.metrics.height.pointer.md,
    duration: spec.motion.base.duration,
  };
}

/** A fresh configuration for `base`: no overrides, so its source only extends the base. */
export function defaultConfig(base: PaletteId = DEFAULT_BASE): StudioConfig {
  return { v: STUDIO_VERSION, base, linkModes: true };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function canonicalColor(value: string): string | null {
  const text = value.trim();
  if (!text) return null;
  try {
    parseColor(text);
    return toOklchText(text);
  } catch {
    return null;
  }
}

function sameColor(a: string, b: string): boolean {
  const left = canonicalColor(a);
  const right = canonicalColor(b);
  return left !== null && right !== null && left === right;
}

/** A color token as an 8-digit `#rrggbbaa`, the color pickers' value form. */
export function pickerColor(color: string): string {
  const { r, g, b, a } = parseColor(color);
  const hex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}${hex((a ?? 1) * 255)}`;
}

/** The color overrides with `primary-foreground` filled when `primary` moved alone. */
export function resolvedColors(config: StudioConfig): StudioColors {
  const out: StudioColors = {};
  for (const mode of ["light", "dark"] as const) {
    const source = config.colors?.[mode];
    if (!source) continue;
    const next: StudioPalette = {};
    for (const key of Object.keys(source)) {
      const value = source[key];
      if (typeof value === "string") next[key] = value;
    }
    const primary = next.primary;
    if (primary && next["primary-foreground"] === undefined) {
      if (canonicalColor(primary) !== null)
        next["primary-foreground"] = readableForeground(primary);
    }
    if (Object.keys(next).length > 0) out[mode] = next;
  }
  return out;
}

function parseParadigm(value: unknown): ThemeParadigm | undefined {
  if (!isRecord(value)) return undefined;
  const out: Record<string, string> = {};
  for (const axis of PARADIGM_AXIS_NAMES) {
    const choice = value[axis];
    const options: readonly string[] = PARADIGM_AXES[axis];
    if (typeof choice === "string" && options.includes(choice)) out[axis] = choice;
  }
  return Object.keys(out).length > 0 ? (out as ThemeParadigm) : undefined;
}

function isSeedRadius(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 24;
}

function isSeedHeight(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value % 4 === 0 &&
    value >= 24 &&
    value <= 48
  );
}

function isSeedDuration(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 400;
}

function parseSeeds(value: unknown): ThemeSeeds | undefined {
  if (!isRecord(value)) return undefined;
  const out: {
    radius?: number;
    controlHeight?: number | { pointer?: number; touch?: number };
    duration?: number;
  } = {};
  if (isSeedRadius(value.radius)) out.radius = value.radius;
  if (isSeedDuration(value.duration) && value.duration > 0) out.duration = value.duration;
  if (isSeedHeight(value.controlHeight)) {
    out.controlHeight = value.controlHeight;
  } else if (isRecord(value.controlHeight)) {
    const height: { pointer?: number; touch?: number } = {};
    if (isSeedHeight(value.controlHeight.pointer)) height.pointer = value.controlHeight.pointer;
    if (isSeedHeight(value.controlHeight.touch)) height.touch = value.controlHeight.touch;
    if (
      height.pointer !== undefined &&
      height.touch !== undefined &&
      height.touch < height.pointer
    ) {
      // The touch target cannot be smaller than the pointer one: the seed would reject it.
      delete height.touch;
    }
    if (Object.keys(height).length > 0) out.controlHeight = height;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function parseColors(value: unknown): StudioColors | undefined {
  if (!isRecord(value)) return undefined;
  const out: StudioColors = {};
  for (const mode of ["light", "dark"] as const) {
    const palette = value[mode];
    if (!isRecord(palette)) continue;
    const next: StudioPalette = {};
    for (const key of COLOR_KEYS) {
      const raw = palette[key];
      if (typeof raw !== "string") continue;
      const canonical = canonicalColor(raw);
      if (canonical === null) continue;
      next[key] = canonical;
    }
    if (Object.keys(next).length > 0) out[mode] = next;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function parseMaterials(
  value: unknown,
  base: PaletteId,
): Partial<Record<GlassRole, string>> | undefined {
  if (!isRecord(value)) return undefined;
  const allowed = new Set(materialPresetsOf(base));
  const out: Partial<Record<GlassRole, string>> = {};
  for (const role of MATERIAL_ROLES) {
    const name = value[role];
    if (typeof name === "string" && allowed.has(name)) out[role] = name;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function parseFont(value: unknown): { sans?: string; mono?: string } | undefined {
  if (!isRecord(value)) return undefined;
  const out: { sans?: string; mono?: string } = {};
  if (
    typeof value.sans === "string" &&
    (FONT_OPTIONS.sans as readonly string[]).includes(value.sans)
  ) {
    out.sans = value.sans;
  }
  if (
    typeof value.mono === "string" &&
    (FONT_OPTIONS.mono as readonly string[]).includes(value.mono)
  ) {
    out.mono = value.mono;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/**
 * Reads a stored or imported configuration. Missing fields take their defaults and invalid fields
 * are dropped; a configuration from another version reads as the default one.
 */
export function parseConfig(input: unknown): StudioConfig {
  const fallback = defaultConfig();
  if (!isRecord(input)) return fallback;
  if (input.v !== undefined && input.v !== STUDIO_VERSION) return fallback;

  const base: PaletteId =
    typeof input.base === "string" && (PALETTE_IDS as string[]).includes(input.base)
      ? (input.base as PaletteId)
      : DEFAULT_BASE;

  const config: StudioConfig = {
    v: STUDIO_VERSION,
    base,
    linkModes: typeof input.linkModes === "boolean" ? input.linkModes : true,
  };

  if (input.accent === "theme" || input.accent === "system") config.accent = input.accent;
  const paradigm = parseParadigm(input.paradigm);
  if (paradigm) config.paradigm = paradigm;
  const seeds = parseSeeds(input.seeds);
  if (seeds) config.seeds = seeds;
  const colors = parseColors(input.colors);
  if (colors) config.colors = colors;
  const font = parseFont(input.font);
  if (font) config.font = font;
  if (input.curve === "continuous" || input.curve === "circular") config.curve = input.curve;
  const materials = parseMaterials(input.materials, base);
  if (materials) config.materials = materials;

  return config;
}

/** The sparse overrides of a configuration over its base theme's resolved spec. */
export interface SparseThemeFields {
  accent?: AccentSource;
  paradigm?: ThemeParadigm;
  seeds?: ThemeSeeds;
  tokens?: NonNullable<ThemePatch["tokens"]>;
  surfaces?: NonNullable<ThemePatch["surfaces"]>;
}

/**
 * A `controlHeight` seed that `applySeeds` accepts for `base`. A single number sets the pointer
 * tier, and some bases have a touch tier too close to stay above it; when it would be rejected,
 * the touch tier is raised to the nearest valid step so the patch never throws.
 */
function safeControlHeight(
  base: ThemeSpec,
  height: number | { pointer?: number; touch?: number },
): number | { pointer?: number; touch?: number } {
  try {
    applySeeds(base, { controlHeight: height });
    return height;
  } catch {
    // A single pointer value the touch tier cannot stay above: move the touch value up.
    if (typeof height !== "number") return height;
  }
  for (let touch = height; touch <= height + 64; touch += 4) {
    try {
      applySeeds(base, { controlHeight: { pointer: height, touch } });
      return { pointer: height, touch };
    } catch {
      // Try the next grid step.
    }
  }
  return height;
}

function sparseFields(config: StudioConfig, base: ThemeSpec): SparseThemeFields {
  const out: SparseThemeFields = {};

  const baseAccent = base.accent ?? "theme";
  if (config.accent !== undefined && config.accent !== baseAccent) out.accent = config.accent;

  if (config.paradigm && Object.keys(config.paradigm).length > 0) {
    out.paradigm = { ...config.paradigm };
  }

  const seeds: {
    radius?: number;
    controlHeight?: number | { pointer?: number; touch?: number };
    duration?: number;
  } = {};
  if (config.seeds?.radius !== undefined && config.seeds.radius !== base.tokens.radius.control) {
    seeds.radius = config.seeds.radius;
  }
  if (config.seeds?.duration !== undefined && config.seeds.duration > 0) {
    if (config.seeds.duration !== base.motion.base.duration) seeds.duration = config.seeds.duration;
  }
  const rawHeight = config.seeds?.controlHeight;
  const height = rawHeight === undefined ? undefined : safeControlHeight(base, rawHeight);
  if (typeof height === "number") {
    if (height !== base.metrics.height.pointer.md) seeds.controlHeight = height;
  } else if (height && typeof height === "object") {
    const next: { pointer?: number; touch?: number } = {};
    if (height.pointer !== undefined && height.pointer !== base.metrics.height.pointer.md) {
      next.pointer = height.pointer;
    }
    if (height.touch !== undefined && height.touch !== base.metrics.height.touch.md) {
      next.touch = height.touch;
    }
    if (Object.keys(next).length > 0) seeds.controlHeight = next;
  }
  if (Object.keys(seeds).length > 0) out.seeds = seeds;

  const tokens: {
    light?: StudioPalette;
    dark?: StudioPalette;
    font?: { sans?: string; mono?: string };
    radius?: { curve?: RadiusCurve };
  } = {};

  const colors = resolvedColors(config);
  for (const mode of ["light", "dark"] as const) {
    const palette = colors[mode];
    if (!palette) continue;
    const baseColors = base.tokens[mode] as unknown as Record<string, string | undefined>;
    const next: StudioPalette = {};
    for (const key of Object.keys(palette)) {
      const value = palette[key]!;
      const inherited = baseColors[key];
      if (inherited !== undefined && sameColor(value, inherited)) continue;
      next[key] = value;
    }
    if (Object.keys(next).length > 0) tokens[mode] = next;
  }

  if (config.font) {
    const font: { sans?: string; mono?: string } = {};
    if (config.font.sans !== undefined && config.font.sans !== base.tokens.font?.sans) {
      font.sans = config.font.sans;
    }
    if (config.font.mono !== undefined && config.font.mono !== base.tokens.font?.mono) {
      font.mono = config.font.mono;
    }
    if (Object.keys(font).length > 0) tokens.font = font;
  }

  if (config.curve !== undefined && config.curve !== base.tokens.radius.curve) {
    tokens.radius = { curve: config.curve };
  }

  if (Object.keys(tokens).length > 0)
    out.tokens = tokens as unknown as NonNullable<ThemePatch["tokens"]>;

  if (config.materials) {
    const surfaces: Record<string, { material: { preset: string } }> = {};
    for (const role of MATERIAL_ROLES) {
      const preset = config.materials[role];
      if (preset === undefined) continue;
      const baseMaterial = base.surfaces[role].material;
      if (
        baseMaterial !== null &&
        baseMaterial !== undefined &&
        isPresetMaterial(baseMaterial) &&
        baseMaterial.preset === preset
      ) {
        continue;
      }
      surfaces[role] = { material: { preset } };
    }
    if (Object.keys(surfaces).length > 0) {
      out.surfaces = surfaces as unknown as NonNullable<ThemePatch["surfaces"]>;
    }
  }

  return out;
}

/** The live patch for `base`: only the fields the configuration changed, resolved by `defineTheme`. */
export function toPatch(config: StudioConfig, base: ThemeSpec): ThemePatch {
  return {
    id: "custom",
    label: "Custom",
    extends: base,
    ...sparseFields(config, base),
  };
}

function camelBase(id: PaletteId): string {
  return `${id.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())}Theme`;
}

function keyText(key: string): string {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
}

function literal(value: unknown, indent: number): string {
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (value === null) return "null";
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    const pad = " ".repeat(indent + 2);
    const end = " ".repeat(indent);
    return `[\n${value.map((item) => `${pad}${literal(item, indent + 2)},`).join("\n")}\n${end}]`;
  }
  if (isRecord(value)) {
    const entries = Object.entries(value).filter(([, item]) => item !== undefined);
    if (entries.length === 0) return "{}";
    const pad = " ".repeat(indent + 2);
    const end = " ".repeat(indent);
    const lines = entries.map(
      ([key, item]) => `${pad}${keyText(key)}: ${literal(item, indent + 2)},`,
    );
    return `{\n${lines.join("\n")}\n${end}}`;
  }
  return "undefined";
}

/**
 * The theme's TypeScript source: `defineTheme` extending the base theme's spec, carrying only the
 * overrides that differ from it.
 */
export function toSource(config: StudioConfig): string {
  const base = baseSpecOf(config.base);
  const fields = sparseFields(config, base);
  const baseName = camelBase(config.base);
  const lines: string[] = [
    `import { defineTheme } from "shadcn-nsh/theme";`,
    `import ${baseName} from "shadcn-nsh/themes/${config.base}";`,
    ``,
    `export default defineTheme({`,
    `  id: "custom",`,
    `  label: "Custom",`,
    `  extends: ${baseName}.spec,`,
  ];
  for (const [key, value] of Object.entries(fields)) {
    lines.push(`  ${keyText(key)}: ${literal(value, 2)},`);
  }
  lines.push(`});`, ``);
  return lines.join("\n");
}
