/**
 * The demo adapter's own looks, built from the theme's roles.
 *
 * A demo is a real app: it draws its own scaffold — page width, rows, cards, a field's edge — over
 * the component library's public parts, the way a user's app does, rather than reaching into
 * `nsh/ui`'s `lib/`. Colours come from the theme only.
 */
import {
  colors,
  cornerCurve,
  font,
  metrics,
  rounded,
  shape,
  stroke,
  surface,
  surfaceBorderWidth,
  terminal,
  TERMINAL_COLUMN,
  TERMINAL_ROW,
  type ResolvedControlMap,
} from "@shadcn-nsh/theme";
import { computed, windowSize, type ViewStyle } from "nsh";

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
