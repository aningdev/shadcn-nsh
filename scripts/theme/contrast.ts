import {
  DECORATIVE_MATERIALS,
  READABLE_BLUR,
  SYSTEM_MATERIALS,
  presetReadability,
  resolveMaterial,
  type PresetReadability,
} from "../../packages/theme/materials";
/**
 * WCAG 2.2 contrast & fill-separation checks across all themes (`light` and `dark`).
 *
 *   bun scripts/theme/contrast.ts [--themes <id,...>]
 */
import type {
  AppTheme,
  ColorExpr,
  FaceExpr,
  GradientSpec,
  Mode,
  ModeOrFlat,
  SurfaceLayer,
  SurfaceSpec,
  SurfaceRole,
} from "../../packages/theme/schema";
import { ALL_THEMES } from "../../packages/theme/themes";
import { css, over, parseColor, resolveColour, rgbToOklch, varsOf, type Rgb } from "./color";

export type { Mode };
const modes: Mode[] = ["light", "dark"];

/** WCAG 2.2: 4.5 for text (1.4.3); 3 for large text and non-text such as focus rings and control edges (1.4.11). */
export const TEXT = 4.5;
export const NON_TEXT = 3;

export type Pair = { fg: string; bg: string; required: number; why: string };
export type Result = Pair & { theme: string; mode: Mode; ratio: number; pass: boolean };

const roles: [string, string, number, string][] = [
  ["foreground", "background", TEXT, "a text role on its surface"],
  ["foreground", "card", TEXT, "a text role on its surface"],
  ["foreground", "popover", TEXT, "a text role on its surface"],
  ["foreground", "secondary", TEXT, "a text role on its surface"],
  ["foreground", "accent", TEXT, "a text role on its surface"],
  ["muted-foreground", "background", TEXT, "a text role on its surface"],
  ["muted-foreground", "muted", TEXT, "a text role on its surface"],
  ["muted-foreground", "card", TEXT, "a text role on its surface"],
  ["primary-foreground", "primary", TEXT, "a text role on its surface"],
  ["card-foreground", "card", TEXT, "a paired ink on its surface"],
  ["popover-foreground", "popover", TEXT, "a paired ink on its surface"],
  ["secondary-foreground", "secondary", TEXT, "a paired ink on its surface"],
  ["accent-foreground", "accent", TEXT, "a paired ink on its surface"],
  // `primary` is the emphasis fill; `primary-ink` is that accent as ink for links, indicators
  // and selected marks. The ink has to read as text on every ground a component lays it on; the
  // mark floor (3:1, WCAG 1.4.11) is the same check one step down, so it needs no rows of its own.
  ["primary-ink", "background", TEXT, "the emphasis ink on the page"],
  ["primary-ink", "card", TEXT, "the emphasis ink on a card"],
  ["primary-ink", "popover", TEXT, "the emphasis ink on a popover"],
  ["ring", "background", NON_TEXT, "the focus ring on the page"],
  ["ring", "card", NON_TEXT, "the focus ring on a card"],
  ["ring", "popover", NON_TEXT, "the focus ring on a popover"],
];

const SURFACE_ROLES: readonly SurfaceRole[] = [
  "card",
  "chrome",
  "raised",
  "inset",
  "overlay",
  "modal",
  "hint",
  "glass",
  "primary",
];

function varsFor(entry: AppTheme, mode: Mode): Record<string, string> {
  return { ...entry.theme.cssVars.theme, ...entry.theme.cssVars[mode] };
}

function resolveCssValue(value: string, vars: Record<string, string>): Rgb | undefined {
  const text = value.trim();
  if (/^transparent$|^none$/i.test(text)) return undefined;
  const rel = /^oklch\(from \{([a-z0-9-]+)\} l c h \/ ([\d.]+)\)$/.exec(text);
  if (rel) {
    const base = resolveColour(vars[rel[1]!] ?? text, varsOf(vars));
    return { ...base, a: Number(rel[2]) };
  }
  const normalized = text.replace(/\{([a-z0-9-]+)\}/g, (_, ref: string) => `var(--${ref})`);
  return resolveColour(normalized, varsOf(vars));
}

function resolveExprColor(
  expr: ColorExpr | null | undefined,
  entry: AppTheme,
  mode: Mode,
  vars: Record<string, string>,
): Rgb | undefined {
  if (expr === undefined || expr === null || expr === "none" || expr === "transparent") {
    return undefined;
  }
  if (typeof expr === "string") {
    if (expr in vars) return resolveCssValue(vars[expr]!, vars);
    return resolveCssValue(expr, vars);
  }
  if ("tint" in expr) {
    const custom = entry.spec.tokens.tints?.[mode]?.[expr.tint];
    if (custom) return resolveCssValue(custom, vars);
    const base = resolveCssValue(vars[expr.tint] ?? vars.primary!, vars);
    return base ? { ...base, a: expr.alpha ?? entry.spec.tokens.tintAlpha[mode] } : undefined;
  }
  if ("color" in expr) {
    const base =
      expr.color in vars
        ? resolveCssValue(vars[expr.color]!, vars)
        : resolveCssValue(expr.color, vars);
    return base ? { ...base, a: expr.alpha } : undefined;
  }
  return undefined;
}

export function pickMode<T>(value: ModeOrFlat<T>, mode: Mode): T {
  if (typeof value === "object" && value !== null && "light" in value && "dark" in value) {
    return (value as { light: T; dark: T })[mode];
  }
  return value as T;
}

export function luminance({ r, g, b }: Rgb): number {
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
}

export function exception(
  result: Pick<Result, "theme" | "fg" | "bg">,
  pool: readonly AppTheme[] = ALL_THEMES,
): string | undefined {
  const found = pool.find((t) => t.id === result.theme);
  return found?.spec.meta?.contrastWaivers?.find((w) => w.fg === result.fg && w.bg === result.bg)
    ?.source;
}

export function themePairs(entry: AppTheme, mode: Mode): Result[] {
  const vars = varsFor(entry, mode);
  const page = resolveCssValue(vars.background ?? "#ffffff", vars);
  if (!page) return [];

  const ratioOn = (ink: Rgb, bg: Rgb) => contrastRatio(parseColor(over(css(ink), css(bg))), bg);
  const results: Result[] = [];
  const seen = new Set<string>();

  for (const [fg, bg, required, why] of roles) {
    const key = `${fg}/${bg}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const fgRgb = fg in vars ? resolveCssValue(vars[fg]!, vars) : undefined;
    const bgRgb = bg in vars ? resolveCssValue(vars[bg]!, vars) : undefined;
    if (!fgRgb || !bgRgb) continue;
    const filled = parseColor(over(css(bgRgb), css(page)));
    const ratio = ratioOn(fgRgb, filled);
    results.push({
      fg,
      bg,
      required,
      why,
      theme: entry.id,
      mode,
      ratio,
      pass: ratio >= required,
    });
  }

  // The list's transient highlight and persistent selected fills sit under body text: body ink
  // must read on each fill composited over the grounds a list can rest on.
  const foreground = resolveCssValue(vars.foreground ?? "#000000", vars);
  if (foreground) {
    const slots: ["highlight" | "selected", ModeOrFlat<ColorExpr>][] = [
      ["highlight", entry.spec.controls.list.item.highlight],
      ["selected", entry.spec.controls.list.item.selected],
    ];
    for (const [slot, raw] of slots) {
      const fill = resolveExprColor(pickMode(raw, mode), entry, mode, vars);
      if (!fill) continue;
      for (const ground of ["background", "card", "popover"]) {
        if (!(ground in vars)) continue;
        const groundRgb = resolveCssValue(vars[ground]!, vars);
        if (!groundRgb) continue;
        const base = parseColor(over(css(groundRgb), css(page)));
        const painted = parseColor(over(css(fill), css(base)));
        const ratio = ratioOn(foreground, painted);
        results.push({
          fg: "foreground",
          bg: `list.item.${slot}/${ground}`,
          required: TEXT,
          why: `body text on the list ${slot} fill`,
          theme: entry.id,
          mode,
          ratio,
          pass: ratio >= TEXT,
        });
      }
    }
  }

  // WCAG 1.4.11: a control edge needs 3:1 only where it is what identifies the control. Where
  // the control's fill already separates from the ground (the fill-separation floor), the fill
  // identifies it and the edge is not checked; a bare control ("none") has only its edge.
  const controls = entry.spec.controls;
  const faceOf = (face: FaceExpr | "none"): Rgb | undefined => {
    if (face === "none") return undefined;
    if (typeof face === "object" && "surface" in face) {
      const layer = entry.spec.surfaces[face.surface];
      return resolveExprColor({ ...layer, ...layer[mode] }.background, entry, mode, vars);
    }
    return resolveExprColor(face, entry, mode, vars);
  };
  const edges: [string, ColorExpr | "none", Rgb | undefined][] = [
    [
      "field.edge",
      pickMode(controls.field.edge.color, mode),
      faceOf(pickMode(controls.field.face, mode)),
    ],
    [
      "choice.edge",
      pickMode(controls.choice.edge.color, mode),
      faceOf(pickMode(controls.choice.face, mode)),
    ],
  ];
  for (const [name, expr, face] of edges) {
    const edge = resolveExprColor(expr, entry, mode, vars);
    if (!edge) continue;
    for (const ground of ["background", "card"]) {
      const groundRgb = ground in vars ? resolveCssValue(vars[ground]!, vars) : undefined;
      if (!groundRgb) continue;
      const base = parseColor(over(css(groundRgb), css(page)));
      if (face) {
        const painted = parseColor(over(css(face), css(base)));
        if (Math.abs(lightness(painted) - lightness(base)) >= fillFloor) continue;
      }
      const ratio = ratioOn(edge, base);
      results.push({
        fg: name,
        bg: ground,
        required: NON_TEXT,
        why: "a control edge that is the only boundary on the surface it sits on",
        theme: entry.id,
        mode,
        ratio,
        pass: ratio >= NON_TEXT,
      });
    }
  }

  // The surfaces, and the selected tab's indicator, a surface kept in the `tabs` slot.
  const layers: [string, SurfaceSpec][] = [
    ...SURFACE_ROLES.map((role): [string, SurfaceSpec] => [role, entry.spec.surfaces[role]]),
    ["tabs.indicator", entry.spec.controls.tabs.indicator],
  ];
  for (const [role, s] of layers) {
    const merged: SurfaceLayer = { ...s, ...s[mode] };
    const fillRgb = resolveExprColor(merged.background, entry, mode, vars);
    if (!fillRgb) continue;
    const fgExpr = merged.foreground ?? "foreground";
    const inkRgb = resolveExprColor(fgExpr, entry, mode, vars);
    if (!inkRgb) continue;
    const back = parseColor(over(css(fillRgb), css(page)));
    const ratio = ratioOn(inkRgb, back);
    const fgName = typeof fgExpr === "string" ? fgExpr : `surface.${role}.foreground`;
    results.push({
      fg: fgName,
      bg: `surface.${role}`,
      required: TEXT,
      why: `text on ${role}`,
      theme: entry.id,
      mode,
      ratio,
      pass: ratio >= TEXT,
    });
  }

  // Also check pressed primary text contrast when a theme overrides press.primary fill/ink.
  const pressedPrimary = entry.spec.feedback.press.primary;
  if (pressedPrimary.background && pressedPrimary.foreground) {
    const pBgExpr =
      typeof pressedPrimary.background === "object" && "light" in pressedPrimary.background
        ? pressedPrimary.background[mode]
        : (pressedPrimary.background as ColorExpr);
    const pFgExpr =
      typeof pressedPrimary.foreground === "object" && "light" in pressedPrimary.foreground
        ? pressedPrimary.foreground[mode]
        : (pressedPrimary.foreground as ColorExpr);
    const fillRgb = resolveExprColor(pBgExpr, entry, mode, vars);
    const inkRgb = resolveExprColor(pFgExpr, entry, mode, vars);
    if (fillRgb && inkRgb) {
      const back = parseColor(over(css(fillRgb), css(page)));
      const ratio = ratioOn(inkRgb, back);
      results.push({
        fg: "feedback.press.primary.foreground",
        bg: "feedback.press.primary.background",
        required: TEXT,
        why: "text on primary, pressed",
        theme: entry.id,
        mode,
        ratio,
        pass: ratio >= TEXT,
      });
    }
  }

  return results;
}

export { READABLE_BLUR };

export type PresetReport = PresetReadability & { id: string; mode: Mode };

/** Readability of every decorative preset in both modes (the theme's roles do not apply to them). */
export function presetReadabilityReport(): PresetReport[] {
  return DECORATIVE_MATERIALS.flatMap((id) =>
    (["light", "dark"] as const).map((mode) => ({ id, mode, ...presetReadability(id, mode) })),
  );
}

export type MaterialReadability = {
  theme: string;
  mode: Mode;
  role: SurfaceRole;
  /** Tier-3 path (no GPU): the fill raised to `fallbackOpacity`, worst of pure black and pure white behind. */
  fallback: number;
  /** Live path: the fill at its own alpha, worst of pure black and pure white behind. */
  live: number;
  blur: number;
  fallbackOpacity: number;
  /** `fallback` >= 4.5 AND (`live` >= 4.5 OR blur >= `READABLE_BLUR`). */
  readable: boolean;
};

const BLACK: Rgb = { r: 0, g: 0, b: 0, a: 1 };
const WHITE: Rgb = { r: 255, g: 255, b: 255, a: 1 };

/**
 * Worst contrast of `ink` on `fill` at `alpha` over pure black and pure white. `washes` are gradient
 * stop colours (at their own alpha) painted over the fill; the worst single stop counts.
 */
function worstOver(fill: Rgb, alpha: number, ink: Rgb, washes: readonly Rgb[] = []): number {
  const faces: (Rgb | null)[] = washes.length > 0 ? [...washes] : [null];
  const ratios: number[] = [];
  for (const back of [BLACK, WHITE]) {
    const base = parseColor(over(css({ ...fill, a: alpha }), css(back)));
    for (const wash of faces) {
      const painted = wash ? parseColor(over(css(wash), css(base))) : base;
      ratios.push(contrastRatio(parseColor(over(css(ink), css(painted))), painted));
    }
  }
  return Math.min(...ratios);
}

/**
 * Readability of every material-bearing surface role in `mode`, computed from the compiled numbers
 * (never hand-written). Mirrors `surface()`: the live alpha is the tint alpha (clamped to the fill's own
 * alpha when that is lower), the Tier-3 alpha is the larger of the fill's alpha and `fallbackOpacity`.
 */
export function materialReadability(entry: AppTheme, mode: Mode): MaterialReadability[] {
  const vars = varsFor(entry, mode);
  const out: MaterialReadability[] = [];
  for (const role of SURFACE_ROLES) {
    const s = entry.spec.surfaces[role];
    const merged: SurfaceLayer = { ...s, ...s[mode] };
    if (!merged.material) continue;
    const fill = resolveExprColor(merged.background, entry, mode, vars);
    const ink = resolveExprColor(merged.foreground ?? "foreground", entry, mode, vars);
    if (!fill || !ink) continue;
    const resolved = resolveMaterial(merged.material, mode);
    const own = fill.a ?? 1;
    const liveAlpha = own < 0.999 ? Math.min(own, resolved.tintAlpha) : resolved.tintAlpha;
    const fallbackAlpha = Math.max(own, resolved.fallbackOpacity);
    // A gradient fill (a gradient material's wash) paints over the default fill: each stop is a possible face.
    const washes: Rgb[] = [];
    if (Array.isArray(resolved.fill)) {
      for (const gradient of resolved.fill as readonly GradientSpec[]) {
        for (const stop of gradient.stops) {
          const wash = resolveExprColor(stop.color, entry, mode, vars);
          if (wash && (wash.a ?? 1) > 0) washes.push(wash);
        }
      }
    }
    const fallback = worstOver(fill, fallbackAlpha, ink, washes);
    const live = worstOver(fill, liveAlpha, ink, washes);
    out.push({
      theme: entry.id,
      mode,
      role,
      fallback,
      live,
      blur: resolved.blur,
      fallbackOpacity: resolved.fallbackOpacity,
      readable: fallback >= TEXT && (live >= TEXT || resolved.blur >= READABLE_BLUR),
    });
  }
  return out;
}

export type GlassEdge = {
  theme: string;
  mode: Mode;
  role: SurfaceRole;
  /** Where the edge comes from: the material's own `edge`, or the role's `border`. */
  source: "material" | "border";
  edge: string;
  fill: string;
  /** Edge-over-fill luminance minus fill luminance over the worst backdrop (negative is darker). */
  delta: number;
  dark: boolean;
};

/** Roles that float over content: translucent ones are glass whatever their material. */
const FLOATING_ROLES: ReadonlySet<SurfaceRole> = new Set(["overlay", "modal", "glass", "chrome"]);

const hex = (c: Rgb) =>
  `rgb(${Math.round(c.r)} ${Math.round(c.g)} ${Math.round(c.b)} / ${(c.a ?? 1).toFixed(3)})`;

/**
 * The edge of every glass surface role in `mode`: a role with a backdrop material or a backdrop
 * filter, or a translucent fill on a floating role. A glass edge is a light hairline, so the edge
 * (material `edge`, else the role's `border`) composited over the face must not be darker than the
 * face, over pure black and over pure white behind. Edges that are `transparent` / `none` pass.
 */
export function glassEdges(entry: AppTheme, mode: Mode): GlassEdge[] {
  const vars = varsFor(entry, mode);
  const out: GlassEdge[] = [];
  for (const role of SURFACE_ROLES) {
    const s = entry.spec.surfaces[role];
    const merged: SurfaceLayer = { ...s, ...s[mode] };
    const resolved = merged.material ? resolveMaterial(merged.material, mode) : undefined;
    const fill = resolveExprColor(merged.background, entry, mode, vars);
    const own = fill?.a ?? 1;
    const translucent = fill !== undefined && own < 0.999 && FLOATING_ROLES.has(role);
    const glass =
      (resolved !== undefined && (resolved.backdrop !== null || resolved.blur > 0)) ||
      Boolean(merged.backdropFilter) ||
      translucent;
    if (!glass) continue;
    const materialEdge = resolved?.edge
      ? resolveExprColor(resolved.edge, entry, mode, vars)
      : undefined;
    const borderEdge = resolveExprColor(merged.border, entry, mode, vars);
    const edge = materialEdge ?? borderEdge;
    if (!edge || (edge.a ?? 1) <= 0) continue;
    const base = fill ?? { r: 128, g: 128, b: 128, a: 1 };
    const faceAlpha = resolved
      ? own < 0.999
        ? Math.min(own, resolved.tintAlpha)
        : resolved.tintAlpha
      : own;
    let delta = Infinity;
    for (const back of [BLACK, WHITE]) {
      const face = parseColor(over(css({ ...base, a: faceAlpha }), css(back)));
      const rim = parseColor(over(css(edge), css(face)));
      delta = Math.min(delta, luminance(rim) - luminance(face));
    }
    out.push({
      theme: entry.id,
      mode,
      role,
      source: materialEdge ? "material" : "border",
      edge: hex(edge),
      fill: fill ? hex(fill) : "none",
      delta,
      dark: delta < -0.003,
    });
  }
  return out;
}

/** A content divider reads at about 1.15 to 1.65 over every ground it can sit on. */
export const DIVIDER_BAND = { min: 1.15, max: 1.65 } as const;

export type DividerContrast = {
  theme: string;
  mode: Mode;
  ground: "background" | "card" | "popover" | "chrome";
  ratio: number;
};

/**
 * The `line` role (content dividers) composited over the opaque ground it sits on: the page, a
 * card, a popover and the chrome face. Control and field outlines use `border` / `input` and are
 * not measured here.
 */
export function dividerContrasts(entry: AppTheme, mode: Mode): DividerContrast[] {
  const vars = varsFor(entry, mode);
  const line = resolveExprColor("line", entry, mode, vars);
  if (!line) return [];
  const chrome = entry.spec.surfaces.chrome;
  const chromeFace = resolveExprColor({ ...chrome, ...chrome[mode] }.background, entry, mode, vars);
  const grounds: [DividerContrast["ground"], Rgb | undefined][] = [
    ["background", resolveExprColor("background", entry, mode, vars)],
    ["card", resolveExprColor("card", entry, mode, vars)],
    ["popover", resolveExprColor("popover", entry, mode, vars)],
    ["chrome", chromeFace ?? resolveExprColor("background", entry, mode, vars)],
  ];
  const out: DividerContrast[] = [];
  for (const [ground, face] of grounds) {
    if (!face) continue;
    const base = parseColor(over(css({ ...face, a: 1 }), css(BLACK)));
    const rim = parseColor(over(css(line), css(base)));
    out.push({ theme: entry.id, mode, ground, ratio: contrastRatio(rim, base) });
  }
  return out;
}

export const fillFloor = 0.015;
const fillPairs: [string, string][] = [
  ["accent", "background"],
  ["accent", "card"],
  ["accent", "popover"],
];

export type FillPair = { fill: string; ground: string; floor: number; why: string };
export type FillResult = FillPair & {
  theme: string;
  mode: Mode;
  groundL: number;
  fillL: number;
  deltaL: number;
  pass: boolean;
};

const readDelta = (value: number) => Math.round(value * 1000) / 1000;
export const lightness = (color: Rgb): number => rgbToOklch(color).l;

export function themeFills(entry: AppTheme, mode: Mode): FillResult[] {
  const vars = varsFor(entry, mode);
  const page = resolveCssValue(vars.background ?? "#ffffff", vars);
  if (!page) return [];
  const results: FillResult[] = [];
  for (const [fillRole, groundRole] of fillPairs) {
    if (!(fillRole in vars) || !(groundRole in vars)) continue;
    const fill = resolveCssValue(vars[fillRole]!, vars);
    const ground = resolveCssValue(vars[groundRole]!, vars);
    if (!fill || !ground) continue;
    results.push(fillResult(entry, mode, fillRole, groundRole, fill, ground, page));
  }
  // The list's transient highlight and persistent selected fills must separate from the grounds
  // they are drawn on, just as `accent` does above.
  const slots: [string, ModeOrFlat<ColorExpr>][] = [
    ["list.highlight", entry.spec.controls.list.item.highlight],
    ["list.selected", entry.spec.controls.list.item.selected],
  ];
  for (const [fillRole, raw] of slots) {
    const fill = resolveExprColor(pickMode(raw, mode), entry, mode, vars);
    if (!fill) continue;
    for (const groundRole of ["background", "card", "popover"]) {
      if (!(groundRole in vars)) continue;
      const ground = resolveCssValue(vars[groundRole]!, vars);
      if (!ground) continue;
      results.push(fillResult(entry, mode, fillRole, groundRole, fill, ground, page));
    }
  }
  return results;
}

function fillResult(
  entry: AppTheme,
  mode: Mode,
  fillRole: string,
  groundRole: string,
  fill: Rgb,
  ground: Rgb,
  page: Rgb,
): FillResult {
  const base = parseColor(over(css(ground), css(page)));
  const painted = parseColor(over(css(fill), css(base)));
  const [groundL, fillL] = [lightness(base), lightness(painted)];
  const deltaL = readDelta(fillL - groundL);
  return {
    fill: fillRole,
    ground: groundRole,
    floor: fillFloor,
    why: "a fill on the surface it is painted on",
    theme: entry.id,
    mode,
    groundL,
    fillL,
    deltaL,
    pass: Math.abs(deltaL) >= fillFloor,
  };
}

export function readResults(themes?: readonly string[]): Result[] {
  const pool = themes ? ALL_THEMES.filter((t) => themes.includes(t.id)) : ALL_THEMES;
  return pool.flatMap((entry) => modes.flatMap((mode) => themePairs(entry, mode)));
}

export function readFills(themes?: readonly string[]): FillResult[] {
  const pool = themes ? ALL_THEMES.filter((t) => themes.includes(t.id)) : ALL_THEMES;
  return pool.flatMap((entry) => modes.flatMap((mode) => themeFills(entry, mode)));
}

export type SystemFallback = {
  theme: string;
  mode: Mode;
  preset: string;
  role: SurfaceRole;
  /** The role's ink on its fill at `fallbackOpacity`, the worst of pure black and pure white behind. */
  ratio: number;
  pass: boolean;
};

/**
 * The Linux / GPUI fallback of each `system/*` preset on the role it is meant for: with no native
 * material and no blur, the role's fill rises to `fallbackOpacity` (1 for every system preset), so
 * the role's ink must clear AA on the face the theme paints. The role's translucent fill is
 * composited over the page first, the way `themePairs` reads a surface, so a white wash meant for
 * the page is not mistaken for an opaque white panel.
 */
export function systemFallbacks(entry: AppTheme, mode: Mode): SystemFallback[] {
  const vars = varsFor(entry, mode);
  const page = resolveExprColor("background", entry, mode, vars);
  const out: SystemFallback[] = [];
  for (const { id, role } of SYSTEM_MATERIALS) {
    const s = entry.spec.surfaces[role];
    const merged: SurfaceLayer = { ...s, ...s[mode] };
    const fill = resolveExprColor(merged.background, entry, mode, vars);
    const ink = resolveExprColor(merged.foreground ?? "foreground", entry, mode, vars);
    if (!fill || !ink) continue;
    const resolved = resolveMaterial({ preset: id, native: false }, mode);
    const under = page ?? { r: 0, g: 0, b: 0, a: 1 };
    const face = parseColor(over(css({ ...fill, a: fill.a ?? 1 }), css(under)));
    const ratio = contrastRatio(parseColor(over(css(ink), css(face))), face);
    out.push({
      theme: entry.id,
      mode,
      preset: id,
      role,
      ratio,
      pass: ratio >= TEXT && resolved.fallbackOpacity >= 1,
    });
  }
  return out;
}

/** Run WCAG 2.2 contrast, fill separation, and contrast-waiver checks for all (or named) themes. */
export function checkContrast(themes?: readonly string[]): {
  log: string[];
  failures: string[];
} {
  const log: string[] = [];
  const failures: string[] = [];
  const results = readResults(themes);
  const pool = themes ? ALL_THEMES.filter((t) => themes.includes(t.id)) : ALL_THEMES;
  let failed = 0;
  let excused = 0;
  for (const result of results.filter(({ pass }) => !pass)) {
    if (exception(result)) {
      excused += 1;
      continue;
    }
    failed += 1;
    failures.push(
      `theme:contrast: ${result.theme} ${result.mode}: ${result.fg} on ${result.bg} is ${result.ratio.toFixed(2)}, needs ${result.required} (${result.why})`,
    );
  }
  const fills = readFills(themes);
  const system = pool.flatMap((entry) => modes.flatMap((mode) => systemFallbacks(entry, mode)));
  let fillFailed = 0;
  for (const fill of fills.filter(({ pass }) => !pass)) {
    fillFailed += 1;
    failures.push(
      `theme:contrast: ${fill.theme} ${fill.mode}: ${fill.fill} on ${fill.ground} is ΔL ${fill.deltaL.toFixed(3)}, needs ${fill.floor} (${fill.why})`,
    );
  }
  const byTheme = new Map<
    string,
    { pass: number; total: number; fills: number; fillTotal: number }
  >();
  for (const result of results) {
    const e = byTheme.get(result.theme) ?? { pass: 0, total: 0, fills: 0, fillTotal: 0 };
    e.total += 1;
    if (result.pass) e.pass += 1;
    byTheme.set(result.theme, e);
  }
  for (const fill of fills) {
    const e = byTheme.get(fill.theme) ?? { pass: 0, total: 0, fills: 0, fillTotal: 0 };
    e.fillTotal += 1;
    if (fill.pass) e.fills += 1;
    byTheme.set(fill.theme, e);
  }
  for (const [id, { pass, total, fills: fp, fillTotal }] of byTheme) {
    log.push(
      `theme:contrast: ${id}: ${pass} of ${total} pairs pass, ${fp} of ${fillTotal} fills separate`,
    );
  }
  for (const entry of pool) {
    for (const mode of modes) {
      for (const m of materialReadability(entry, mode)) {
        log.push(
          `theme:contrast: ${m.theme} ${m.mode} surface.${m.role}: fallback ${m.fallback.toFixed(2)}, live ${m.live.toFixed(2)}, blur ${m.blur}, readable=${m.readable}`,
        );
      }
      for (const s of systemFallbacks(entry, mode)) {
        log.push(
          `theme:contrast: ${s.theme} ${s.mode} ${s.preset} on ${s.role}: fallback ${s.ratio.toFixed(2)}, readable=${s.pass}`,
        );
      }
    }
  }
  for (const s of system.filter(({ pass }) => !pass)) {
    failures.push(
      `theme:contrast: ${s.theme} ${s.mode}: ${s.preset} on ${s.role} falls back at ${s.ratio.toFixed(2)}, needs ${TEXT} (opaque fallback)`,
    );
  }
  if (!themes) {
    for (const p of presetReadabilityReport()) {
      log.push(
        `theme:contrast: material ${p.id} ${p.mode}: fallback ${p.fallback.toFixed(2)}, live ${p.live.toFixed(2)}, blur ${p.blur}, readable=${p.readable}`,
      );
    }
  }
  const stale = pool.flatMap((t) =>
    (t.spec.meta?.contrastWaivers ?? [])
      .map((w) => ({ theme: t.id, ...w }))
      .filter(
        (w) =>
          !results.some((r) => !r.pass && r.theme === w.theme && r.fg === w.fg && r.bg === w.bg),
      ),
  );
  for (const entry of stale) {
    failures.push(
      `theme:contrast: ${entry.theme}: ${entry.fg} on ${entry.bg} passes now; drop its exception (${entry.source})`,
    );
  }
  if (failed > 0 || stale.length > 0 || fillFailed > 0 || system.some(({ pass }) => !pass)) {
    failures.push(
      `theme:contrast: ${failed} of ${results.length} pairs below AA, ${fillFailed} of ${fills.length} fills too close, ${stale.length} stale exceptions, ${system.filter(({ pass }) => !pass).length} system fallbacks below AA`,
    );
  } else {
    log.push(
      `theme:contrast: every pair passes (${results.length}; ${excused} kept below AA by their platform)`,
    );
    log.push(`theme:contrast: every fill separates (${fills.length})`);
    log.push(`theme:contrast: every system fallback reads (${system.length})`);
  }
  return { log, failures };
}

if (import.meta.main) {
  const at = process.argv.indexOf("--themes");
  const value = at >= 0 ? process.argv[at + 1] : undefined;
  const themes = value
    ?.split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  const { log, failures } = checkContrast(themes);
  for (const line of log) console.log(line);
  if (failures.length > 0) {
    for (const line of failures) console.error(line);
    process.exit(1);
  }
}
