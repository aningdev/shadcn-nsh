/**
 * The 14 control recipes, resolved from the active spec by a typed resolver per slot.
 *
 * Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
 */
import type { ViewStyle } from "nsh";

import type { ColorExpr, ControlsSpec, ModeOrFlat, SlotSize, TrackSpec } from "../schema";
import { colors, resolveColor, resolveTokenAliases, tints } from "./colors";
import { buttonCorner, resolveCorner, shape, snapStroke, stroke } from "./metrics";
import { activeSpec, cache, readMode, readTiered } from "./state";
import {
  compileSurfaceLayer,
  type EdgeSides,
  faceColor,
  mergeSurfaceSpec,
  optionalEdgeShadow,
  resolveEdge,
  resolveFaceExpr,
  resolveShadow,
  type ResolvedFace,
  type ResolvedSurface,
  surfaceShadow,
} from "./surfaces";

/** A track as a component draws it: its parts, and the style that paints them. */
export interface ResolvedTrack {
  /** The fill; `null`, none. */
  readonly face: string | null;
  /** The edge's colour; `null`, none. */
  readonly edge: string | null;
  readonly corner: number;
  /**
   * The fill, the edge and the shade, each only when the theme draws it: a part a theme writes
   * `"none"` sets no style, so a component spreads this and adds only its own geometry.
   */
  readonly style: ViewStyle;
}

/** One reading for every track (`tabs.track`, `toolbar.track`). */
function resolveTrack(t: TrackSpec): ResolvedTrack {
  const face = faceColor(t.face);
  const edge = t.edge === "none" ? null : resolveColor(t.edge);
  const shadow = t.shade === "none" ? undefined : surfaceShadow(t.shade);
  return {
    face,
    edge,
    corner: resolveCorner(t.corner),
    style: {
      ...(face === null ? {} : { backgroundColor: face }),
      ...(edge === null ? { borderWidth: 0 } : { borderWidth: stroke.control, borderColor: edge }),
      ...(shadow === undefined ? {} : { boxShadow: shadow }),
    },
  };
}

function resolveBoxSize(
  raw: SlotSize | { readonly pointer: SlotSize; readonly touch: SlotSize },
  fallback?: readonly [number, number],
): readonly [number, number] {
  const val = readTiered(raw);
  if (val === "same") {
    if (!fallback) throw new Error("`same` size requires a resting thumb size");
    return fallback;
  }
  return typeof val === "number" ? [val, val] : val;
}

/**
 * A color expression as a Tailwind arbitrary color, so the class itself names the active
 * palette's color. The resolver already applies the theme's tint alpha and aliases, and its
 * result is read from the token table, so switching the palette re-tints every row that wears it.
 * Underscores stand in for the spaces an arbitrary class cannot hold.
 */
function paintClass(
  color: ModeOrFlat<ColorExpr>,
  variant: "bg" | "border",
  state: "focus" | "hover",
): string {
  const resolved = resolveColor(color) ?? colors.brand;
  return `${state}:${variant}-[color:${resolved.replace(/\s+/g, "_")}]`;
}

/**
 * A resolved stroke color as a Tailwind arbitrary border class: every resolved value is a color
 * the class can name, a palette token's value and an `oklch()` literal alike. `null` draws
 * `transparent`. Underscores stand in for the spaces an arbitrary class cannot hold.
 */
function edgeClass(color: string | null, side: "all" | "bottom"): string {
  if (color === null) return side === "bottom" ? "border-b-transparent" : "border-transparent";
  const utility = side === "bottom" ? "border-b" : "border";
  return `${utility}-[color:${color.replace(/\s+/g, "_")}]`;
}

/** Resolved edge width and stroke color; `color: null` draws no edge. */
export interface ResolvedEdge {
  readonly width: number;
  readonly color: string | null;
}

/** The choice's edge in both states: the disabled box states its own or draws none. */
export interface ResolvedChoiceEdge extends ResolvedEdge {
  readonly disabledColor: string | null;
}

/** The switch's edge: one color, a width per state. */
export interface ResolvedSwitchEdge {
  readonly off: number;
  readonly on: number;
  readonly color: string | null;
}

/**
 * Strongly typed reactive reader for every control group in `controls` (`docs/theme.md`).
 */
export function control<K extends keyof ResolvedControlMap>(name: K): ResolvedControlMap[K] {
  const m = cache();
  const cached = m.controls[name];
  if (cached !== undefined) return cached;
  const out = RESOLVERS[name](activeSpec().controls);
  m.controls[name] = out;
  return out;
}

type ResolverMap = {
  readonly [K in keyof ResolvedControlMap]: (controls: ControlsSpec) => ResolvedControlMap[K];
};

const RESOLVERS: ResolverMap = {
  button(c) {
    const b = c.button;
    const shadeStyle = b.shade === "none" ? "none" : (surfaceShadow(b.shade) ?? "none");
    const secFace = resolveFaceExpr(readMode(b.secondary.face));
    const secEdge = b.secondary.edge === "none" ? null : resolveEdge(b.secondary.edge);
    const outFace = resolveFaceExpr(readMode(b.outline.face));
    const outEdge = resolveEdge(b.outline.edge) ?? { borderColor: colors.border };
    const edgeStyle = (e: { borderColor: string } & EdgeSides): ViewStyle => ({ ...e });
    const selFace = resolveFaceExpr(b.selected.face);
    const desEdge = b.destructive.edge === "none" ? null : resolveColor(b.destructive.edge);
    return {
      corner: buttonCorner,
      shadow: shadeStyle,
      selected: {
        style: {
          borderColor: "transparent",
          boxShadow: "none",
          ...(selFace?.style ?? {}),
        } satisfies ViewStyle,
        ink: resolveColor(b.selected.ink) ?? colors.primaryForeground,
        face: selFace,
      },
      secondary: {
        style: {
          ...(secFace?.style ?? {}),
          ...(secEdge ? edgeStyle(secEdge) : { borderColor: "transparent" }),
          boxShadow: shadeStyle,
        } satisfies ViewStyle,
        face: secFace,
      },
      outline: { face: outFace?.color ?? null, resolvedFace: outFace, edge: edgeStyle(outEdge) },
      outlineEdge: outEdge.borderColor,
      destructive: {
        edge: desEdge,
        style: {
          backgroundColor: tints.destructive,
          borderColor: desEdge ?? "transparent",
          ...(b.shade === "none" ? {} : { boxShadow: shadeStyle }),
        } satisfies ViewStyle,
        ink: colors.destructive,
      },
    };
  },
  badge(c) {
    const f = c.badge.field;
    return {
      corner: resolveCorner(c.badge.corner),
      field: {
        corner: resolveCorner(f.corner),
        ground: resolveColor(f.ground),
        edge: resolveColor(f.edge),
      },
    };
  },
  field(c) {
    const f = c.field;
    const edges = f.edge.sides ? ("all" as const) : ("bottom" as const);
    const sideColor = edges === "all" ? (resolveColor(f.edge.color) ?? colors.input) : null;
    const bottomColor = resolveColor(f.edge.bottom) ?? colors.input;
    return {
      trigger: f.trigger,
      edges,
      width: stroke.control,
      radius: shape.control,
      // Structural rule: underline fields always have flat bottom corners (0).
      bottomRadius: edges === "bottom" ? 0 : shape.control,
      sideColor,
      sideClass: edgeClass(sideColor, "all"),
      bottomColor,
      bottomClass: edgeClass(bottomColor, "bottom"),
      ground: resolveColor(f.ground) ?? colors.card,
      hoverGround: resolveColor(f.hover.ground),
      focusGround: resolveColor(f.focus.ground),
      shadow: f.shade === "none" ? "none" : (surfaceShadow(f.shade) ?? "none"),
      focusLine: f.focus.line,
      focusWidth: f.focus.width,
      focusUsesRing: f.focus.color === "ring",
    };
  },
  choice(c) {
    const ch = c.choice;
    const size = readTiered(ch.size);
    const box = readTiered(ch.box);
    const corner = resolveCorner(readTiered(ch.corner));
    const edgeColor = resolveColor(ch.edge.color);
    // An edge the theme leaves out is the enabled one; `"none"` is a disabled box with no edge.
    const disabledColor =
      ch.edge.disabled === undefined ? edgeColor : resolveColor(ch.edge.disabled);
    const checkedFace = resolveFaceExpr(ch.checked.face);
    const radioCheckedFace = resolveFaceExpr(ch.radioChecked.face);
    return {
      size,
      box,
      corner,
      cell: resolveCorner(ch.cell),
      face: faceColor(ch.face),
      shadow: ch.shade === "none" ? "none" : (surfaceShadow(ch.shade) ?? "none"),
      edge: {
        width: edgeColor === null ? 0 : snapStroke(readTiered(ch.edge.width)),
        color: edgeColor,
        disabledColor,
      },
      checkedStyle: checkedFace?.style ?? null,
      radioCheckedStyle: radioCheckedFace?.style ?? null,
    };
  },
  dot(c) {
    const dot = c.dot;
    const edgeColor = dot.edge === undefined ? null : resolveColor(dot.edge.color);
    const inset = readTiered(dot.inset);
    const hover = readTiered(dot.hover ?? dot.inset);
    const pressed = readTiered(dot.pressed ?? dot.inset);
    return {
      inset,
      hover,
      pressed,
      // The dot a host of this container draws: the container less twice each ring, floored at 0.
      dot(container: number) {
        const size = (ring: number) => Math.max(0, container - 2 * ring);
        return { size: size(inset), hover: size(hover), pressed: size(pressed) };
      },
      edge:
        dot.edge === undefined || edgeColor === null
          ? null
          : { width: snapStroke(readTiered(dot.edge.width)), color: edgeColor },
      color: dot.color === undefined ? null : resolveColor(dot.color),
    };
  },
  switch(c) {
    const sw = c.switch;
    const track = readTiered(sw.track);
    const smallTrack = readTiered(sw.small.track);
    const smallThumb = resolveBoxSize(sw.small.thumb);
    const thumb = resolveBoxSize(sw.thumb.size);
    const thumbOn = resolveBoxSize(sw.thumb.on, thumb);
    const thumbPressed = resolveBoxSize(sw.thumb.pressed, thumb);
    const thumbHover = resolveBoxSize(sw.thumb.hover ?? "same", thumb);
    const shadow = resolveShadow(sw.thumb.shadow);
    const thumbFace = (checked: boolean) =>
      resolveFaceExpr(
        readMode(
          checked && sw.thumb.checkedBackground ? sw.thumb.checkedBackground : sw.thumb.background,
        ),
      );
    const buildThumbStyle = (checked: boolean): ViewStyle => {
      const face = thumbFace(checked);
      const bg = face?.color ?? null;
      const border = resolveColor(
        checked && sw.thumb.checkedBorder ? sw.thumb.checkedBorder : sw.thumb.border,
      );
      const grad =
        checked && sw.thumb.checkedGradient !== undefined
          ? sw.thumb.checkedGradient
          : sw.thumb.gradient;
      const resolvedGrad = readMode(grad ?? null);
      return {
        ...(bg !== null ? { backgroundColor: bg } : {}),
        ...(border !== null ? { borderColor: border } : {}),
        backgroundImage: resolvedGrad ? resolveTokenAliases(resolvedGrad) : "none",
        ...(shadow !== undefined ? { boxShadow: shadow } : {}),
      };
    };
    const offFace = thumbFace(false);
    const onFace = thumbFace(true);
    const offStyle = buildThumbStyle(false);
    const onStyle = buildThumbStyle(true);
    return {
      width: track[0],
      height: track[1],
      smallWidth: smallTrack[0],
      smallHeight: smallTrack[1],
      trackOffFace: faceColor(sw.trackOffFace) ?? colors.muted,
      edge: {
        off: snapStroke(readTiered(sw.edge.off)),
        on: snapStroke(readTiered(sw.edge.on)),
        color: sw.edge.color === "none" ? null : resolveColor(sw.edge.color),
      },
      thumbWidth: thumb[0],
      thumbHeight: thumb[1],
      thumbSmallWidth: smallThumb[0],
      thumbSmallHeight: smallThumb[1],
      thumbOnWidth: thumbOn[0],
      thumbOnHeight: thumbOn[1],
      thumbPressedWidth: thumbPressed[0],
      thumbPressedHeight: thumbPressed[1],
      thumbHoverWidth: thumbHover[0],
      thumbHoverHeight: thumbHover[1],
      thumbPressedOpacity: sw.thumb.pressedOpacity ?? 1,
      thumbStyle: (checked: boolean): ViewStyle => (checked ? onStyle : offStyle),
      thumbFace: (checked: boolean): ResolvedFace | null => (checked ? onFace : offFace),
    };
  },
  track(c) {
    const r = c.track;
    const grooveColor = faceColor(r.face) ?? colors.muted;
    const shadeShadow = r.shade === "none" ? "none" : (surfaceShadow(r.shade) ?? "none");
    const edgeColor = r.edge.color === "none" ? null : resolveColor(r.edge.color);
    return {
      face: grooveColor,
      shadow: optionalEdgeShadow(
        edgeColor ?? undefined,
        typeof shadeShadow === "string" ? shadeShadow : undefined,
        readTiered(r.edge.width),
      ),
      hasShade: r.shade !== "none",
    };
  },
  slider(c) {
    const sl = c.slider;
    const thumb = resolveBoxSize(sl.thumb.size);
    const pressed = resolveBoxSize(sl.thumb.pressed, thumb);
    const grad = readMode(sl.thumb.gradient ?? null);
    const border = resolveColor(sl.thumb.border);
    const shadow = resolveShadow(sl.thumb.shadow);
    const face = resolveFaceExpr(readMode(sl.thumb.background));
    const pressedFace =
      sl.thumb.pressedBackground === undefined
        ? null
        : resolveFaceExpr(readMode(sl.thumb.pressedBackground));
    return {
      track: readTiered(sl.track),
      band: readTiered(sl.band),
      thumbWidth: thumb[0],
      thumbHeight: thumb[1],
      thumbPressedWidth: pressed[0],
      thumbPressedHeight: pressed[1],
      thumbPressedOpacity: sl.thumb.pressedOpacity ?? 1,
      thumbStyle: {
        backgroundColor: face?.color ?? colors.card,
        ...(grad ? { backgroundImage: resolveTokenAliases(grad) } : {}),
        borderColor: border ?? "transparent",
        ...(shadow !== undefined ? { boxShadow: shadow } : {}),
      } satisfies ViewStyle,
      thumbFace: face,
      thumbPressedBackground: pressedFace?.color ?? null,
      hasThumbEdge: border !== null && border !== "transparent",
      thumbEdgeColor: border,
      thumbShadow: shadow,
    };
  },
  progress(c) {
    return { height: c.progress.height };
  },
  spinner(c) {
    return { trackOpacity: c.spinner.trackOpacity };
  },
  popup(c) {
    return { corner: resolveCorner(c.popup.corner) };
  },
  list(c) {
    const bgCls = paintClass(c.list.item.highlight, "bg", "focus");
    const edge = c.list.item.edge;
    const edgeCls = edge === "none" ? null : paintClass(edge, "border", "focus");
    const hover = resolveColor(c.list.item.hover) ?? colors.accent;
    return {
      highlightClass: (withEdge = true) => (withEdge && edgeCls ? `${edgeCls} ` : "") + bgCls,
      hoverClass: paintClass(c.list.item.hover, "bg", "hover"),
      hover,
    };
  },
  tabs(c) {
    return {
      track: resolveTrack(c.tabs.track),
      indicator: compileSurfaceLayer(mergeSurfaceSpec(c.tabs.indicator)),
      selectedWeight:
        c.tabs.selectedWeight === undefined ? null : readTiered(c.tabs.selectedWeight),
    };
  },
  toolbar(c) {
    return { track: resolveTrack(c.toolbar.track) };
  },
  well(c) {
    return { edge: c.well.edge === "none" ? null : resolveColor(c.well.edge) };
  },
};

export interface ResolvedControlMap {
  button: {
    readonly corner: (size: "sm" | "default" | "lg") => number;
    readonly shadow: ViewStyle["boxShadow"];
    readonly selected: {
      readonly style: ViewStyle;
      readonly ink: string;
      readonly face: ResolvedFace | null;
    };
    readonly secondary: { readonly style: ViewStyle; readonly face: ResolvedFace | null };
    /** The outline button's own face (`null` bare), full resolved face, and its whole edge, bevel included. */
    readonly outline: {
      readonly face: string | null;
      readonly resolvedFace: ResolvedFace | null;
      readonly edge: ViewStyle;
    };
    /** The outline edge's side color, for a rule or a frame drawn beside outline buttons. */
    readonly outlineEdge: string;
    readonly destructive: {
      readonly edge: string | null;
      readonly style: ViewStyle;
      readonly ink: string;
    };
  };
  badge: {
    readonly corner: number;
    /** A badge inside a field: its corner, and its ground and edge (`null` none). */
    readonly field: {
      readonly corner: number;
      readonly ground: string | null;
      readonly edge: string | null;
    };
  };
  field: {
    readonly trigger: "field" | "button";
    readonly edges: "all" | "bottom";
    readonly width: number;
    readonly radius: number;
    readonly bottomRadius: number;
    readonly sideColor: string | null;
    readonly sideClass: string;
    readonly bottomColor: string;
    readonly bottomClass: string;
    readonly ground: string;
    /** The ground under the pointer and with the keys; `null` keeps `ground`. */
    readonly hoverGround: string | null;
    readonly focusGround: string | null;
    /** The inner shadow of the surface `field.shade` names (`"none"` without one). */
    readonly shadow: ViewStyle["boxShadow"];
    readonly focusLine: boolean;
    readonly focusWidth: number;
    readonly focusUsesRing: boolean;
  };
  choice: {
    readonly size: number;
    readonly box: number;
    readonly corner: number;
    /** A grid cell's corner (a calendar's day); `"full"` resolves past half any cell. */
    readonly cell: number;
    readonly face: string | null;
    /** The inner shadow of the surface `choice.shade` names (`"none"` without one). */
    readonly shadow: ViewStyle["boxShadow"];
    readonly edge: ResolvedChoiceEdge;
    readonly checkedStyle: ViewStyle | null;
    readonly radioCheckedStyle: ViewStyle | null;
  };
  dot: {
    /** The ring between a host's container and the dot at rest. */
    readonly inset: number;
    /** The ring under the pointer. Equals `inset` when the theme sets no hover ring. */
    readonly hover: number;
    /** The ring while pressed. Equals `inset` when the theme sets no pressed ring. */
    readonly pressed: number;
    /**
     * The dot a host of this container draws: the container less twice each ring, in each state.
     * A radio and a progress step pass `choice.size`; a slider passes its thumb's size.
     */
    readonly dot: (container: number) => {
      readonly size: number;
      readonly hover: number;
      readonly pressed: number;
    };
    /** The stroke inside the dot (`null` draws none). */
    readonly edge: { readonly width: number; readonly color: string } | null;
    /** The slider thumb's inner dot (`null` leaves the thumb one disc). */
    readonly color: string | null;
  };
  switch: {
    readonly width: number;
    readonly height: number;
    readonly smallWidth: number;
    readonly smallHeight: number;
    readonly trackOffFace: string;
    readonly edge: ResolvedSwitchEdge;
    readonly thumbWidth: number;
    readonly thumbHeight: number;
    readonly thumbSmallWidth: number;
    readonly thumbSmallHeight: number;
    readonly thumbOnWidth: number;
    readonly thumbOnHeight: number;
    readonly thumbPressedWidth: number;
    readonly thumbPressedHeight: number;
    /** The thumb under the pointer; equals the resting thumb when the theme sets none. */
    readonly thumbHoverWidth: number;
    readonly thumbHoverHeight: number;
    /** The thumb's opacity while held (1: it stays opaque). */
    readonly thumbPressedOpacity: number;
    readonly thumbStyle: (checked: boolean) => ViewStyle;
    /** The thumb's resolved face (platform props and GPU effect of a `{ surface }` fill), or `null` when it has none. */
    readonly thumbFace: (checked: boolean) => ResolvedFace | null;
  };
  track: {
    /** The groove's unfilled fill. */
    readonly face: string;
    /** The groove's edge and shaded inner shadow; `undefined` when it has neither. */
    readonly shadow: string | undefined;
    /** Whether the groove rests in a surface (`track.shade` is not `"none"`). */
    readonly hasShade: boolean;
  };
  slider: {
    /** The groove's thickness. */
    readonly track: number;
    readonly band: number;
    readonly thumbWidth: number;
    readonly thumbHeight: number;
    readonly thumbPressedWidth: number;
    readonly thumbPressedHeight: number;
    /** The thumb's opacity while dragged (1: it stays opaque). */
    readonly thumbPressedOpacity: number;
    readonly thumbStyle: ViewStyle;
    /** The thumb's resolved face (platform props and GPU effect of a `{ surface }` fill), or `null`. */
    readonly thumbFace: ResolvedFace | null;
    /** The thumb's fill while dragged, or `null` to keep `thumbStyle`'s. */
    readonly thumbPressedBackground: string | null;
    readonly hasThumbEdge: boolean;
    readonly thumbEdgeColor: string | null;
    readonly thumbShadow: string | undefined;
  };
  progress: {
    readonly height: number;
  };
  spinner: { readonly trackOpacity: number };
  popup: { readonly corner: number };
  list: {
    readonly highlightClass: (withEdge?: boolean) => string;
    /** Pointer-over wash (`list.item.hover`), defaulting to the accent token. */
    readonly hoverClass: string;
    /** The same wash as a color, for a row that paints it inline. */
    readonly hover: string;
  };
  tabs: {
    readonly track: ResolvedTrack;
    /** The selected tab's plate, resolved as a surface is. */
    readonly indicator: ResolvedSurface;
    /** The selected label's weight; `null`, the `label` weight. */
    readonly selectedWeight: number | null;
  };
  toolbar: { readonly track: ResolvedTrack };
  well: { readonly edge: string | null };
}
