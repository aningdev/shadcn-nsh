// A calendar: the parts (`CalendarItem`, `TimeSegment`) and `Calendar` that wears the look in
// `lib/calendar-look`.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.

import type { StyleProp, TextStyle } from "nsh";
import { computed, platform, split, Text, View } from "nsh";
import {
  Calendar as BaseCalendar,
  type CalendarEntry,
  type CalendarProps as BaseCalendarProps,
} from "nsh/base";

import {
  buttonCorner,
  colors,
  control,
  cornerCurve,
  rounded,
  terminal,
  font,
  stroke,
} from "../theme";
import {
  calendarCell,
  calendarLook,
  calendarMonthGap,
  calendarQuietFill,
  calendarQuietHover,
} from "./lib/calendar-look";
import { disabledClass } from "./lib/feedback";
import { ChevronRight, Icon } from "./lib/icons";
import { motionClass } from "./lib/motion";
import { controlSize } from "./lib/sizes";
import { joinClass } from "./lib/utils";

/** Options of `CalendarItem`. */
export interface CalendarItemProps {
  item: CalendarEntry;
  /** Months side by side (`numberOfMonths`): each month's title over its month. */
  months?: number;
  /** The calendar's `firstDayOfWeek` (`0` Sunday, the default): a range's band rounds at its weeks' ends.
   * @default 0
   */
  firstDayOfWeek?: number;
}

/** `nsh/base`'s Calendar with `calendarLook` defaults. Every base prop passes through over the look's. */
export type CalendarProps = BaseCalendarProps;

/** A day as the calendar hands it over (`onSelect`, `renderItem`), from `nsh/base`. */
export type { CalendarEntry };

/** A calendar grid in the shared listbox calendar look. */
export function Calendar(props: CalendarProps) {
  const [, rest] = split(props, [
    "style",
    "headerStyle",
    "bodyStyle",
    "itemClass",
    "renderItem",
    "numberOfMonths",
    "firstDayOfWeek",
  ]);
  return (
    <BaseCalendar
      {...rest}
      numberOfMonths={props.numberOfMonths}
      firstDayOfWeek={props.firstDayOfWeek}
      style={[calendarLook.calendar, props.style ?? null]}
      headerStyle={[calendarLook.header, props.headerStyle ?? null]}
      bodyStyle={[terminal ? null : { gap: calendarMonthGap }, props.bodyStyle ?? null]}
      itemClass={props.itemClass ?? calendarLook.itemClass}
      renderItem={
        props.renderItem ??
        ((item: CalendarEntry) => (
          <CalendarItem
            item={item}
            months={props.numberOfMonths}
            firstDayOfWeek={props.firstDayOfWeek}
          />
        ))
      }
    />
  );
}

/**
 * An item of the calendar (`renderItem`), shadcn/ui's calendar: drawn once
 * from what it is, its states the item's classes. Previous and Next are
 * ghost buttons of a cell at the header's ends, lit in the quiet fill under
 * the pointer, at half opacity while they take no press; the month and
 * year toggles (or each month's title, with `months` over one) read
 * "November 2026" centered between them, the open view's toggle in the
 * brand color; the weekdays are two letters in the muted color. A day is a
 * square of a cell in the theme's grid-cell corner (`choice.cell`, a disc
 * where it is `"full"`): the quiet fill (shadcn's
 * `accent`) under the pointer and for today, `primary` with its foreground
 * for the selected date and a range's ends, the range's other days on a
 * band of the quiet fill from end to end (`data-range-*`) whose corners
 * round at the weeks' ends, the same band from a half range's start to the
 * day under the pointer or the keyboard while its end is chosen
 * (`data-range-preview-*`), the other months' days muted, the disabled ones
 * muted at half opacity, and the keyboard's day in the brand tint and edge:
 * a list's highlight is the quiet fill, which a day already takes for today
 * and the hover, so the keys' day needs a mark of its own. What draws each kind
 * is a component of its own, below: `Arrow`, `Toggle`, `Weekday`,
 * `MonthOrYear` and `Day`; the terminal's labels are drawn here.
 */
export function CalendarItem(props: CalendarItemProps) {
  const kind = props.item.kind;
  if (terminal) return terminalCalendarItem(props);
  if (kind === "previous" || kind === "next")
    return <Arrow at={kind === "previous" ? "start" : "end"} />;
  if (kind === "monthToggle" || kind === "yearToggle") return <Toggle {...props} kind={kind} />;
  if (kind === "weekday") return <Weekday day={props.item.value} />;
  if (kind === "month" || kind === "year")
    return <MonthOrYear kind={kind} value={props.item.value} />;
  return <Day item={props.item} firstDayOfWeek={props.firstDayOfWeek} />;
}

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

// Private geometry of the calendar's own parts.

const pointer = platform.desktop;

/** The header's arrows: 16 points with a pointer (shadcn's `size-4`), 18 on a touch screen. */
const arrowIcon = pointer ? 16 : 18;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** The weekdays' initials in the terminal, one to its two-Cell column. */
const WEEKDAY_INITIALS = ["S", "M", "T", "W", "T", "F", "S"];

/** The weekdays over the days elsewhere, shadcn's two letters. */
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/** The gap over each week: rows of a cell plus this (`mt-2` in shadcn's calendar). */
const weekGap = 4;

/** The corners of header arrows and month/year grid buttons (`buttonCorner("default")`). */
const cellRadius = () => buttonCorner("default");

/** A day's corner: the theme's grid-cell corner (`choice.cell`), at most half a cell, so `"full"`
 * draws a disc (Apple, Material and WinUI). A range's band rounds alike where a week starts or ends. */
const dayRadius = () => Math.min(control("choice").cell, calendarCell() / 2);

/** The column of an ISO date in weeks that start on `firstDay` (`0` Sunday). */
function columnOf(date: string, firstDay: number) {
  const day = new Date(
    Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))),
  ).getUTCDay();
  return (day - firstDay + 7) % 7;
}

// Shared calendar primitives, read by `date-picker` and `time-field`; not part of the package's
// app-facing exports.

// Private helpers

/** The weekdays over the days: two letters in the muted color, as wide as a day. */
function Weekday(props: { day: number }) {
  return (
    <Text
      style={{
        minWidth: calendarCell(),
        textAlign: "center",
        // density: the gallery's weekday, 12.8 with a pointer and 13 on touch; no type role has either.
        fontSize: pointer ? 12.8 : 13,
        color: colors.mutedForeground,
      }}
    >
      {WEEKDAYS[props.day]}
    </Text>
  );
}

/**
 * The header's Previous or Next: a ghost button of a cell at its end of the
 * header, lit in the quiet fill under the pointer, at half opacity while it
 * takes no press.
 */
function Arrow(props: { at: "start" | "end" }) {
  return (
    <View
      class={`${motionClass("colors")} ${calendarQuietHover} group-disabled:bg-transparent ${disabledClass("group-disabled")}`}
      // At its end of the header, which shares out what the items leave (`calendarLook.itemClass`'s `grow`).
      style={{
        width: calendarCell(),
        height: calendarCell(),
        alignSelf: props.at === "start" ? "flex-start" : "flex-end",
        alignItems: "center",
        justifyContent: "center",
        ...rounded(cellRadius()),
      }}
    >
      <View style={{ transform: [{ rotate: props.at === "start" ? "180deg" : "0deg" }] }}>
        <Icon icon={ChevronRight} size={arrowIcon} tint={colors.foreground} />
      </View>
    </View>
  );
}

/**
 * The month view's months (rows of 3) and the year view's years (rows of 5), as
 * wide as a month: ghost buttons a week's gap apart, the shown one on
 * `primary`.
 */
function MonthOrYear(props: { kind: "month" | "year"; value: number }) {
  return (
    <View
      style={{
        width: (7 * calendarCell()) / (props.kind === "month" ? 3 : 5),
        minWidth: 0,
        paddingTop: weekGap,
        paddingHorizontal: 2,
      }}
    >
      <View
        class={`${motionClass("colors")} ${calendarQuietHover} group-aria-selected:bg-primary ${disabledClass("group-disabled")}`}
        style={{
          height: calendarCell(),
          alignItems: "center",
          justifyContent: "center",
          ...rounded(cellRadius()),
        }}
      >
        <Text
          class="text-foreground group-aria-selected:text-primary-foreground"
          style={{ fontSize: controlSize.label }}
        >
          {props.kind === "month" ? MONTHS[props.value - 1].slice(0, 3) : String(props.value)}
        </Text>
      </View>
    </View>
  );
}

/**
 * The month and year toggles, which say "November 2026" between the arrows
 * (the open view's in the brand color): one month's are as wide as their words
 * and grow alike with the arrows (`grow`), the month's name at the end of its
 * share and the year at the start of its, so the two meet a word space apart
 * and the title is centered however wide the popup is. `months` over one
 * (each month's title) takes no press.
 */
function Toggle(props: CalendarItemProps & { kind: "monthToggle" | "yearToggle" }) {
  const words = heading(props);
  const title = props.kind === "monthToggle" && (props.months ?? 1) > 1;
  return (
    <Text
      class="text-foreground group-selected:text-brand"
      style={{
        minWidth: title ? 6 * calendarCell() + calendarMonthGap / 2 : undefined,
        paddingHorizontal: title ? 0 : 2,
        textAlign: title ? "center" : props.kind === "monthToggle" ? "right" : "left",
        fontSize: controlSize.label,
        fontWeight: font.weight("label"),
      }}
    >
      {words}
    </Text>
  );
}

/**
 * A day, as wide as its column (the calendar's columns share its width; a
 * column narrower than a cell, as on a narrow phone, narrows the square with
 * it), a week's gap over it. The band spans a range's middle days and reaches
 * from its ends' middles (a range of one day has none), rounded where a week
 * starts or ends. The square takes the quiet fill under the pointer and for
 * today, `primary` for the selected date and a range's ends (`aria-selected`,
 * which ranks over the hover; a range's middle days keep the band). A disabled
 * day takes no hover fill, unless it is today. The keyboard's day takes the
 * brand tint and a brand edge.
 */
function Day(props: { item: CalendarEntry; firstDayOfWeek?: number }) {
  const own = () => (props.item.outside ? "text-muted-foreground" : "text-foreground");
  // Read four times by the band's corners below, on every cell of a month: one conversion each.
  // Owned by this cell, so it goes when the cell does, and it follows the first day of the week.
  const column = computed(() =>
    props.item.date ? columnOf(props.item.date, props.firstDayOfWeek ?? 0) : -1,
  );
  // The theme's today: the class its fill is drawn in and the role its number is inked in. Today
  // takes no hover fill.
  const today = () => ({ face: "bg-brand/15", ink: "text-brand" });
  const boxClass = () => {
    const restBase = props.item.today
      ? `${today().face} border-transparent`
      : "border-transparent group-disabled:bg-transparent";
    const hoverCls = props.item.today ? "" : calendarQuietHover;
    return `${restBase} ${disabledClass("group-disabled")} ${motionClass("colors")} ${hoverCls} group-aria-selected:bg-primary group-aria-selected:border-transparent group-aria-selected:group-focus-visible:bg-primary group-focus-visible:border-brand/30 group-focus-visible:bg-brand/15 group-data-range-middle:group-focus-visible:bg-brand/15 group-data-range-middle:bg-transparent group-data-range-preview-middle:bg-transparent group-data-range-preview-middle:group-focus-visible:bg-brand/15`;
  };
  const textClass = () =>
    `${props.item.today ? today().ink : own()} font-normal group-aria-selected:text-primary-foreground group-disabled:text-muted-foreground`;
  return (
    <View style={{ minWidth: 0, paddingTop: weekGap }}>
      <View style={{ height: calendarCell(), alignItems: "center", justifyContent: "center" }}>
        <View
          class={
            `absolute inset-y-0 start-0 end-0 hidden ${calendarQuietFill} group-data-range-middle:flex group-data-range-start:start-1/2 group-data-range-start:flex ` +
            "group-data-range-end:end-1/2 group-data-range-end:flex group-data-range-start:group-data-range-end:hidden " +
            "group-data-range-preview-middle:flex group-data-range-preview-start:start-1/2 group-data-range-preview-start:flex " +
            "group-data-range-preview-end:end-1/2 group-data-range-preview-end:flex group-data-range-preview-start:group-data-range-preview-end:hidden"
          }
          style={{
            borderTopStartRadius: column() === 0 ? dayRadius() : 0,
            borderBottomStartRadius: column() === 0 ? dayRadius() : 0,
            borderTopEndRadius: column() === 6 ? dayRadius() : 0,
            borderBottomEndRadius: column() === 6 ? dayRadius() : 0,
            ...cornerCurve,
          }}
        />
        {/* Under the end of a previewed range, the popup's own color: the band reaches the end's
            middle, as a picked end's `primary` square covers it, and the end's quiet fill (the
            pointer's, or the keyboard's tint) shows as on any other day, not on the band too. */}
        <View
          class={
            pointer
              ? "group-data-range-preview-end:bg-surface"
              : "group-data-range-preview-end:bg-card"
          }
          style={{ maxWidth: "100%", ...rounded(dayRadius()) }}
        >
          <View
            class={boxClass()}
            style={{
              width: calendarCell(),
              maxWidth: "100%",
              // A column narrower than a cell narrows the disc with it, not into an oval.
              aspectRatio: 1,
              borderWidth: stroke.control,
              ...rounded(dayRadius()),
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              class={textClass()}
              style={{
                // density: the gallery's day, 14 with a pointer and 16 on touch.
                fontSize: pointer ? 14 : 16,
                fontVariant: ["tabular-nums"],
              }}
            >
              {String(props.item.value)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

/**
 * What a month, a year or a title says: each month's title in a calendar of
 * several ("November 2026"), else the month's name, else the number.
 */
function heading(props: CalendarItemProps) {
  return props.item.kind === "monthToggle" && (props.months ?? 1) > 1
    ? `${MONTHS[props.item.value - 1]} ${props.item.year}`
    : props.item.kind === "monthToggle"
      ? MONTHS[props.item.value - 1]
      : String(props.item.value);
}

// Terminal

/**
 * A terminal calendar's labels: plain text on its grid of two-Cell columns. The painter bands
 * the open view's toggle from its state. Days, years and arrows are the grid's own.
 */
function terminalCalendarItem(props: CalendarItemProps) {
  const kind = props.item.kind;
  if (kind === "weekday")
    return <Text style={{ color: colors.faint }}>{WEEKDAY_INITIALS[props.item.value]}</Text>;
  if (kind === "month") return <Text>{MONTHS[props.item.value - 1].slice(0, 3)}</Text>;
  return <Text style={{ fontWeight: font.weight("title") }}>{heading(props)}</Text>;
}
