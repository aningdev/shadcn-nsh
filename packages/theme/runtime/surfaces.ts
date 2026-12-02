/**
 * Elevation, the semantic surface layers, the edge shadows they draw, and resolved faces.
 *
 * Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
 */
import type { BackdropMaterial, MacOsBackdrop, ViewStyle, WindowsBackdropMaterial } from "nsh";
import { reduceMotion } from "nsh";

import { resolveSurfaceEffect, type ResolvedSurfaceEffect } from "../effects";
import { resolveMaterial, type ResolvedMaterial } from "../materials";
import type {
  ElevationScale,
  FaceExpr,
  Mode,
  ModeOrFlat,
  ShadowExpr,
  ShadowPart,
  SurfaceLayer,
  SurfaceRole,
  SurfaceSpec,
} from "../schema";
import { colors, resolveColor, resolveTokenAliases } from "./colors";
import { stroke } from "./metrics";
import { activeSpec, cache, isDark, readMode, terminal } from "./state";

/** Default hairline edge width in points used by rail/knob edge shadow helpers. */
export const EDGE_WIDTH = 1;

export type ElevationLevel = "sm" | "md" | "lg" | "xl";

/** Active appearance shadow scale. */
export function elevationScale(): ElevationScale {
  const m = cache();
  if (m.scale === undefined) {
    const scale = activeSpec().elevation;
    m.scale = isDark() ? scale.dark : scale.light;
  }
  return m.scale;
}

/** Single shadow step (`sm | md | lg | xl`), or `"none"`. */
export function elevation(level: ElevationLevel): string {
  const m = cache();
  const cached = m.elevations.get(level);
  if (cached !== undefined) return cached;
  const value = elevationScale()[level] ?? "none";
  m.elevations.set(level, value);
  return value;
}

export function resolveShadow(shadow: ShadowExpr | undefined): string | undefined {
  if (shadow === undefined) return undefined;
  if (shadow === null) return "none";
  if (typeof shadow === "string") {
    if (shadow in elevationScale()) {
      return elevationScale()[shadow as ShadowPart] ?? "none";
    }
    return resolveTokenAliases(shadow);
  }
  const scale = elevationScale();
  const parts = shadow
    .map((part) => scale[part])
    .filter((s): s is string => typeof s === "string" && s.length > 0);
  return parts.length > 0 ? parts.join(", ") : "none";
}

export interface PlatformMaterialProps {
  readonly ios?: { backdropMaterial: BackdropMaterial };
  readonly windows?: { backdrop: { material: WindowsBackdropMaterial } };
  readonly macos?: { readonly backdrop: MacOsBackdrop };
  readonly android?: { elevation?: number };
}

export interface ResolvedSurface {
  readonly style: ViewStyle;
  readonly ink: string;
  readonly platformProps: PlatformMaterialProps;
  /** GPU surface shader, or `null` in the terminal, under reduced motion, or when the layer asks for none. */
  readonly effect: ResolvedSurfaceEffect | null;
}

function backdropFilterFor(resolved: ResolvedMaterial): string {
  const blur = `blur(${resolved.blur}px)`;
  if (resolved.saturate === undefined) return blur;
  return `${blur} saturate(${Math.round(resolved.saturate * 100)}%)`;
}

export function compileSurfaceLayer(layer: SurfaceLayer): ResolvedSurface {
  const m = cache();
  const cached = m.layers.get(layer);
  if (cached !== undefined) return cached;
  const out = compileSurfaceLayer0(layer);
  m.layers.set(layer, out);
  return out;
}

export type InsetLine = { x: number; y: number; color: string; inset: true };

/**
 * The 1-point inset lines a layer's `borderTop` / `borderBottom` draw. NSH draws no corner arcs on a
 * view whose sides differ in border color, so a side is never a border color of its own: it is a
 * line along that side, inside the `border` all round. A side equal to `border` (or transparent, which
 * draws nothing) adds no line. A layer with no `border` has no base to differ from: each stated
 * side is a line.
 */
export function edgeLines(layer: SurfaceLayer): InsetLine[] {
  const border = resolveColor(layer.border);
  const lines: InsetLine[] = [];
  const side = (expr: SurfaceLayer["borderTop"], y: number) => {
    const color = resolveColor(expr);
    if (color === null || color === "transparent" || color === border) return;
    lines.push({ x: 0, y, color, inset: true });
  };
  side(layer.borderTop, 1);
  side(layer.borderBottom, -1);
  return lines;
}

const lineText = (l: InsetLine) => `inset ${l.x}px ${l.y}px 0 0 ${l.color}`;

/** `lines` over `shadow`: the array form when it can be, the string form over a string shadow. */
export function withLines(
  lines: readonly InsetLine[],
  shadow: ViewStyle["boxShadow"],
): ViewStyle["boxShadow"] {
  if (lines.length === 0) return shadow;
  if (shadow === undefined || shadow === "none") return [...lines];
  if (typeof shadow === "string") return [...lines.map(lineText), shadow].join(", ");
  return [...lines, ...shadow];
}

interface CompileOptions {
  /** Draw the bevel: a top or bottom side in a color other than the border. Default `true`. */
  readonly edges?: boolean;
  /** Draw the elevation: the layer's shadow and Android elevation. Default `true`. */
  readonly elevation?: boolean;
}

function compileSurfaceLayer0(layer: SurfaceLayer, options: CompileOptions = {}): ResolvedSurface {
  const { edges = true, elevation = true } = options;
  const style: ViewStyle = {};
  const bg = resolveColor(layer.background);
  if (bg !== null) style.backgroundColor = bg;
  if (layer.gradient) style.backgroundImage = resolveTokenAliases(layer.gradient);
  const boxShadow = elevation ? resolveShadow(layer.shadow) : undefined;
  if (boxShadow !== undefined) style.boxShadow = boxShadow;
  const border = resolveColor(layer.border);
  if (border !== null) style.borderColor = border;
  // One border color all round; a top or bottom side that differs is an inset line inside it.
  if (edges) {
    const lines = edgeLines(layer);
    if (lines.length > 0) style.boxShadow = withLines(lines, style.boxShadow);
  }

  const resolved = layer.material ? resolveMaterial(layer.material) : undefined;
  // A string is a hand-written filter. `null` clears an inherited one and still lets a material
  // generate `blur()` / `saturate()`. `undefined` does the same when a material is present.
  if (typeof layer.backdropFilter === "string") {
    style.backdropFilter = layer.backdropFilter;
  } else if (resolved) {
    style.backdropFilter = backdropFilterFor(resolved);
  }
  // The layer's fill is its one colour on every backend: `backgroundColor` is drawn under the native
  // glass, and the glass keeps the system's own tint. Passing the fill as `glassTintColor` as well
  // applies it twice on iOS, which honours the tint's alpha.
  if (resolved?.glassEffect !== undefined) style.glassEffect = resolved.glassEffect;
  if (resolved?.specular) {
    const specColor = resolveColor(resolved.specular);
    if (specColor) {
      const highlight = `inset 0 1px 0 ${specColor}`;
      const existing = style.boxShadow;
      if (typeof existing === "string" && existing !== "none") {
        style.boxShadow = `${highlight}, ${resolveTokenAliases(existing)}`;
      } else if (Array.isArray(existing)) {
        style.boxShadow = [{ x: 0, y: 1, color: specColor, inset: true }, ...existing];
      } else {
        style.boxShadow = highlight;
      }
    }
  }

  const ink = resolveColor(layer.foreground) ?? colors.foreground;
  const platformProps: PlatformMaterialProps = {
    ...(resolved?.props.ios ? { ios: resolved.props.ios } : {}),
    ...(resolved?.props.windows ? { windows: resolved.props.windows } : {}),
    ...(resolved?.props.macos ? { macos: resolved.props.macos } : {}),
    ...(elevation && typeof layer.elevation === "number"
      ? { android: { elevation: layer.elevation } }
      : {}),
  };
  const effect =
    terminal || reduceMotion()
      ? null
      : resolveSurfaceEffect(layer.effect, isDark() ? "dark" : "light");

  return { style, ink, platformProps, effect };
}

export function mergeSurfaceSpec(spec: SurfaceSpec): SurfaceLayer {
  const m = cache();
  const cached = m.merged.get(spec);
  if (cached !== undefined) return cached;
  const mode: Mode = isDark() ? "dark" : "light";
  const merged = { ...spec, ...spec[mode] };
  m.merged.set(spec, merged);
  return merged;
}

/** Resolve one named semantic surface (`card`, `raised`, `inset`, `overlay`, `modal`, `inverse`, `glass`, `accent`, `fill`, ...). */
export function surface(role: SurfaceRole): ResolvedSurface {
  const m = cache();
  const cached = m.surfaces.get(role);
  if (cached !== undefined) return cached;
  const out = compileSurfaceLayer(mergeSurfaceSpec(activeSpec().surfaces[role]));
  m.surfaces.set(role, out);
  return out;
}

/**
 * A surface's body: its fill, edge, corner and material without the elevation that lifts it (its
 * shadow and Android elevation; a material's own highlight stays). What a palette laid inline on a
 * page wears (`Command`), while the dialog or popover that floats it wears `surface(role)` whole,
 * so the shadow is drawn once.
 */
export function surfaceBody(role: SurfaceRole): ResolvedSurface {
  const m = cache();
  const cached = m.bodies.get(role);
  if (cached !== undefined) return cached;
  const out = compileSurfaceLayer0(mergeSurfaceSpec(activeSpec().surfaces[role]), {
    elevation: false,
  });
  m.bodies.set(role, out);
  return out;
}

/**
 * A surface's shadow alone: its own shadow and highlight, without the lines its `borderTop` /
 * `borderBottom` draw. What a control rests in as its shade (`field.shade`, `button.shade`, ...).
 */
export function surfaceShadow(role: SurfaceRole): ViewStyle["boxShadow"] {
  const m = cache();
  if (m.shadows.has(role)) return m.shadows.get(role);
  const out = compileSurfaceLayer0(mergeSurfaceSpec(activeSpec().surfaces[role]), {
    edges: false,
  }).style.boxShadow;
  m.shadows.set(role, out);
  return out;
}

/** Whether a surface draws a bevel: a top or bottom side in a color other than its `border`. */
export function surfaceHasEdgeLine(role: SurfaceRole): boolean {
  const m = cache();
  const cached = m.edgeFlags.get(role);
  if (cached !== undefined) return cached;
  const out = edgeLines(mergeSurfaceSpec(activeSpec().surfaces[role])).length > 0;
  m.edgeFlags.set(role, out);
  return out;
}

/**
 * Whether a surface asks for a material: its fill shows what is behind it through a glass or a blur.
 * The terminal draws no material, so no surface is translucent there.
 */
export function surfaceIsTranslucent(role: SurfaceRole): boolean {
  const m = cache();
  const cached = m.translucentFlags.get(role);
  if (cached !== undefined) return cached;
  const out = !terminal && mergeSurfaceSpec(activeSpec().surfaces[role]).material != null;
  m.translucentFlags.set(role, out);
  return out;
}

/** Width in points for a surface border (`0` when `"transparent"` or absent, else `stroke.hairline`). */
export function surfaceBorderWidth(borderColor: string | undefined): number {
  return !borderColor || borderColor === "transparent" ? 0 : stroke.hairline;
}

/** Resolved progress/slider run gradient + fallback solid background. */
export function fillStyle(): ViewStyle {
  const fill = surface("fill").style;
  if (fill.backgroundImage) {
    return fill.backgroundColor
      ? { backgroundColor: fill.backgroundColor, backgroundImage: fill.backgroundImage }
      : { backgroundImage: fill.backgroundImage };
  }
  if (typeof fill.backgroundColor !== "string") return {};
  return {
    backgroundImage: `linear-gradient(180deg, ${fill.backgroundColor} 0%, ${fill.backgroundColor} 100%)`,
  };
}

function edgeShadow(
  borderColor: string | undefined,
  boxShadow: string | undefined,
  width: number,
  inset: boolean,
): string {
  const line =
    borderColor && borderColor !== "transparent"
      ? `${inset ? "inset " : ""}0 0 0 ${width}px ${borderColor}`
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

/** Hairline inset shadow line inside a rail's own `boxShadow`. */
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
    };
  }
  const color = resolveColor(expr);
  if (color === null) return null;
  return { kind: "color", style: { backgroundColor: color }, color };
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

/** An edge's stroke: `borderColor`, and the bevel's inset lines (`boxShadow`) where a surface edge has them. */
export function resolveEdge(expr: FaceExpr): { borderColor: string; lines: InsetLine[] } | null {
  if (typeof expr === "object" && "surface" in expr) {
    const layer = mergeSurfaceSpec(activeSpec().surfaces[expr.surface]);
    const lines = edgeLines(layer);
    return { borderColor: resolveColor(layer.border) ?? "transparent", lines };
  }
  const color = resolveColor(expr);
  return color === null ? null : { borderColor: color, lines: [] };
}
