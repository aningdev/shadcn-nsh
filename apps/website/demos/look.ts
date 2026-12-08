/**
 * The demo adapter's own looks, built from the theme's roles.
 *
 * A demo is a real app: it draws its own scaffold — page width, rows, cards, a field's edge — over
 * the component library's public parts, the way a user's app does, rather than reaching into
 * `nsh/ui`'s `lib/`. Colours come from the theme only.
 */
import {
  buttonCorner,
  colors,
  control,
  cornerCurve,
  feedback,
  font,
  metrics,
  motion as themeMotion,
  rounded,
  shape,
  stroke,
  surface,
  surfaceBorderWidth,
  terminal,
  TERMINAL_COLUMN,
  TERMINAL_GAP,
  TERMINAL_ROW,
  type ResolvedControlMap,
  type Timing,
} from "@shadcn-nsh/theme";
import type { TextStyle, ViewStyle } from "nsh";
import { computed, windowSize } from "nsh";

/** Theme scales the demos draw with: the text sizes, the row heights, the padding and the gaps a
 * list's rows take. */
export const density = {
  get title(): number {
    return font.size("title");
  },
  get note(): number {
    return font.size("detail");
  },
  get body(): number {
    return font.size("body");
  },
  get row(): number {
    return metrics.height.lg;
  },
  get pad(): number {
    return metrics.density.pad;
  },
  get gap(): number {
    return metrics.density.gap;
  },
};

const terminalSizes = {
  row: TERMINAL_ROW,
  padding: 0,
  gap: TERMINAL_COLUMN,
  label: 14,
  detail: 12,
  control: 3 * TERMINAL_COLUMN,
  check: 12,
  tabs: TERMINAL_ROW,
  line: TERMINAL_ROW,
  clear: 2 * TERMINAL_COLUMN,
};

/** A control's own box: the row it sits in, its padding and gap, its label, its glyph, a checkbox,
 * a tab, a one-line value and a clear button — the theme's sizes, the terminal's fixed cells. */
export const controlSize = {
  get row(): number {
    return terminal ? terminalSizes.row : metrics.height.lg;
  },
  get padding(): number {
    return terminal ? terminalSizes.padding : metrics.control.padding;
  },
  get gap(): number {
    return terminal ? terminalSizes.gap : metrics.control.gap;
  },
  get label(): number {
    return terminal ? terminalSizes.label : font.size("label");
  },
  get detail(): number {
    return terminal ? terminalSizes.detail : font.size("detail");
  },
  get control(): number {
    return terminal ? terminalSizes.control : metrics.icon.md;
  },
  get check(): number {
    return terminal ? terminalSizes.check : metrics.icon.sm;
  },
  get tabs(): number {
    return terminal ? terminalSizes.tabs : metrics.height.md;
  },
  get line(): number {
    return terminal ? terminalSizes.line : metrics.height.lg;
  },
  get clear(): number {
    return terminal ? terminalSizes.clear : metrics.icon.md;
  },
};

/** The width under which a window is treated as narrow: 600 points. */
const NARROW = 600;

const narrow = computed(() => !terminal && windowSize().width < NARROW);

/** Whether the window is narrow (under 600 points) and not a terminal. */
export function narrowWindow(): boolean {
  return narrow();
}

/** The spacing a list's items take: the inset that keeps a hover band off the popup's edge, the
 * padding beside its labels and the bleed above its first and below its last. */
export const itemSpacing = {
  get inset(): number {
    return terminal ? 0 : metrics.item.inset;
  },
  get pad(): number {
    return terminal ? TERMINAL_COLUMN : metrics.item.pad;
  },
  get bleed(): number {
    return terminal ? 0 : metrics.item.bleed;
  },
};

/** A block's card: the theme's card surface as the section background, its rounded container
 * corners, the hairline and shadow it carries. Padded (the demo default) or bare, for a card whose
 * body is a list of rows that take the card's own padding.
 *
 * In the terminal it is a hairline box, one row above and below and two columns beside. */
export function sectionSurface(o?: { padded?: boolean }): ViewStyle {
  if (terminal) {
    return {
      borderWidth: stroke.hairline,
      borderColor: colors.border,
      paddingVertical: TERMINAL_ROW - 1,
      paddingHorizontal: 2 * TERMINAL_COLUMN - 1,
    };
  }
  const card = surface("card");
  return {
    backgroundColor: card.style.backgroundColor,
    ...rounded(shape.container),
    borderWidth: surfaceBorderWidth(card.style.borderColor as string | undefined),
    borderColor: card.style.borderColor,
    boxShadow: card.style.boxShadow,
    ...(o?.padded ? { padding: density.pad } : {}),
  };
}

/** A field's look, with the terminal's own rule. */
type FieldLook = ResolvedControlMap["field"];

function fieldDrawn(field: FieldLook): FieldLook {
  if (!terminal) return field;
  return {
    ...field,
    edges: "all",
    width: stroke.control,
    radius: shape.control,
    bottomRadius: shape.control,
    sideColor: colors.input,
    bottomColor: colors.input,
    hoverGround: null,
    focusGround: null,
  };
}

/** The corner radii that draw a field's edge: all four when its top and bottom corners match,
 * otherwise each one, from the theme's control corner. */
export function fieldCorners(field: FieldLook) {
  const look = fieldDrawn(field);
  if (look.radius === look.bottomRadius) {
    return { borderRadius: look.radius, ...cornerCurve };
  }
  return {
    borderTopLeftRadius: look.radius,
    borderTopRightRadius: look.radius,
    borderBottomLeftRadius: look.bottomRadius,
    borderBottomRightRadius: look.bottomRadius,
    ...cornerCurve,
  };
}

/** Which widths of a field's box the edge draws: none, its bottom alone, or all four. */
export function fieldEdgeWidths(field: FieldLook): ViewStyle {
  const look = fieldDrawn(field);
  const width = look.width;
  if (width === 0) return { borderWidth: 0 };
  if (look.edges === "bottom") {
    return { borderTopWidth: 0, borderLeftWidth: 0, borderRightWidth: 0, borderBottomWidth: width };
  }
  return { borderWidth: width };
}

/** The shadow or inset shading under an edge, or nothing. */
function fieldShade(shade?: ViewStyle["boxShadow"]): ViewStyle {
  return shade === undefined || shade === "none" ? {} : { boxShadow: shade };
}

/** A field's edge at rest: its colour — the sides', and the bottom's when the theme draws the two
 * differently — with the shading under it. The terminal draws all four in the input colour. */
export function fieldRestEdge(field: FieldLook, shade?: ViewStyle["boxShadow"]): ViewStyle {
  const look = fieldDrawn(field);
  if (look.width === 0) return fieldShade(shade);
  const side = look.sideColor ?? look.bottomColor;
  if (side === look.bottomColor) {
    return { borderColor: side, ...fieldShade(shade) };
  }
  return { borderColor: side, borderBottomColor: look.bottomColor, ...fieldShade(shade) };
}

/** A value, or a function reading it where the look is applied (a signal). */
type Live<T> = T | (() => T);

/** `v`, read where it is applied: the value itself, or what its accessor returns then. */
const read = <T>(v: Live<T> | undefined): T | undefined =>
  typeof v === "function" ? (v as () => T)() : v;

/** How far a row's hover fill reaches past its content on each side: none in the terminal. */
/** How far a row's hover fill bleeds past its column on both sides, and where its hairline starts. */
export const rowBleed = terminal ? 0 : 8;

/** Options of `listRow`. */
export interface ListRowOptions {
  /** The first row of its list: no divider above it, so no room for one. */
  first?: boolean;
  /** More room before the content (a child row under a "Select all"). */
  start?: number;
  /** No hover; dimmed. Pass the same value to the control's `disabled`. */
  disabled?: Live<boolean | undefined>;
  /** More style (`flexDirection: "row-reverse"` for a control at the trailing edge), over the row's. */
  style?: Live<ViewStyle | undefined>;
}

/** The props `listRow` gives a pressable row. */
export interface ListRowLook {
  readonly style: ViewStyle;
  readonly hoverStyle: ViewStyle | undefined;
  readonly activeStyle: ViewStyle;
  readonly focusVisibleStyle: ViewStyle;
  readonly disabledStyle: ViewStyle;
}

/**
 * A row that is a control (a `Switch`, `Checkbox`, `RadioGroupItem` or an accordion's trigger, its
 * label included): spread it (`<Checkbox {...listRow()}>`). At least `controlSize.row` high, its
 * items on one line; the theme's `accent` fills it under the pointer, `rowBleed` past the content
 * on both sides, so put rows on a padded surface (`sectionSurface({ padded: true })`). Pressed it
 * dims, keyboard focus is `feedback.focusRing()`, disabled it dims and takes no hover.
 */
export function listRow(o?: ListRowOptions): ListRowLook {
  return {
    get style(): ViewStyle {
      return {
        minHeight: controlSize.row,
        flexDirection: "row",
        alignItems: "center",
        gap: controlSize.gap,
        paddingVertical: controlSize.padding,
        paddingTop: controlSize.padding + (o?.first || terminal ? 0 : 1),
        marginHorizontal: -rowBleed,
        paddingStart: rowBleed + (o?.start ?? 0),
        paddingEnd: rowBleed,
        ...rounded(shape.control),
        ...(read(o?.style) ?? {}),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      return read(o?.disabled) ? undefined : { backgroundColor: colors.accent };
    },
    get activeStyle(): ViewStyle {
      return { opacity: feedback.passive.pressedOpacity };
    },
    get focusVisibleStyle(): ViewStyle {
      return feedback.focusRing();
    },
    get disabledStyle(): ViewStyle {
      return { opacity: feedback.disabled.contentOpacity };
    },
  };
}

/**
 * A theme motion role as a class for a node that takes only classes: `transition-<property>
 * duration-[…] ease-…`, off under reduced motion. A named curve has no CSS spelling, so it falls
 * back to `ease-out`, as a spring is not expressible in a class either.
 */
export function motionClass(property = "all", timing: Timing = themeMotion.state): string {
  const curve = timing.timingFunction;
  const ease = Array.isArray(curve) ? `ease-[cubic-bezier(${curve.join(",")})]` : "ease-out";
  return `transition-${property} duration-[${timing.duration}ms] ${ease} motion-reduce:transition-none`;
}

/**
 * The track a toolbar or a toggle group sits in: a row (`vertical`: a column) on the theme's toolbar track fill (none in shadcn)
 * surface, inside a hairline, at the theme's control corners.
 */
export function toolbarTrack(o?: { vertical?: boolean }): ViewStyle {
  return {
    flexDirection: o?.vertical ? "column" : "row",
    alignItems: o?.vertical && terminal ? "flex-start" : "center",
    gap: terminal ? TERMINAL_GAP : 2,
    flexWrap: terminal && !o?.vertical ? "wrap" : undefined,
    padding: 3,
    ...rounded(shape.control),
    borderWidth: stroke.control,
    borderColor: colors.line,
    backgroundColor: control("toolbar").trackFace ?? "transparent",
  };
}

/**
 * A rule between two runs of a bar (`ToolbarSeparator`'s look, and the mark a `ToggleGroup` draws
 * where a `Toolbar`'s separator would be): a hairline 18 high between a row's tools, across a
 * column (`vertical`).
 */
export function toolbarRule(vertical = false): ViewStyle {
  return vertical
    ? {
        height: stroke.hairline,
        alignSelf: "stretch",
        marginVertical: 4,
        marginHorizontal: 6,
        backgroundColor: colors.line,
      }
    : { width: stroke.hairline, height: 18, marginHorizontal: 4, backgroundColor: colors.line };
}

/**
 * The type and ink of a control's own label, for the demos that draw it themselves (a mark's glyph,
 * a star): the theme's body text, the text color while the control is on and the muted one while
 * it is off — the same roles a `Toggle`'s or a `Button`'s label reads.
 */
export function labelInk(on: boolean | undefined): TextStyle {
  return {
    color: on ? colors.foreground : colors.mutedForeground,
    fontSize: font.size("body"),
    fontWeight: font.weight("label"),
  };
}

/**
 * The corners and the edge a control gives up to join the one beside it in a `ButtonGroup`: the
 * outer sides keep theirs, the sides that touch are squared, and each join keeps the edge before
 * it (shadcn's join). `orientation` is the group's; unset, a row.
 */
export function groupJoin(
  position: "first" | "middle" | "last",
  orientation: "horizontal" | "vertical" = "horizontal",
): ViewStyle {
  const before = position !== "first";
  const after = position !== "last";
  if (orientation === "horizontal") {
    return {
      ...(before
        ? { borderTopStartRadius: 0, borderBottomStartRadius: 0, borderStartWidth: 0 }
        : {}),
      ...(after ? { borderTopEndRadius: 0, borderBottomEndRadius: 0 } : {}),
    };
  }
  // A column clamps its outer corners to the container's, and drops the raised face's shade so
  // the seams stay clean; the button's own outer corners keep the theme's control corner.
  const cap = Math.min(buttonCorner("default"), shape.container);
  return {
    boxShadow: "none",
    ...(before
      ? { borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTopWidth: 0 }
      : { borderTopLeftRadius: cap, borderTopRightRadius: cap }),
    ...(after
      ? { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }
      : { borderBottomLeftRadius: cap, borderBottomRightRadius: cap }),
  };
}
