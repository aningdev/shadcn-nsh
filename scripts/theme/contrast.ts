/**
 * WCAG 2.2 contrast & fill-separation checks across all themes (`light` and `dark`).
 *
 *   bun scripts/theme/contrast.ts [--themes <id,...>]
 */
import {
  effectiveMaterialOpacity,
  isFillTint,
  materialHighlight,
  type MaterialName,
  materialOf,
  materials,
  type TintExpr,
  tintOf,
} from "../../packages/theme/materials";
import {
  css,
  over,
  parseColor,
  resolveColour,
  type Rgb,
  rgbToOklch,
  varsOf,
} from "../../packages/theme/relative-color";
import { type Layer, LAYERS } from "../../packages/theme/runtime/layers";
import type {
  AppTheme,
  ColorExpr,
  FaceExpr,
  Mode,
  ModeOrFlat,
  SurfaceLayer,
  SurfaceRole,
  SurfaceSpec,
} from "../../packages/theme/schema";
import { ALL_THEMES } from "../../packages/theme/themes";

export type { Mode };
const modes: Mode[] = ["light", "dark"];

/** WCAG 2.2: 4.5 for text (1.4.3); 3 for large text and non-text such as focus rings and control edges (1.4.11). */
const TEXT = 4.5;
const NON_TEXT = 3;

type Pair = { fg: string; bg: string; required: number; why: string };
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
  "inset",
  "overlay",
  "modal",
  "hint",
  "glass",
];

function varsFor(entry: AppTheme, mode: Mode): Record<string, string> {
  return { ...entry.theme.cssVars.theme, ...entry.theme.cssVars[mode] };
}

function resolveCssValue(value: string, vars: Record<string, string>): Rgb | undefined {
  const text = value.trim();
  if (/^transparent$|^none$/i.test(text)) return undefined;
  return resolveColour(text, varsOf(vars));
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

function pickMode<T>(value: ModeOrFlat<T>, mode: Mode): T {
  if (typeof value === "object" && value !== null && "light" in value && "dark" in value) {
    return (value as { light: T; dark: T })[mode];
  }
  return value as T;
}

function luminance({ r, g, b }: Rgb): number {
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrastRatio(a: Rgb, b: Rgb): number {
  const [high, low] = [luminance(a), luminance(b)].toSorted((x, y) => y - x);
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

  // The list's state fills sit under body text: body ink must read on each fill composited over
  // the grounds a list can rest on, including the sidebar's chrome.
  const foreground = resolveCssValue(vars.foreground ?? "#000000", vars);
  if (foreground) {
    for (const [slot, raw] of listSlots(entry)) {
      const fill = resolveExprColor(pickMode(raw, mode), entry, mode, vars);
      if (!fill) continue;
      for (const ground of listGrounds) {
        const groundRgb = listGround(entry, mode, vars, ground);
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
    if (typeof face === "object" && "face" in face) {
      const layer = entry.spec.controls.face[face.face];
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
  const layers: [string, string, SurfaceSpec][] = [
    ...SURFACE_ROLES.map((role): [string, string, SurfaceSpec] => [
      `surface.${role}`,
      role,
      entry.spec.surfaces[role],
    ]),
    ...(["primary", "raised"] as const).map((face): [string, string, SurfaceSpec] => [
      `controls.face.${face}`,
      `control face ${face}`,
      entry.spec.controls.face[face],
    ]),
    ["tabs.indicator", "tabs.indicator", entry.spec.controls.tabs.indicator],
  ];
  for (const [label, role, s] of layers) {
    const merged: SurfaceLayer = { ...s, ...s[mode] };
    const fillRgb = resolveExprColor(merged.background, entry, mode, vars);
    if (!fillRgb) continue;
    const fgExpr = merged.foreground ?? "foreground";
    const inkRgb = resolveExprColor(fgExpr, entry, mode, vars);
    if (!inkRgb) continue;
    const back = parseColor(over(css(fillRgb), css(page)));
    const ratio = ratioOn(inkRgb, back);
    const fgName = typeof fgExpr === "string" ? fgExpr : `${label}.foreground`;
    results.push({
      fg: fgName,
      bg: label,
      required: TEXT,
      why: `text on ${role}`,
      theme: entry.id,
      mode,
      ratio,
      pass: ratio >= TEXT,
    });
  }

  // A popup row's own ink on its highlight, over the popup.
  const { option } = entry.spec.controls.list;
  if (option.ink !== undefined) {
    const ground = resolveExprColor("popover", entry, mode, vars);
    const wash = resolveExprColor(pickMode(option.highlight, mode), entry, mode, vars);
    const ink = resolveExprColor(pickMode(option.ink, mode), entry, mode, vars);
    if (ground && wash && ink) {
      const ratio = ratioOn(ink, parseColor(over(css(wash), css(ground))));
      results.push({
        fg: "list.option.ink",
        bg: "list.option.highlight",
        required: TEXT,
        why: "a popup's current row",
        theme: entry.id,
        mode,
        ratio,
        pass: ratio >= TEXT,
      });
    }
  }

  // The primary's label also reads on the fill a theme gives it under the pointer and while pressed.
  const { hover, press } = entry.spec.feedback;
  const hoverFace = pickMode(hover.primary.face, mode);
  const states = [
    {
      state: "hover",
      fg: "primary-foreground",
      why: "text on primary, under the pointer",
      face: hoverFace === "none" ? null : hoverFace,
      ink: "primary-foreground" as ColorExpr,
    },
    {
      state: "press",
      fg: press.primary.ink ? "feedback.press.primary.ink" : "primary-foreground",
      why: "text on primary, pressed",
      face: press.primary.face ? pickMode(press.primary.face, mode) : null,
      ink: press.primary.ink ? pickMode(press.primary.ink, mode) : "primary-foreground",
    },
  ];
  for (const { state, fg, why, face, ink } of states) {
    if (face === null) continue;
    const fillRgb = resolveExprColor(face, entry, mode, vars);
    const inkRgb = resolveExprColor(ink, entry, mode, vars);
    if (!fillRgb || !inkRgb) continue;
    const ratio = ratioOn(inkRgb, parseColor(over(css(fillRgb), css(page))));
    results.push({
      fg,
      bg: `feedback.${state}.primary.face`,
      required: TEXT,
      why,
      theme: entry.id,
      mode,
      ratio,
      pass: ratio >= TEXT,
    });
  }

  return results;
}

export type TintReadability = {
  theme: string;
  mode: Mode;
  material: string;
  /** Worst contrast of the role ink and muted ink over the tint composited on the role background. */
  ratio: number;
  foreground: number;
  muted: number;
  readable: boolean;
};

/** A material's tint on `face`, the layer's own fill, as a colour with its alpha. */
function tintOn(
  tint: TintExpr,
  face: Rgb,
  entry: AppTheme,
  mode: Mode,
  vars: Record<string, string>,
): Rgb | undefined {
  if (isFillTint(tint)) return { ...face, a: tint.fill };
  return resolveExprColor(tint, entry, mode, vars) ?? undefined;
}

/** Layers whose CSS fill is checked over pure black and pure white. */
export const CSS_READABLE_LAYERS = [
  "chrome",
  "dock",
  "modal",
  "popover",
  "toast",
  "tooltip",
] as const;

export type CssReadability = {
  theme: string;
  mode: Mode;
  material: MaterialName;
  layer: (typeof CSS_READABLE_LAYERS)[number];
  /** Whether the Linux opacity floor is applied (Linux draws no backdropFilter). */
  linux: boolean;
  opacity: number;
  /** Worst body-ink contrast over pure black and pure white, with the glass highlight at its peak. */
  foreground: number;
  /** Worst muted-foreground contrast on the same grounds; reported, not gated. */
  muted: number;
  readable: boolean;
};

/**
 * Body ink contrast of every material's CSS fill in `mode`, over pure black and pure white. The fill
 * is the material tint over the role's background times its effective opacity (reading and Linux
 * floors included), plus the CSS glass gradient's brightest stop for glass-class materials.
 */
export function cssReadability(entry: AppTheme, mode: Mode): CssReadability[] {
  const out: CssReadability[] = [];
  const vars = varsFor(entry, mode);
  const ink = resolveCssValue(vars.foreground ?? "#000000", vars);
  const muted = resolveCssValue(vars["muted-foreground"] ?? "#000000", vars);
  const grounds = [
    { r: 0, g: 0, b: 0, a: 1 },
    { r: 255, g: 255, b: 255, a: 1 },
  ] as const;
  for (const name of Object.keys(materials) as MaterialName[]) {
    const material = materialOf(entry, name);
    for (const layer of CSS_READABLE_LAYERS) {
      const role = LAYERS[layer as Layer].role;
      if (role === null) continue;
      const surface = entry.spec.surfaces[role];
      const merged: SurfaceLayer = { ...surface, ...surface[mode] };
      const face =
        resolveExprColor(merged.background, entry, mode, vars) ??
        resolveCssValue(vars.background ?? "#ffffff", vars);
      const inkColor =
        resolveExprColor(merged.foreground ?? "foreground", entry, mode, vars) ?? ink;
      if (!face || !inkColor) continue;
      const tint = tintOf(material, mode);
      const tintColor = tint === undefined ? undefined : tintOn(tint, face, entry, mode, vars);
      let mixed = face;
      let own = face.a ?? 1;
      if (tintColor) {
        const ta = tintColor.a ?? 1;
        own = ta + own * (1 - ta);
        const composite = parseColor(over(css(tintColor), css({ ...face, a: 1 })));
        mixed = { ...composite, a: own };
      }
      const reading =
        layer === "modal" || layer === "popover" || layer === "toast" || layer === "tooltip";
      for (const linux of [false, true]) {
        const opacity = effectiveMaterialOpacity(material, mode, { reading, linux });
        const alpha = own * opacity;
        let minFg = Number.POSITIVE_INFINITY;
        let minMuted = Number.POSITIVE_INFINITY;
        for (const ground of grounds) {
          let painted = parseColor(over(css({ ...mixed, a: alpha }), css(ground)));
          if (material.glass !== undefined && merged.gradient === undefined) {
            painted = parseColor(
              over(
                css({ r: 255, g: 255, b: 255, a: materialHighlight(material, mode).start }),
                css(painted),
              ),
            );
          }
          minFg = Math.min(minFg, contrastRatio(inkColor, painted));
          if (muted) minMuted = Math.min(minMuted, contrastRatio(muted, painted));
        }
        out.push({
          theme: entry.id,
          mode,
          material: name,
          layer,
          linux,
          opacity,
          foreground: minFg,
          muted: minMuted,
          readable: minFg >= TEXT,
        });
      }
    }
  }
  return out;
}

/**
 * Readability of every tinted material on the `glass` role in `mode`: the tint is composited over
 * the role's background, then the role ink and muted-foreground must clear AA.
 */
export function tintReadability(entry: AppTheme, mode: Mode): TintReadability[] {
  const out: TintReadability[] = [];
  const vars = varsFor(entry, mode);
  const glass = entry.spec.surfaces.glass;
  const merged: SurfaceLayer = { ...glass, ...glass[mode] };
  const background =
    resolveExprColor(merged.background, entry, mode, vars) ??
    resolveCssValue(vars.background ?? "#ffffff", vars);
  const foreground =
    resolveExprColor(merged.foreground, entry, mode, vars) ??
    resolveCssValue(vars.foreground ?? "#000000", vars);
  const muted = resolveCssValue(vars["muted-foreground"] ?? "#000000", vars);
  for (const name of Object.keys(materials) as MaterialName[]) {
    const material = materialOf(entry, name);
    if (material.glass === undefined) continue;
    const tint = tintOf(material, mode);
    if (tint === undefined) continue;
    const tintColor = background ? tintOn(tint, background, entry, mode, vars) : undefined;
    if (!tintColor || !background || !foreground || !muted) {
      out.push({
        theme: entry.id,
        mode,
        material: name,
        ratio: 0,
        foreground: 0,
        muted: 0,
        readable: false,
      });
      continue;
    }
    const face = parseColor(over(css(tintColor), css({ ...background, a: 1 })));
    const fg = contrastRatio(foreground, face);
    const mu = contrastRatio(muted, face);
    const ratio = Math.min(fg, mu);
    out.push({
      theme: entry.id,
      mode,
      material: name,
      ratio,
      foreground: fg,
      muted: mu,
      readable: ratio >= TEXT,
    });
  }
  return out;
}

export type GlassEdge = {
  theme: string;
  mode: Mode;
  role: SurfaceRole;
  /** The role's border edge. */
  source: "border";
  edge: string;
  fill: string;
  /** Edge-over-fill luminance minus fill luminance (negative is darker). */
  delta: number;
  dark: boolean;
};

const BLACK: Rgb = { r: 0, g: 0, b: 0, a: 1 };

const hex = (c: Rgb) =>
  `rgb(${Math.round(c.r)} ${Math.round(c.g)} ${Math.round(c.b)} / ${(c.a ?? 1).toFixed(3)})`;

/**
 * The edge of every role that wears system glass in `mode`: its border composited over the role's
 * face must not be darker than the face. Transparent or missing edges pass, and so does a material
 * without glass, whose platform may draw a dark hairline (WinUI's flyout stroke).
 */
export function glassEdges(entry: AppTheme, mode: Mode): GlassEdge[] {
  const vars = varsFor(entry, mode);
  const out: GlassEdge[] = [];
  const page = resolveCssValue(vars.background ?? "#ffffff", vars);
  if (!page) return out;
  for (const role of SURFACE_ROLES) {
    const s = entry.spec.surfaces[role];
    const merged: SurfaceLayer = { ...s, ...s[mode] };
    const material = merged.material;
    if (!material || materialOf(entry, material).glass === undefined) continue;
    const edge = resolveExprColor(merged.border, entry, mode, vars);
    if (!edge || (edge.a ?? 1) <= 0) continue;
    const fillColor =
      resolveExprColor(merged.background, entry, mode, vars) ??
      resolveCssValue(vars.background ?? "#ffffff", vars) ??
      page;
    const face = parseColor(css({ ...fillColor, a: 1 }));
    const rim = parseColor(over(css(edge), css(face)));
    const delta = luminance(rim) - luminance(face);
    out.push({
      theme: entry.id,
      mode,
      role,
      source: "border",
      edge: hex(edge),
      fill: hex(fillColor),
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

const fillFloor = 0.015;
const fillPairs: [string, string][] = [
  ["accent", "background"],
  ["accent", "card"],
  ["accent", "popover"],
];
const listGrounds = ["chrome", "background", "card", "popover"];
const listSlots = (entry: AppTheme): [string, ModeOrFlat<ColorExpr>][] => {
  const item = entry.spec.controls.list.item;
  return [
    ["hover", item.hover],
    ["highlight", item.highlight],
    ["selected", item.selected],
    ["selectedHover", item.selectedHover],
  ];
};
/** A popup row's fills: the chosen option's and the current row's. */
const optionSlots = (entry: AppTheme): [string, ModeOrFlat<ColorExpr>][] => {
  const option = entry.spec.controls.list.option;
  return [
    ["option.selected", option.selected],
    ["option.highlight", option.highlight],
  ];
};
const listGround = (
  entry: AppTheme,
  mode: Mode,
  vars: Record<string, string>,
  role: string,
): Rgb | undefined => {
  if (role === "chrome") {
    const chrome = entry.spec.surfaces.chrome;
    return (
      resolveExprColor({ ...chrome, ...chrome[mode] }.background, entry, mode, vars) ??
      resolveExprColor("background", entry, mode, vars)
    );
  }
  if (!(role in vars)) return undefined;
  return resolveCssValue(vars[role]!, vars);
};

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
const lightness = (color: Rgb): number => rgbToOklch(color).l;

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
  // The list's hover, highlight, selected and selected-under-pointer fills must separate from
  // every ground they can rest on, just as `accent` does above; a popup row's only from the popup.
  const slots = [
    ...listSlots(entry).map(([slot, raw]) => [slot, raw, listGrounds] as const),
    ...optionSlots(entry).map(([slot, raw]) => [slot, raw, ["popover"]] as const),
  ];
  for (const [slot, raw, grounds] of slots) {
    const fill = resolveExprColor(pickMode(raw, mode), entry, mode, vars);
    if (!fill) continue;
    for (const groundRole of grounds) {
      const ground = listGround(entry, mode, vars, groundRole);
      if (!ground) continue;
      results.push(fillResult(entry, mode, `list.${slot}`, groundRole, fill, ground, page));
    }
  }
  return results;
}

/** List state fills over an explicit ground (e.g. a measured sidebar composite). */
export function listFillsOn(
  entry: AppTheme,
  mode: Mode,
  groundColor: Rgb,
  groundRole = "sidebar",
): FillResult[] {
  const vars = varsFor(entry, mode);
  const page = resolveCssValue(vars.background ?? "#ffffff", vars);
  if (!page) return [];
  const results: FillResult[] = [];
  for (const [slot, raw] of [...listSlots(entry), ...optionSlots(entry)]) {
    const fill = resolveExprColor(pickMode(raw, mode), entry, mode, vars);
    if (!fill) continue;
    results.push(fillResult(entry, mode, `list.${slot}`, groundRole, fill, groundColor, page));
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
    if (exception(result, pool)) {
      excused += 1;
      continue;
    }
    failed += 1;
    failures.push(
      `theme:contrast: ${result.theme} ${result.mode}: ${result.fg} on ${result.bg} is ${result.ratio.toFixed(2)}, needs ${result.required} (${result.why})`,
    );
  }
  const fills = readFills(themes);
  const tints = pool.flatMap((entry) => modes.flatMap((mode) => tintReadability(entry, mode)));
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
  for (const g of tints) {
    log.push(
      `theme:contrast: ${g.theme} ${g.mode} tint.${g.material}: ${g.ratio.toFixed(2)} (foreground ${g.foreground.toFixed(2)}, muted ${g.muted.toFixed(2)}), readable=${g.readable}`,
    );
  }
  for (const g of tints.filter(({ readable }) => !readable)) {
    failures.push(
      `theme:contrast: ${g.theme} ${g.mode}: tint ${g.material} on glass reads ${g.ratio.toFixed(2)} (foreground ${g.foreground.toFixed(2)}, muted-foreground ${g.muted.toFixed(2)}), needs ${TEXT} over the role background`,
    );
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
  const unreadable = tints.filter(({ readable }) => !readable).length;
  const cssFills = pool.flatMap((entry) => modes.flatMap((mode) => cssReadability(entry, mode)));
  const cssUnreadable = cssFills.filter(({ readable }) => !readable);
  for (const row of cssUnreadable) {
    failures.push(
      `theme:contrast: ${row.theme} ${row.mode}: CSS ${row.material} on ${row.layer}${row.linux ? " (linux)" : ""} reads ${row.foreground.toFixed(2)} over black/white, needs ${TEXT}`,
    );
  }
  if (
    failed > 0 ||
    stale.length > 0 ||
    fillFailed > 0 ||
    unreadable > 0 ||
    cssUnreadable.length > 0
  ) {
    failures.push(
      `theme:contrast: ${failed} of ${results.length} pairs below AA, ${fillFailed} of ${fills.length} fills too close, ${stale.length} stale exceptions, ${unreadable} material tints below AA, ${cssUnreadable.length} of ${cssFills.length} CSS material fills below AA`,
    );
  } else {
    log.push(
      `theme:contrast: every pair passes (${results.length}; ${excused} kept below AA by their platform)`,
    );
    log.push(`theme:contrast: every fill separates (${fills.length})`);
    log.push(`theme:contrast: every material tint reads (${tints.length})`);
    log.push(`theme:contrast: every CSS material fill reads (${cssFills.length})`);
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
