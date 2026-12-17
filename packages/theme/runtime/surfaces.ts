/**
 * Elevation, the semantic surface layers, the edge shadows they draw, and resolved faces.
 *
 * Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
 */
import type { BackdropMaterial, MacOsBackdrop, ViewStyle, WindowsProps } from "nsh";
import { platform } from "nsh";

import { parseCssColorToRgba } from "../effects";
import { resolveMaterialPreset, rgbCss } from "../material-resolve";
import { fallbackOf, isPresetMaterial } from "../materials";
import type {
  AnyColorKey,
  ControlsSpec,
  ElevationScale,
  FaceExpr,
  MaterialSpec,
  ModeOrFlat,
  ShadowExpr,
  ShadowPart,
  SheenSpec,
  SurfaceLayer,
  SurfaceRole,
  SurfaceSpec,
} from "../schema";
import { colors, resolveColor, resolveTokenAliases } from "./colors";
import { snapStroke, stroke } from "./metrics";
import { activeSpec, activeTheme, cache, isDark, readMode, terminal } from "./state";

/** Default edge width in points for the track/thumb edge shadow helpers: one point, on whole device pixels. */
export const EDGE_WIDTH = 1;

/** Where a material surface is drawn: in a view, a popup, or an inline slot. */
export type MaterialHost = "view" | "popup" | "slot";

/** How a material surface draws: system glass, native material, CSS blur, or its opaque fill. */
export type MaterialMode = "glass" | "native" | "css" | "opaque";

/** Extra context of `materialMode`: the role restricts glass to `chrome` and `glass`, and the terminal draws none. */
export interface MaterialModeOptions {
  readonly role?: SurfaceRole;
  readonly terminal?: boolean;
}

/** Whether the OS version draws NSH `glassEffect`: iOS/macOS 26+, Android 13+ (API 33). An absent version counts as current. */
function supportsGlassEffect(platformOs: string, version: string): boolean {
  if (platformOs !== "ios" && platformOs !== "macos" && platformOs !== "android") return false;
  const major = Number.parseInt(version, 10);
  if (!Number.isFinite(major) || major <= 0) return true;
  return platformOs === "android" ? major >= 33 : major >= 26;
}

/**
 * The one ladder deciding how a surface material draws, top-down, stopping at the first hit:
 *
 * 1. `glass`: `spec.glass` is set (and the role is `chrome` or `glass`) and the platform draws
 *    `glassEffect` (iOS/macOS 26+, Android 13+).
 * 2. `native`: iOS `backdropMaterial`; macOS view/popup backdrop (popup `behindWindow`); Windows
 *    popup Acrylic. (An iOS popup has no native popup props, so it falls to `css`.)
 * 3. `css`: web, Linux, and a Windows non-window-level view.
 * 4. `opaque`: nested in another material, terminal, Android <= 12, macOS slot, Windows
 *    window-level/slot, and anything else.
 *
 * `windowLevel` is true for a surface on the window frame itself (`chrome`), with no app content
 * beneath it.
 */
export function materialMode(
  platformOs: string,
  version: string,
  host: MaterialHost = "view",
  nested = false,
  windowLevel = false,
  spec: MaterialSpec | null | undefined = null,
  options: MaterialModeOptions = {},
): MaterialMode {
  if (nested || options.terminal || spec == null) return "opaque";
  if (isPresetMaterial(spec)) {
    const base = materialMode(
      platformOs,
      version,
      host,
      nested,
      windowLevel,
      { blur: "regular" },
      options,
    );
    return base === "opaque" ? "opaque" : "css";
  }
  const role = options.role;
  const glassAllowed = role === undefined || role === "chrome" || role === "glass";
  if (spec.glass !== undefined && glassAllowed && supportsGlassEffect(platformOs, version)) {
    return "glass";
  }
  switch (platformOs) {
    case "ios":
      return host === "popup" ? "css" : "native";
    case "macos":
      return host === "slot" ? "opaque" : "native";
    case "android":
      return "opaque";
    case "windows":
      if (host === "popup") return "native";
      return host === "view" && !windowLevel ? "css" : "opaque";
    case "web":
    case "linux":
      return "css";
    default:
      return "opaque";
  }
}

/** Active appearance shadow scale. */
function elevationScale(): ElevationScale {
  const m = cache();
  if (m.scale === undefined) {
    const scale = activeSpec().elevation;
    m.scale = isDark() ? scale.dark : scale.light;
  }
  return m.scale;
}

export function resolveShadow(shadow: ShadowExpr | undefined): string | undefined {
  if (shadow === undefined) return undefined;
  if (shadow === null) return "none";
  if (typeof shadow === "string") {
    if (shadow in elevationScale()) {
      return resolveTokenAliases(elevationScale()[shadow as ShadowPart] ?? "none");
    }
    return resolveTokenAliases(shadow);
  }
  const scale = elevationScale();
  const parts = shadow
    .map((part) => scale[part])
    .filter((s): s is string => typeof s === "string" && s.length > 0)
    .map((s) => resolveTokenAliases(s));
  return parts.length > 0 ? parts.join(", ") : "none";
}

export interface PlatformMaterialProps {
  ios?: { backdropMaterial: BackdropMaterial };
  macos?: { backdrop: MacOsBackdrop };
  windows?: WindowsProps;
  android?: { elevation?: number };
}

export interface ResolvedSurface {
  /**
   * The standalone style of the surface: a single-channel view stays visible without platform
   * material props (native/glass fall back to the layer's opaque background). Read
   * `materialStyle` when the view also carries the platform material props (`SurfaceFrame`,
   * `hostMaterial`, `popupMaterial`).
   */
  readonly style: ViewStyle;
  /**
   * The style of the material itself: under native/glass it is the bare material (tint when the
   * theme gives one, nothing otherwise), while `style` paints the standalone opaque fallback.
   */
  readonly materialStyle: ViewStyle;
  readonly ink: string;
  readonly platformProps: PlatformMaterialProps;
  /**
   * The semantic role the surface was resolved for (`surface(role)`, `surfaceBody(role)`); absent for
   * a layer resolved from a spec alone (`control("tabs").indicator`).
   */
  readonly role?: SurfaceRole;
  /** The material this layer declares, resolved for the active appearance; `null` when it declares none. */
  readonly material: MaterialSpec | null;
  /** How the material draws in this host, or `"opaque"` when there is no material to draw. */
  readonly materialMode: MaterialMode;
}

function macosMaterialName(
  role: SurfaceRole | undefined,
  host: MaterialHost,
): NonNullable<MacOsBackdrop["material"]> {
  return role === "chrome"
    ? "sidebar"
    : role === "overlay"
      ? host === "popup"
        ? "menu"
        : "popover"
      : role === "modal"
        ? "sheet"
        : role === "hint"
          ? "toolTip"
          : role === "glass"
            ? "hudWindow"
            : "popover";
}

function macosMaterial(role: SurfaceRole | undefined, host: MaterialHost): MacOsBackdrop {
  const behindWindow = host === "popup" || role === "chrome";
  return {
    material: macosMaterialName(role, host),
    blending: behindWindow ? "behindWindow" : "withinWindow",
    // A popup window is not the key window, so its backdrop must be asked to draw active; a
    // window-level chrome follows the window's own active state.
    ...(host === "popup" ? { state: "active" as const } : {}),
  };
}

const px = (n: number): string => (n === 0 ? "0" : `${n}px`);

/** A sheen entry as an inset `boxShadow` part: `inset 0 1px 0 <color>`. */
function sheenShadow(sheen: SheenSpec, color: string): string {
  const spread = sheen.spread ? ` ${px(sheen.spread)}` : "";
  return `inset ${px(sheen.x ?? 0)} ${px(sheen.y)} ${px(sheen.blur)}${spread} ${color}`;
}

export function compileSurfaceLayer(
  layer: SurfaceLayer,
  options: CompileOptions = {},
): ResolvedSurface {
  const m = cache();
  const key = `${options.host ?? "view"}|${options.nested ? "1" : "0"}`;
  let variants = m.layers.get(layer);
  if (variants === undefined) {
    variants = new Map();
    m.layers.set(layer, variants);
  }
  const cached = variants.get(key);
  if (cached !== undefined) return cached;
  const out = compileSurfaceLayer0(layer, options);
  variants.set(key, out);
  return out;
}

/** The sides whose stroke differs from `border`, as the border colors that draw them. */
export type EdgeSides = {
  readonly borderTopColor?: string;
  readonly borderBottomColor?: string;
};

/**
 * The sides a layer states apart from `border`, as border colors. A side equal to `border` (or
 * transparent, which draws nothing) is left out.
 */
export function edgeSides(layer: SurfaceLayer): EdgeSides {
  const border = resolveColor(layer.border);
  const out: { borderTopColor?: string; borderBottomColor?: string } = {};
  const side = (expr: SurfaceLayer["borderTop"], key: "borderTopColor" | "borderBottomColor") => {
    const color = resolveColor(expr);
    if (color === null || color === "transparent" || color === border) return;
    out[key] = color;
  };
  side(layer.borderTop, "borderTopColor");
  side(layer.borderBottom, "borderBottomColor");
  return out;
}

interface CompileOptions {
  /** Draw the bevel: a top or bottom side in a color other than the border. Default `true`. */
  readonly sides?: boolean;
  /** Draw the elevation (shadow). Default `true`. */
  readonly elevation?: boolean;
  /** The role's own ink, read where the layer states none. Default `foreground`. */
  readonly ink?: AnyColorKey;
  /** The semantic role being compiled, when compiled for one. */
  readonly role?: SurfaceRole;
  /** Host the material draws in. Default `view`. */
  readonly host?: MaterialHost;
  /** Whether this layer sits inside another glass surface. Default `false`. */
  readonly nested?: boolean;
}

/**
 * The ink each role's content wears where the layer states no `foreground`: a card's text is the
 * card's ink, a floating face's text the popover's.
 */
const ROLE_INK: Partial<Record<SurfaceRole, AnyColorKey>> = {
  card: "card-foreground",
  overlay: "popover-foreground",
};

function compileSurfaceLayer0(layer: SurfaceLayer, options: CompileOptions = {}): ResolvedSurface {
  const { sides = true, elevation = true, role, host = "view", nested = false } = options;
  const style: ViewStyle = {};
  const material = layer.material ?? null;
  const mode: MaterialMode = materialMode(
    platform.os,
    platform.version,
    host,
    nested,
    role === "chrome",
    material,
    { role, terminal },
  );

  const scheme = isDark() ? "dark" : "light";
  const presetName =
    material === null || mode === "opaque"
      ? undefined
      : isPresetMaterial(material)
        ? material.preset
        : mode === "css"
          ? (material.fallback ?? fallbackOf(material.blur))
          : undefined;
  const preset =
    presetName === undefined
      ? undefined
      : role !== undefined
        ? resolveMaterialPreset(activeTheme(), scheme, presetName, role)
        : resolveMaterialPreset(activeTheme(), scheme, presetName, undefined, layer);

  if (preset !== undefined) {
    if (preset.underlay !== undefined) {
      // The role background sits under the preset face: a gradient draws straight over it; a
      // solid fill becomes the top background layer so its alpha still composites over the underlay.
      style.backgroundColor = rgbCss(preset.underlay);
      if (preset.gradient !== undefined) {
        style.backgroundImage =
          preset.fill !== undefined
            ? `linear-gradient(${rgbCss(preset.fill)}, ${rgbCss(preset.fill)}), ${preset.gradient}`
            : preset.gradient;
      } else if (preset.fill !== undefined) {
        style.backgroundImage = `linear-gradient(${rgbCss(preset.fill)}, ${rgbCss(preset.fill)})`;
      }
    } else {
      if (preset.fill !== undefined) style.backgroundColor = rgbCss(preset.fill);
      if (preset.gradient !== undefined) style.backgroundImage = preset.gradient;
    }
    const filters: string[] = [];
    if (preset.recipe.blur > 0) filters.push(`blur(${preset.recipe.blur}px)`);
    if (preset.recipe.saturate !== undefined) {
      filters.push(`saturate(${Math.round(preset.recipe.saturate * 100)}%)`);
    }
    if (filters.length > 0) style.backdropFilter = filters.join(" ");
    if (preset.edge !== undefined) style.borderColor = rgbCss(preset.edge);
  } else if (material !== null && (mode === "glass" || mode === "native")) {
    if (!isPresetMaterial(material) && material.tint !== undefined) {
      const tintColor = resolveColor(material.tint);
      if (tintColor !== null) {
        const [r, g, b, own] = parseCssColorToRgba(tintColor, 1);
        style.backgroundColor = `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${own})`;
      }
    }
  } else {
    const bg = resolveColor(layer.background);
    if (bg !== null) style.backgroundColor = bg;
  }
  if (preset === undefined && layer.gradient) {
    style.backgroundImage = resolveTokenAliases(layer.gradient);
  }
  const boxShadow = elevation ? resolveShadow(layer.shadow) : undefined;
  if (boxShadow !== undefined) style.boxShadow = boxShadow;
  if (preset === undefined || preset.edge === undefined) {
    const border = resolveColor(layer.border);
    if (border !== null) style.borderColor = border;
  }
  if (sides) Object.assign(style, edgeSides(layer));

  const platformProps: PlatformMaterialProps = {};
  if (elevation && typeof layer.elevation === "number") {
    platformProps.android = { elevation: layer.elevation };
  }
  if (material !== null && mode === "glass") {
    if (!isPresetMaterial(material)) {
      style.glassEffect = material.glass;
      if (material.tint !== undefined) {
        const tint = resolveColor(material.tint);
        if (tint !== null) style.glassTintColor = tint;
      }
    }
  } else if (material !== null && mode === "native") {
    if (!isPresetMaterial(material)) {
      switch (platform.os) {
        case "ios":
          platformProps.ios = { backdropMaterial: material.blur };
          break;
        case "macos":
          platformProps.macos = {
            backdrop: macosMaterial(role, host),
          };
          break;
        case "windows":
          platformProps.windows = { backdrop: { material: "blur" } };
          break;
      }
    }
  }

  // Inner light.
  const sheens = [...(layer.sheen ?? []), ...(preset?.sheen ?? [])];
  const lights = sheens.flatMap((s) => {
    const color = resolveColor(s.color);
    return color ? [{ s, color }] : [];
  });
  if (lights.length > 0) {
    const highlight = lights.map(({ s, color }) => sheenShadow(s, color)).join(", ");
    const existing = style.boxShadow;
    if (typeof existing === "string" && existing !== "none") {
      style.boxShadow = `${highlight}, ${resolveTokenAliases(existing)}`;
    } else {
      style.boxShadow = highlight;
    }
  }

  const presetInk = preset?.ownInk ? rgbCss(preset.ink) : undefined;
  const ink =
    presetInk ?? resolveColor(layer.foreground) ?? resolveColor(options.ink) ?? colors.foreground;
  const materialStyle: ViewStyle = style;
  const standaloneStyle: ViewStyle =
    material !== null && (mode === "glass" || mode === "native")
      ? { ...style, backgroundColor: resolveColor(layer.background) ?? colors.background }
      : style;
  return {
    style: standaloneStyle,
    materialStyle,
    ink,
    platformProps,
    material,
    materialMode: mode,
  };
}

export function mergeSurfaceSpec(spec: SurfaceSpec): SurfaceLayer {
  const m = cache();
  const cached = m.merged.get(spec);
  if (cached !== undefined) return cached;
  const mode = isDark() ? "dark" : "light";
  const merged = { ...spec, ...spec[mode] };
  m.merged.set(spec, merged);
  return merged;
}

/** Options of `surface(role, options)`. */
export interface SurfaceOptions {
  /** Where the surface is drawn. Default `view`. */
  readonly host?: MaterialHost;
  /** Whether the surface sits inside another glass surface. Default `false`. */
  readonly nested?: boolean;
}

function surfaceKey(role: SurfaceRole, options?: SurfaceOptions): string {
  return `${role}|${options?.host ?? "view"}|${options?.nested ? "1" : "0"}`;
}

/** Resolve one named semantic surface (`card`, `raised`, `inset`, `overlay`, `modal`, `hint`, `glass`, `primary`, ...). */
export function surface(role: SurfaceRole, options?: SurfaceOptions): ResolvedSurface {
  const m = cache();
  const key = surfaceKey(role, options);
  const cached = m.surfaces.get(key);
  if (cached !== undefined) return cached;
  const out: ResolvedSurface = {
    ...compileSurfaceLayer0(mergeSurfaceSpec(activeSpec().surfaces[role]), {
      ink: ROLE_INK[role],
      role,
      host: options?.host ?? "view",
      nested: options?.nested ?? false,
    }),
    role,
  };
  m.surfaces.set(key, out);
  return out;
}

/**
 * A surface's body: its fill, edge, corner and glass without the elevation that lifts it (its
 * shadow; a glass sheen stays). What a palette laid inline on a page wears (`Command`), while the
 * dialog or popover that floats it wears `surface(role)` whole, so the shadow is drawn once.
 */
export function surfaceBody(role: SurfaceRole, options?: SurfaceOptions): ResolvedSurface {
  const m = cache();
  const key = surfaceKey(role, options);
  const cached = m.bodies.get(key);
  if (cached !== undefined) return cached;
  const out: ResolvedSurface = {
    ...compileSurfaceLayer0(mergeSurfaceSpec(activeSpec().surfaces[role]), {
      elevation: false,
      ink: ROLE_INK[role],
      role,
      host: options?.host ?? "view",
      nested: options?.nested ?? false,
    }),
    role,
  };
  m.bodies.set(key, out);
  return out;
}

/**
 * A surface's shadow alone: its own shadow and highlight, without the sides its `borderTop` /
 * `borderBottom` draw. What a control rests in as its shade (`field.shade`, `button.shade`, ...).
 */
export function surfaceShadow(role: SurfaceRole): ViewStyle["boxShadow"] {
  const m = cache();
  if (m.shadows.has(role)) return m.shadows.get(role);
  const out = compileSurfaceLayer0(mergeSurfaceSpec(activeSpec().surfaces[role]), {
    sides: false,
  }).style.boxShadow;
  m.shadows.set(role, out);
  return out;
}

/** Whether a surface draws a bevel: a top or bottom side in a color other than its `border`. */
export function surfaceHasEdgeLine(role: SurfaceRole): boolean {
  const m = cache();
  const cached = m.edgeFlags.get(role);
  if (cached !== undefined) return cached;
  const out = Object.keys(edgeSides(mergeSurfaceSpec(activeSpec().surfaces[role]))).length > 0;
  m.edgeFlags.set(role, out);
  return out;
}

/**
 * Whether a surface draws a translucent glass: its decided mode is not `opaque`. The terminal draws
 * no glass, so no surface is translucent there.
 */
export function surfaceIsTranslucent(role: SurfaceRole, options?: SurfaceOptions): boolean {
  const m = cache();
  const key = surfaceKey(role, options);
  const cached = m.translucentFlags.get(key);
  if (cached !== undefined) return cached;
  const layer = mergeSurfaceSpec(activeSpec().surfaces[role]);
  const material = layer.material ?? null;
  const out =
    !terminal &&
    material !== null &&
    materialMode(
      platform.os,
      platform.version,
      options?.host ?? "view",
      options?.nested ?? false,
      role === "chrome",
      material,
      { role },
    ) !== "opaque";
  m.translucentFlags.set(key, out);
  return out;
}

/** Width in points for a surface border (`0` when `"transparent"` or absent, else `stroke.hairline`). */
export function surfaceBorderWidth(borderColor: string | undefined): number {
  return !borderColor || borderColor === "transparent" ? 0 : stroke.hairline;
}

/** A resolved slider/progress fill: its gradient, edge and inner highlight, and the style that paints them. */
export interface ResolvedFill {
  /** The resolved background gradient; `null` when the surface states no fill. */
  readonly gradient: string | null;
  /** The resolved edge colour; `null` when the theme draws no edge. */
  readonly edge: string | null;
  /** The resolved inner highlight shadow; `null` when the theme draws none. */
  readonly highlight: string | null;
  /** The fill's style: its gradient (and background), edge width/colour and inner highlight. */
  readonly style: ViewStyle;
}

/** Resolve the `fill` recipe: `gradient: null` keeps the primary surface's own fill. */
export function resolveFill(f: ControlsSpec["fill"]): ResolvedFill {
  const primary = surface("primary").style;
  const fallback =
    primary.backgroundImage ??
    (typeof primary.backgroundColor === "string"
      ? `linear-gradient(180deg, ${primary.backgroundColor} 0%, ${primary.backgroundColor} 100%)`
      : null);
  const written = readMode(f.gradient);
  const gradient = written === null ? fallback : resolveTokenAliases(written);
  // Keep the primary surface's background colour under a surface gradient, as `surface().style` had it.
  const background =
    written === null && primary.backgroundImage && typeof primary.backgroundColor === "string"
      ? primary.backgroundColor
      : undefined;
  const edge = resolveColor(readMode(f.edge));
  const highlightSpec = readMode(f.highlight);
  const highlight = highlightSpec === "none" ? null : (resolveShadow(highlightSpec) ?? null);
  return {
    gradient,
    edge,
    highlight,
    style: {
      ...(background === undefined ? {} : { backgroundColor: background }),
      ...(gradient === null ? {} : { backgroundImage: gradient }),
      ...(edge === null ? { borderWidth: 0 } : { borderWidth: stroke.control, borderColor: edge }),
      ...(highlight === null ? {} : { boxShadow: highlight }),
    },
  };
}

/** Resolved progress/slider run fill, from the active theme's `fill` recipe. */
export function fillStyle(): ViewStyle {
  return resolveFill(activeSpec().controls.fill).style;
}

function edgeShadow(
  borderColor: string | undefined,
  boxShadow: string | undefined,
  width: number,
  inset: boolean,
): string {
  const line =
    borderColor && borderColor !== "transparent"
      ? `${inset ? "inset " : ""}0 0 0 ${snapStroke(width)}px ${borderColor}`
      : undefined;
  const shade = boxShadow && boxShadow !== "none" ? boxShadow : undefined;
  const parts = [line, shade].filter((p): p is string => p !== undefined);
  return parts.length === 0 ? "none" : parts.join(", ");
}

export function optionalEdgeShadow(
  borderColor: string | undefined,
  boxShadow: string | undefined,
  width: number,
): string | undefined {
  const resolved = edgeShadow(borderColor, boxShadow, width, true);
  return resolved === "none" ? undefined : resolved;
}

/** Hairline inset shadow line inside a track's own `boxShadow`. */
export function insetEdge(
  borderColor: string | undefined,
  boxShadow: string | undefined,
  width = EDGE_WIDTH,
): string {
  return edgeShadow(borderColor, boxShadow, width, true);
}

/** Hairline outer shadow line around a handle's `boxShadow`. */
export function outerEdge(
  borderColor: string | undefined,
  boxShadow: string | undefined,
  width = EDGE_WIDTH,
): string {
  return edgeShadow(borderColor, boxShadow, width, false);
}

/** Resolved face for a control slot (`style` when surface or color, plus resolved `backgroundColor` & `borderColor` & `ink`). */
export interface ResolvedFace {
  readonly kind: "surface" | "color";
  readonly style: ViewStyle;
  readonly color: string;
  readonly borderColor?: string;
  readonly ink?: string;
  /** Native material props, `{}` for a plain color. */
  readonly platformProps: PlatformMaterialProps;
  /** The resolved surface a `{ surface }` face names, else `null`. */
  readonly surface: ResolvedSurface | null;
}

export function resolveFaceExpr(expr: FaceExpr | "none" | null | undefined): ResolvedFace | null {
  if (expr === undefined || expr === null || expr === "none") return null;
  if (typeof expr === "object" && "surface" in expr) {
    const s = surface(expr.surface);
    return {
      kind: "surface",
      style: s.style,
      color: (s.style.backgroundColor as string | undefined) ?? "transparent",
      borderColor: s.style.borderColor as string | undefined,
      ink: s.ink,
      platformProps: s.platformProps,
      surface: s,
    };
  }
  const color = resolveColor(expr);
  if (color === null) return null;
  return {
    kind: "color",
    style: { backgroundColor: color },
    color,
    platformProps: {},
    surface: null,
  };
}

/** A face's fill alone (`{ surface }` takes that surface's background). */
function resolveFaceFill(expr: FaceExpr | "none" | null | undefined): string | null {
  return resolveFaceExpr(expr)?.color ?? null;
}

/**
 * A face expression's fill as a CSS color, at the active appearance: `{ surface }` takes the
 * surface's background, `"none"` and `null` are `null`.
 */
export function faceColor(expr: ModeOrFlat<FaceExpr | "none">): string | null {
  return resolveFaceFill(readMode(expr));
}

/** An edge's stroke: its `borderColor` and the sides a surface states apart from it. */
export function resolveEdge(expr: FaceExpr): ({ borderColor: string } & EdgeSides) | null {
  if (typeof expr === "object" && "surface" in expr) {
    const layer = mergeSurfaceSpec(activeSpec().surfaces[expr.surface]);
    return { borderColor: resolveColor(layer.border) ?? "transparent", ...edgeSides(layer) };
  }
  const color = resolveColor(expr);
  return color === null ? null : { borderColor: color };
}
