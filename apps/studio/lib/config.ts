import { type MaterialName, materials } from "../../../packages/theme/materials";
import { expandParadigm, type ThemeParadigm } from "../../../packages/theme/paradigm";
import {
  contrastRatio,
  parseColor,
  readableForeground,
  toOklchText,
} from "../../../packages/theme/relative-color";
import type {
  AccentSource,
  AppTheme,
  CoreColorKey,
  MaterialRole,
  PairedForegroundKey,
  ThemePatch,
  ThemeSpec,
} from "../../../packages/theme/schema";
import { defineTheme } from "../../../packages/theme/schema";
import { applySeeds } from "../../../packages/theme/seeds";
import type { ThemeSeeds } from "../../../packages/theme/seeds";
import { ALL_THEMES } from "../../../packages/theme/themes";
// The Theme Studio's configuration: the state the inspector edits and the two forms it takes —
// a sparse `ThemePatch` to apply live, and the TypeScript source of the theme it describes.
// Pure TypeScript on purpose (no `nsh` import): the nsh app and the website both import it.
import { type PaletteId, PALETTES } from "../../showcase/lib/palettes";

export type { MaterialRole };

export const STUDIO_VERSION = 1 as const;

/** The eight L1 paradigm axes and their options, in the order the panel shows them. */
export const PARADIGM_AXES = {
  corner: ["none", "sm", "md", "lg", "full"],
  size: ["sm", "md", "lg"],
  border: ["thin", "regular"],
  borderContrast: ["low", "high"],
  shadow: ["none", "sm", "md", "lg"],
  interaction: ["tint", "underline", "lift", "ring"],
  speed: ["off", "fast", "normal", "slow"],
  bounce: ["none", "low", "high"],
} as const satisfies Record<keyof ThemeParadigm, readonly string[]>;

export type ParadigmAxis = keyof typeof PARADIGM_AXES;
export const PARADIGM_AXIS_NAMES = Object.keys(PARADIGM_AXES) as ParadigmAxis[];

/** The short labels the segmented controls show for a level. */
export const PARADIGM_OPTION_LABELS: Record<string, string> = {
  sm: "S",
  md: "M",
  lg: "L",
};

/** What each L1 axis controls, one sentence, and which components read it. */
export const PARADIGM_AXIS_HINTS: Record<ParadigmAxis, string> = {
  corner:
    "Corner family for controls and containers, affecting buttons, inputs, cards, popups and dialogs.",
  size: "Pointer and touch spacing on the 4px grid, affecting control heights, icons, padding and rows.",
  border: "Edge weight, affecting fields, choices, cards, popovers and dialogs.",
  borderContrast:
    "Edge visibility from quiet translucent veils to solid borders, affecting fields, choices and surfaces.",
  shadow: "Shadow depth, affecting cards, raised surfaces, popovers, dialogs and tab indicators.",
  interaction:
    "How controls answer hover, press and focus, affecting buttons, fields, toggles and focus rings.",
  speed: "Timing scale, easing and theme-switch transition across every control, menu and dialog.",
  bounce:
    "Spring damping, press deformation and popup entry, affecting buttons, switches, sliders, popovers and dialogs.",
};

/** What each option does, grounded in paradigm.ts and docs/theme.md. */
export const PARADIGM_OPTION_HINTS: Record<ParadigmAxis, Record<string, string>> = {
  corner: {
    none: "Square 0px controls and containers.",
    sm: "Sharper 4/4/6 radii with 2px control corners.",
    md: "Standard 8/12/14 radii with control-relative corners.",
    lg: "Softer 12/16/20 radii with rounder choice corners.",
    full: "Capsules interactive controls while container and modal radii stay with the base.",
  },
  size: {
    sm: "Tight spacing with smaller control heights, icons and padding.",
    md: "Default 24/28/32pt pointer heights with 12pt spacing.",
    lg: "Roomy spacing with taller controls, larger icons and 16pt padding.",
  },
  border: {
    thin: "Half-pixel hairlines and thinner choice edges.",
    regular: "Full 1px hairlines and choice edges.",
  },
  borderContrast: {
    low: "Edges softened to translucent veils on surfaces and fields.",
    high: "Solid edges in the theme's border color.",
  },
  shadow: {
    none: "Flat surfaces with no shadows.",
    sm: "Barely lifted soft shadows: cards and raised small, overlays medium, modals large.",
    md: "The soft-shadow elevation scale, with raised surfaces casting a shadow too.",
    lg: "A stronger elevation scale one step deeper than md.",
  },
  interaction: {
    tint: "Hover and press wash the surface with a tint.",
    underline: "Focus draws a 2px line on field bottoms.",
    lift: "Pressed controls scale to 0.94 and lift 1px while hover adds a soft wash.",
    ring: "Focus draws a 2px ring offset 2px around the control.",
  },
  speed: {
    off: "Very fast 40-220ms timings with the theme switch off.",
    fast: "Quick 80-400ms timings with a short fade theme switch.",
    normal: "Flowing 120-500ms timings with a dissolve theme switch.",
    slow: "Deliberate 160-720ms timings with a 460ms radial-wipe theme switch.",
  },
  bounce: {
    none: "The plain base: no springs and no press deformation.",
    low: "Nearly critical damping with a soft 0.97 press scale.",
    high: "A slight overshoot, press stretch and blurred popup entry.",
  },
};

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

/** The roles that may carry a material (`MATERIAL_ROLES`). */
export const MATERIAL_ROLES: readonly MaterialRole[] = [
  "chrome",
  "overlay",
  "modal",
  "hint",
  "dock",
];

/** The material names a role may choose, derived from the material table. */
export const MATERIAL_OPTIONS: readonly MaterialName[] = Object.keys(materials) as MaterialName[];

/** One role's material override; `null` means the role draws no material (opaque). */
export type StudioMaterial = MaterialName | null;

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
  materials?: Partial<Record<MaterialRole, StudioMaterial>>;
  /** A role's own material intensity, 0 to 1; unset inherits the base theme's. */
  intensities?: Partial<Record<MaterialRole, number>>;
}

export const DEFAULT_BASE: PaletteId = "nsh-gallery";

const PALETTE_IDS = PALETTES.map((palette) => palette.id);

/** The base theme of `id`, resolved (used for live inheritance and sparse comparisons). */
export const BASE_THEMES = Object.fromEntries(
  ALL_THEMES.map((theme) => [theme.id, theme]),
) as Record<PaletteId, AppTheme>;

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

/**
 * The base theme's closest paradigm option per axis. A resolved `ThemeSpec` does not store the L1
 * axes, so each value is inferred from the L2 fields the axis expands into in paradigm.ts.
 */
export function baseParadigmOf(id: PaletteId): Record<ParadigmAxis, string> {
  const spec = baseSpecOf(id);
  return {
    corner: baseCorner(spec),
    size: baseSize(spec),
    border: spec.metrics.stroke.hairline < 1 ? "thin" : "regular",
    borderContrast: baseBorderContrast(spec),
    shadow: baseShadow(spec),
    interaction: baseInteraction(spec),
    speed: baseSpeed(spec),
    bounce: baseBounce(spec),
  };
}

function baseShadow(spec: ThemeSpec): string {
  const light = spec.elevation.light;
  if (!light.sm && !light.md && !light.lg && !light.xl) return "none";
  const card = spec.surfaces.card.shadow;
  const parts = Array.isArray(card) ? card : card ? [card] : [];
  if (parts.includes("lg") || parts.includes("xl")) return "lg";
  if (parts.includes("md")) return "md";
  return "sm";
}

function baseBorderContrast(spec: ThemeSpec): string {
  const translucent = (value: unknown): boolean =>
    isRecord(value) && typeof value.alpha === "number" && value.alpha < 1;
  const surfaces = spec.surfaces as unknown as Record<string, { border?: unknown }>;
  const controls = spec.controls as unknown as {
    choice?: { edge?: { color?: unknown } };
    field?: { edge?: { color?: unknown; bottom?: unknown } };
  };
  if (["card", "raised", "overlay", "modal"].some((role) => translucent(surfaces[role]?.border))) {
    return "low";
  }
  if (
    translucent(controls.choice?.edge?.color) ||
    translucent(controls.field?.edge?.color) ||
    translucent(controls.field?.edge?.bottom)
  ) {
    return "low";
  }
  return "high";
}

function baseBounce(spec: ThemeSpec): string {
  const spring = spec.motion.spring;
  if (!spring) return "none";
  const mass = spring.mass ?? 1;
  const zeta = spring.damping / (2 * Math.sqrt(spring.stiffness * mass));
  if (zeta < 0.86) return "high";
  if (zeta < 0.97) return "low";
  return "none";
}

function baseCorner(spec: ThemeSpec): string {
  const control = spec.tokens.radius.control;
  if (control <= 0) return "none";
  if (control <= 4) return "sm";
  if (control < 12) return "md";
  return "lg";
}

function baseSpeed(spec: ThemeSpec): string {
  const actual = [
    spec.motion.instant.duration,
    spec.motion.fast.duration,
    spec.motion.base.duration,
    spec.motion.slow.duration,
    spec.motion.slower.duration,
  ];
  let best = "normal";
  let bestScore = Number.POSITIVE_INFINITY;
  for (const option of PARADIGM_AXES.speed) {
    const patch = expandParadigm({ speed: option as ThemeParadigm["speed"] });
    const m = patch.motion;
    if (!m) continue;
    const durations = [
      m.instant?.duration,
      m.fast?.duration,
      m.base?.duration,
      m.slow?.duration,
      m.slower?.duration,
    ].map((value) => value ?? 0);
    const score = durations.reduce(
      (sum, value, index) => sum + Math.abs(value - actual[index]!),
      0,
    );
    if (score < bestScore) {
      bestScore = score;
      best = option;
    }
  }
  return best;
}

function baseInteraction(spec: ThemeSpec): string {
  const field = spec.controls.field as unknown as { focus?: { line?: boolean } };
  if (field.focus?.line === true) return "underline";
  const focus = spec.feedback.focus as unknown as { style?: string; offset?: number };
  if (focus.style === "outline" && (focus.offset ?? 0) >= 2) return "ring";
  if ((spec.feedback.press.translateY ?? 0) < 0) return "lift";
  return "tint";
}

function baseSize(spec: ThemeSpec): string {
  const md = spec.metrics.height.pointer.md;
  if (md <= 24) return "sm";
  if (md >= 36) return "lg";
  return "md";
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
/** A role's colour in `mode`, resolved from the current theme (relative palette entries included). */
export function resolvedColor(config: StudioConfig, mode: "light" | "dark", key: string): string {
  const base = baseSpecOf(config.base);
  const vars = defineTheme(toPatch(config, base)).theme.cssVars[mode] as unknown as Record<
    string,
    string
  >;
  return (
    tokenColor(vars, key) ??
    base.tokens[mode]?.[key as keyof typeof base.tokens.light] ??
    base.tokens[mode]?.foreground ??
    ""
  );
}

/** A color as the picker's hex: `#rrggbb`, with the alpha pair only when it is not opaque. */
export function pickerColor(color: string): string {
  const { r, g, b, a } = parseColor(color);
  const hex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  const alpha = hex((a ?? 1) * 255);
  return `#${hex(r)}${hex(g)}${hex(b)}${alpha === "ff" ? "" : alpha}`;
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

function parseMaterials(value: unknown): Partial<Record<MaterialRole, StudioMaterial>> | undefined {
  if (!isRecord(value)) return undefined;
  const out: Partial<Record<MaterialRole, StudioMaterial>> = {};
  for (const role of MATERIAL_ROLES) {
    if (!(role in value)) continue;
    const raw = value[role];
    if (raw === null) {
      out[role] = null;
      continue;
    }
    if (typeof raw !== "string" || !(MATERIAL_OPTIONS as readonly string[]).includes(raw)) {
      continue;
    }
    out[role] = raw as MaterialName;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function parseIntensities(value: unknown): Partial<Record<MaterialRole, number>> | undefined {
  if (!isRecord(value)) return undefined;
  const out: Partial<Record<MaterialRole, number>> = {};
  for (const role of MATERIAL_ROLES) {
    if (!(role in value)) continue;
    const raw = value[role];
    if (typeof raw === "number" && Number.isFinite(raw) && raw >= 0 && raw <= 1) {
      out[role] = raw;
    }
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
  const parsedMaterials = parseMaterials(input.materials);
  if (parsedMaterials) config.materials = parsedMaterials;
  const intensities = parseIntensities(input.intensities);
  if (intensities) config.intensities = intensities;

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

/** The base theme's material for `role`, `null` when the role declares none. */
export function baseMaterialOf(base: PaletteId, role: MaterialRole): MaterialName | null {
  return baseSpecOf(base).surfaces[role].material ?? null;
}

/** The material a role draws after the configuration's override, or `null` when it draws none. */
export function effectiveMaterialOf(config: StudioConfig, role: MaterialRole): MaterialName | null {
  const override = config.materials?.[role];
  if (override === undefined) return baseMaterialOf(config.base, role);
  return override;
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

  if (Object.keys(tokens).length > 0)
    out.tokens = tokens as unknown as NonNullable<ThemePatch["tokens"]>;

  const surfaces: Record<string, { material?: MaterialName | null; intensity?: number }> = {};
  for (const role of MATERIAL_ROLES) {
    const patch: { material?: MaterialName | null; intensity?: number } = {};
    const override = config.materials?.[role];
    if (override !== undefined) {
      const inherited = base.surfaces[role].material ?? null;
      if (override !== inherited) patch.material = override;
    }
    const intensity = config.intensities?.[role];
    if (intensity !== undefined && intensity !== (base.surfaces[role].intensity ?? 0.5)) {
      patch.intensity = intensity;
    }
    if (Object.keys(patch).length > 0) surfaces[role] = patch;
  }
  if (Object.keys(surfaces).length > 0) {
    out.surfaces = surfaces as unknown as NonNullable<ThemePatch["surfaces"]>;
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
  return `${id.replaceAll(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())}Theme`;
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

/** The configuration panel's sections, for section-scoped reset and changed markers. */
export type ConfigSection =
  "theme" | "seeds" | "colors" | "shape" | "surfaces" | "motion" | "paradigm" | "fonts";

const SHAPE_AXES: readonly ParadigmAxis[] = [
  "corner",
  "size",
  "border",
  "borderContrast",
  "shadow",
];
const MOTION_AXES: readonly ParadigmAxis[] = ["speed", "bounce", "interaction"];

/** Where the primary color comes from: the base theme, the platform accent, or an override. */
export type PrimarySource = "builtin" | "system" | "custom";

export function primarySource(config: StudioConfig): PrimarySource {
  const colors = config.colors;
  if (colors?.light?.primary !== undefined || colors?.dark?.primary !== undefined) return "custom";
  if ((config.accent ?? baseAccentOf(config.base)) === "system") return "system";
  return "builtin";
}

/** A pair of color roles whose contrast falls below WCAG AA after this configuration. */
export interface ContrastIssue {
  mode: "light" | "dark";
  /** The foreground role name. */
  text: string;
  /** The background role name. */
  fill: string;
  ratio: number;
}

const CONTRAST_PAIRS: readonly { text: string; fill: string }[] = [
  { text: "foreground", fill: "background" },
  { text: "card-foreground", fill: "card" },
  { text: "popover-foreground", fill: "popover" },
  { text: "primary-foreground", fill: "primary" },
  { text: "secondary-foreground", fill: "secondary" },
  { text: "muted-foreground", fill: "background" },
  { text: "muted-foreground", fill: "card" },
];

function tokenColor(vars: Record<string, string>, key: string): string | undefined {
  let value = vars[key];
  for (let depth = 0; value !== undefined && depth < 4; depth++) {
    const match = /^var\(--([a-z0-9-]+)\)$/i.exec(value.trim());
    if (!match) return value;
    value = vars[match[1]!];
  }
  return undefined;
}

function safeRatio(text: string | undefined, fill: string | undefined): number | null {
  if (text === undefined || fill === undefined) return null;
  try {
    return contrastRatio(text, fill);
  } catch {
    return null;
  }
}

/**
 * Foreground/background pairs that fall under 4.5:1 and are worse than the base theme's resolved
 * values. A pair the base theme itself ships under 4.5:1 is accepted and not reported.
 */
export function contrastIssues(config: StudioConfig): ContrastIssue[] {
  const base = baseSpecOf(config.base);
  const current = defineTheme(toPatch(config, base)).theme.cssVars;
  const inherited = BASE_THEMES[config.base].theme.cssVars;
  const issues: ContrastIssue[] = [];
  for (const mode of ["light", "dark"] as const) {
    const now = current[mode] as unknown as Record<string, string>;
    const was = inherited[mode] as unknown as Record<string, string>;
    for (const pair of CONTRAST_PAIRS) {
      const ratio = safeRatio(tokenColor(now, pair.text), tokenColor(now, pair.fill));
      if (ratio === null || ratio >= 4.5) continue;
      const baseRatio = safeRatio(tokenColor(was, pair.text), tokenColor(was, pair.fill));
      if (baseRatio !== null && ratio >= baseRatio - 1e-6) continue;
      issues.push({ mode, text: pair.text, fill: pair.fill, ratio });
    }
  }
  return issues;
}

/** The base theme's accent source (`"theme"` unless the base follows the system accent). */
export function baseAccentOf(base: PaletteId): AccentSource {
  return baseSpecOf(base).accent ?? "theme";
}

export function accentChanged(config: StudioConfig): boolean {
  return config.accent !== undefined && config.accent !== baseAccentOf(config.base);
}

function baseColorOf(
  config: StudioConfig,
  mode: "light" | "dark",
  key: string,
): string | undefined {
  const palette = baseSpecOf(config.base).tokens[mode] as unknown as Record<
    string,
    string | undefined
  >;
  return palette[key];
}

/** Whether a color role's configuration differs from its base theme value. */
export function colorChanged(config: StudioConfig, key: string): boolean {
  const resolved = resolvedColors(config);
  for (const mode of ["light", "dark"] as const) {
    const value = resolved[mode]?.[key];
    if (value === undefined) continue;
    const inherited = baseColorOf(config, mode, key);
    if (inherited === undefined || !sameColor(value, inherited)) return true;
  }
  return false;
}

export function radiusChanged(config: StudioConfig): boolean {
  const radius = config.seeds?.radius;
  return radius !== undefined && radius !== baseSeedsOf(config.base).radius;
}

export function controlHeightChanged(config: StudioConfig): boolean {
  const raw = config.seeds?.controlHeight;
  if (raw === undefined) return false;
  const base = baseSeedsOf(config.base);
  if (typeof raw === "number") return raw !== base.controlHeight;
  const baseTouch = baseSpecOf(config.base).metrics.height.touch.md;
  return (
    (raw.pointer !== undefined && raw.pointer !== base.controlHeight) ||
    (raw.touch !== undefined && raw.touch !== baseTouch)
  );
}

export function durationChanged(config: StudioConfig): boolean {
  const duration = config.seeds?.duration;
  return duration !== undefined && duration > 0 && duration !== baseSeedsOf(config.base).duration;
}

export function fontChanged(config: StudioConfig, kind: "sans" | "mono"): boolean {
  const value = config.font?.[kind];
  return value !== undefined && value !== baseSpecOf(config.base).tokens.font?.[kind];
}

export function paradigmChanged(config: StudioConfig, axis: ParadigmAxis): boolean {
  return config.paradigm?.[axis] !== undefined;
}

/** Whether a role's configured material differs from its base theme's material. */
export function materialChanged(config: StudioConfig, role: MaterialRole): boolean {
  const override = config.materials?.[role];
  if (override === undefined) return false;
  return override !== baseMaterialOf(config.base, role);
}

/** The base theme's material intensity for `role` (0.5 when the role leaves it unset). */
export function baseIntensityOf(base: PaletteId, role: MaterialRole): number {
  return baseSpecOf(base).surfaces[role].intensity ?? 0.5;
}

/** A role's material intensity after the configuration's override. */
export function effectiveIntensityOf(config: StudioConfig, role: MaterialRole): number {
  return config.intensities?.[role] ?? baseIntensityOf(config.base, role);
}

/** Whether a role's configured intensity differs from its base theme's intensity. */
export function intensityChanged(config: StudioConfig, role: MaterialRole): boolean {
  const intensity = config.intensities?.[role];
  return intensity !== undefined && intensity !== baseIntensityOf(config.base, role);
}

/** Whether `section` has an override to reset. */
export function sectionChanged(config: StudioConfig, section: ConfigSection): boolean {
  switch (section) {
    case "theme":
      return config.base !== DEFAULT_BASE || accentChanged(config);
    case "seeds":
      return radiusChanged(config) || controlHeightChanged(config) || durationChanged(config);
    case "colors":
      return COLOR_KEYS.some((key) => colorChanged(config, key));
    case "paradigm":
      return PARADIGM_AXIS_NAMES.some((axis) => paradigmChanged(config, axis));
    case "shape":
      return (
        SHAPE_AXES.some((axis) => paradigmChanged(config, axis)) ||
        radiusChanged(config) ||
        controlHeightChanged(config)
      );
    case "surfaces":
      return MATERIAL_ROLES.some(
        (role) => materialChanged(config, role) || intensityChanged(config, role),
      );
    case "motion":
      return MOTION_AXES.some((axis) => paradigmChanged(config, axis)) || durationChanged(config);
    case "fonts":
      return fontChanged(config, "sans") || fontChanged(config, "mono");
  }
}

/** Clears only `section`'s overrides, leaving every other section's configuration in place. */
export function resetSection(config: StudioConfig, section: ConfigSection): StudioConfig {
  const next: StudioConfig = { ...config };
  switch (section) {
    case "theme":
      next.base = DEFAULT_BASE;
      delete next.accent;
      break;
    case "seeds":
      delete next.seeds;
      break;
    case "colors":
      delete next.colors;
      break;
    case "paradigm":
      delete next.paradigm;
      break;
    case "surfaces":
      delete next.materials;
      delete next.intensities;
      break;
    case "shape": {
      if (next.paradigm) {
        const paradigm = { ...next.paradigm } as Record<string, string>;
        for (const axis of SHAPE_AXES) delete paradigm[axis];
        if (Object.keys(paradigm).length === 0) delete next.paradigm;
        else next.paradigm = paradigm as unknown as ThemeParadigm;
      }
      if (next.seeds) {
        const seeds = { ...next.seeds };
        delete seeds.radius;
        delete seeds.controlHeight;
        if (Object.keys(seeds).length === 0) delete next.seeds;
        else next.seeds = seeds;
      }
      break;
    }
    case "motion": {
      if (next.paradigm) {
        const paradigm = { ...next.paradigm } as Record<string, string>;
        for (const axis of MOTION_AXES) delete paradigm[axis];
        if (Object.keys(paradigm).length === 0) delete next.paradigm;
        else next.paradigm = paradigm as unknown as ThemeParadigm;
      }
      if (next.seeds) {
        const seeds = { ...next.seeds };
        delete seeds.duration;
        if (Object.keys(seeds).length === 0) delete next.seeds;
        else next.seeds = seeds;
      }
      break;
    }
    case "fonts":
      delete next.font;
      break;
  }
  return next;
}

/** A compact human summary of a role material: its material name, or none. */
export function materialSummary(material: MaterialName | null | undefined): string {
  return material ?? "no material";
}
