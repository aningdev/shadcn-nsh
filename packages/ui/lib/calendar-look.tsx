import type { StyleProp, TextStyle, ViewStyle } from "nsh";
// The calendar's look: a day's cell, the time row's well, its segments and the presets column,
// shared by the calendar, the date picker and the time field.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
import { platform, Text } from "nsh";

import {
  buttonCorner,
  CAPSULE_RADIUS,
  colors,
  controlHeight,
  font,
  rounded,
  stroke,
  terminal,
} from "../../theme";
import { pressedClass } from "./feedback";
import { timeFieldClass } from "./field-look";
import { motionClass } from "./motion";
import { controlSize } from "./sizes";
import { joinClass } from "./utils";

const pointer = platform.desktop;

/** A day's cell side: the theme's `height.md`, so a square day is as tall as a control row. */
export const calendarCell = (): number => controlHeight.md;

/** The gap between the months of a calendar of two (shadcn's `gap-4`). */
export const calendarMonthGap = 16;

/**
 * The quiet fill of today, the hover, a range's band and the arrows' and
 * presets' hover (shadcn's `accent`): the text color at 8%, which stands
 * off the popup in both appearances as shadcn's does (the theme's `accent`
 * is all but the popup's own color in dark). The states are written whole:
 * Tailwind reads a class's name, not a template's.
 */
export const calendarQuietFill = "bg-foreground/8";

/** The quiet fill under the pointer, where the pointer is over a group. */
export const calendarQuietHover = "group-hover:bg-foreground/8";

/** The quiet fill under the pointer, where the item is the one hovered. */
const calendarQuietHoverEnabled = "enabled:hover:bg-foreground/8";

/** A step further than the quiet fill, while pressed. */
const calendarPressedActive = "enabled:active:bg-foreground/14";

/**
 * The calendar's parts, besides its popup: `itemClass` its items (pressed
 * at 70%, `group` for what they draw), `segmentClass` the time's segments
 * (filled while they have the keys), the popup's layout (`content`: the
 * presets beside the calendar with a pointer, above it on a phone), the
 * presets' column of ghost buttons or chips, the header's gap over the
 * weekdays (shadcn's `gap-4`), the calendar's padding (with the popup's,
 * shadcn's `p-3`), the time's row under a hairline, its well
 * (`timeFieldClass`, the number inputs'), the time's `:` in the muted
 * color, and `cell` / `monthGap`, a day's side and the gap between two
 * months. The terminal keeps its own grid.
 */
export const calendarLook = {
  get cell() {
    return calendarCell();
  },
  monthGap: calendarMonthGap,
  // `grow`: the header's arrows and toggles share out what their content leaves alike (the days' columns share the
  // width already), which keeps the title centered between the arrows at their ends.
  get itemClass(): string {
    return `group ${terminal ? "" : "grow "}${pressedClass()}`;
  },
  // A time segment's corner is its own small fixed geometry (a digit's mark inside the field's
  // well), not a theme tier.
  get segmentClass(): string {
    return `group rounded-[4px] ${pressedClass()} focus:bg-primary`;
  },
  // The preset's corners and edge are the theme's, read when the popup is drawn.
  get timeFieldClass(): string {
    return timeFieldClass();
  },
  content: terminal
    ? { flexDirection: "row" as const, gap: 10 }
    : pointer
      ? { flexDirection: "row" as const, gap: 6 }
      : { gap: 12 },
  get presets(): ViewStyle {
    if (terminal)
      return {
        gap: 2,
        minWidth: 110,
        paddingEnd: 10,
        borderEndWidth: stroke.hairline,
        borderColor: colors.border,
      };
    // With a pointer a column of small ghost buttons beside the calendar, its first level with the header, parted
    // from the calendar by a hairline that holds in dark too.
    return pointer
      ? {
          gap: 2,
          paddingTop: 8,
          paddingEnd: 8,
          borderEndWidth: stroke.hairline,
          borderColor: colors.line,
        }
      : { flexDirection: "row", flexWrap: "wrap", gap: 6 };
  },
  get preset() {
    // A ghost button beside the calendar: a control row with a pointer or in the terminal, a
    // phone's 34-point chip with its hairline. A least height with its own padding, rather than a
    // set one: a preset with a `description` grows by its second line, and a one-line preset keeps
    // the row's size.
    if (terminal || pointer)
      return {
        minHeight: controlHeight.md,
        paddingVertical: 4,
        paddingHorizontal: terminal ? 8 : 10,
        ...rounded(buttonCorner("default")),
        justifyContent: "center" as const,
        // No type role has this size: a preset's 13 in both tiers.
        fontSize: 13,
        color: colors.foreground,
      };
    return {
      minHeight: 34,
      paddingVertical: 6,
      paddingHorizontal: 12,
      ...rounded(CAPSULE_RADIUS),
      borderWidth: stroke.hairline,
      borderColor: colors.border,
      justifyContent: "center" as const,
      // No type role has this size: a preset's 14 on a touch screen.
      fontSize: 14,
      color: colors.foreground,
    };
  },
  get presetDescription(): TextStyle {
    return {
      fontSize: font.size("caption"),
      color: colors.mutedForeground,
      numberOfLines: 1,
    };
  },
  get presetClass(): string {
    return terminal
      ? `enabled:hover:bg-accent ${pressedClass()}`
      : `${motionClass("colors")} ${calendarQuietHoverEnabled} ${calendarPressedActive}`;
  },
  // density: the gallery's calendar — its header 12 points over the grid with a pointer and 8 on
  // touch, the grid 6 in from the popup's edge with a pointer and flush on touch.
  header: { marginBottom: terminal ? 4 : pointer ? 12 : 8 },
  calendar: terminal ? { padding: 4 } : pointer ? { padding: 6 } : {},
  get time(): ViewStyle {
    if (terminal)
      return {
        gap: 10,
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: stroke.hairline,
        borderColor: colors.border,
        paddingHorizontal: 4,
      };
    // Under the calendar's last week, as far from the hairline as the calendar's padding is from the popup's edge.
    return {
      gap: 10,
      marginTop: pointer ? 6 : 12,
      paddingTop: 12,
      borderTopWidth: stroke.hairline,
      borderColor: colors.line,
      // density: the gallery's 6 points beside and under the time row with a pointer; a touch sheet keeps none.
      ...(pointer ? { paddingHorizontal: 6, paddingBottom: 6 } : {}),
    };
  },
  get separator() {
    // Tight to the digits, as a time input's: the segments' padding is the room on each side.
    return terminal
      ? { color: colors.faint, fontSize: controlSize.label }
      : { color: colors.mutedForeground, fontSize: controlSize.label, marginHorizontal: -1 };
  },
};

/**
 * A time segment's digits or AM / PM (`renderSegment`), in the color on
 * the fill while it has the keys (`group-focus:`), so moving between the
 * segments draws nothing.
 */
export function TimeSegment(props: {
  label: string;
  /** Tailwind classes on the digits, after its own. */
  class?: string;
  /** Tailwind classes toggled on the digits. */
  classList?: Record<string, boolean | null | undefined>;
  /** Over the digits' look. `style` wins over `class`. */
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text
      class={joinClass("text-foreground group-focus:text-primary-foreground", props.class)}
      classList={props.classList}
      style={[
        {
          paddingHorizontal: terminal ? 3 : 2,
          fontSize: controlSize.label,
          fontVariant: ["tabular-nums"],
        },
        props.style ?? null,
      ]}
    >
      {props.label}
    </Text>
  );
}
