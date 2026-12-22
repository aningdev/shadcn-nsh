/**
 * The demo adapter's own looks, built from the theme's roles.
 *
 * A demo is a real app: it draws its own scaffold — page width, rows, cards, a field's edge — over
 * the component library's public parts, the way a user's app does, rather than reaching into
 * `nsh/ui`'s `lib/`. Colours come from the theme only.
 */
import {
  colors,
  font,
  metrics,
  motion as themeMotion,
  rounded,
  shape,
  stroke,
  surfaceBorderWidth,
  terminal,
  TERMINAL_COLUMN,
  TERMINAL_ROW,
  type Timing,
  resolveSurface,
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
  const card = resolveSurface({ role: "card" });
  return {
    backgroundColor: card.style.backgroundColor,
    ...rounded(shape.container),
    borderWidth: surfaceBorderWidth(card.style.borderColor as string | undefined),
    borderColor: card.style.borderColor,
    boxShadow: card.style.boxShadow,
    ...(o?.padded ? { padding: density.pad } : {}),
  };
}

/**
 * A theme motion role as a class for a node that takes only classes: `transition-<property>
 * duration-[…] ease-…`, off under reduced motion. A named curve has no CSS spelling, so it falls
 * back to `ease-out`, as a spring is not expressible in a class either.
 */
export function motionClass(property = "all", timing: Timing = themeMotion.instant): string {
  const curve = timing.timingFunction;
  const ease = Array.isArray(curve) ? `ease-[cubic-bezier(${curve.join(",")})]` : "ease-out";
  return `transition-${property} duration-[${timing.duration}ms] ${ease} motion-reduce:transition-none`;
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
