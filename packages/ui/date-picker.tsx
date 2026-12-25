// Choosing a date or a range from a field.

import type { JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import { computed, context, platform, signal, split, View } from "nsh";
import {
  type CalendarEntry,
  DatePicker as BaseDatePicker,
  type DatePickerProps as BaseDatePickerProps,
  type DatePickerValue,
  type OpenChangeReason,
} from "nsh/base";
import { t } from "nsh/i18n";

import { control as controlSlot } from "../theme";
import { CalendarItem } from "./calendar";
import { calendarLook, TimeSegment, weekStart } from "./lib/calendar-look";
import { formatDateValue, userHourCycle } from "./lib/date-format";
import { fieldDrawn } from "./lib/field-edge";
import { type FieldSize, type FieldVariant, timeFieldClass } from "./lib/field-look";
import { joinFieldState, useFieldControl, useFieldDescribedBy } from "./lib/field-state";
import { Calendar } from "./lib/icons";
import { clearButtonLook, listPopup, listPopupMaterial, listPopupStarting } from "./lib/list-popup";
import { joinClass, lookClasses } from "./lib/look";
import { backdrop, type MenuPresentation, type PopupPositioning } from "./lib/popup";
import {
  baseChange,
  type ChangeDetails,
  changeDetails,
  createOpenState,
  createSlot,
  inputSource,
  type OpenState,
  type Slot,
} from "./lib/state";
import { type Live, read } from "./lib/utils";
import { Picker, type PickerProps } from "./select";

/** Which days a rule picks (`disabled`, `modifiers`), from `nsh/base`. */
export type { DateMatcher } from "nsh/base";

/** A named range in the side list (`presets`), from `nsh/base`. */
export type { DateRangePreset } from "nsh/base";

/** A 12- or 24-hour clock (`hourCycle`), from `nsh/base`. */
export type { HourCycle } from "nsh/base";

/** A day as the date picker hands it over: `nsh/base`'s `CalendarEntry`, under this part's name. */
export type DatePickerEntry = CalendarEntry;

/** A chosen day, or `null` for none (`value`, `onValueChange`), from `nsh/base`. */
export type { DatePickerValue };

/** Why the date picker's list closed (`onOpenChange`'s `details.reason`): `nsh/base`'s `OpenChangeReason`, under this part's name. */
export type DatePickerOpenChangeReason = OpenChangeReason;

/**
 * Why a date picker's value changed: a press on a day (`itemPress`), its clear button
 * (`clearPress`), or a half range left behind when the popup closed (`rangeDiscarded`: the last
 * complete value comes back).
 */
export type DatePickerChangeReason = "itemPress" | "clearPress" | "rangeDiscarded";

/** The root: it owns the open flag and the value its parts show. */
export type DatePickerProps = {
  /** The value (controlled); leave it out and the root keeps it (`defaultValue`). */
  value?: DatePickerValue;
  defaultValue?: DatePickerValue;
  /** Controlled; leave it out and the root keeps the state (`defaultOpen`). */
  open?: boolean | null;
  defaultOpen?: boolean;
  /** It does not open, and the trigger takes the disabled look. */
  disabled?: boolean;
  /** A clear button while there is a value. */
  cleanable?: boolean;
  /** The trigger's words while there is no value: `ui.datePicker.placeholder` (`Pick a date…`, in
   * the app's language) without one.
   */
  placeholder?: string;
  children?: JSX.Element;
  /** The user picked a day, or ended a range: it; `details.reason` says how (`itemPress` for a
   * day, `clearPress` for the clear button, `rangeDiscarded` when a half range went back to the
   * last complete value as the popup closed). */
  onValueChange?: (value: DatePickerValue, details: ChangeDetails<DatePickerChangeReason>) => void;
  /** With `range`, the user started one (`[start, null]`); `onValueChange` reports its end. The
   * popup stays open for it. `details.reason` is `"none"` (`nsh/base` carries no reason). */
  onValueChangeStart?: (value: DatePickerValue, details: ChangeDetails) => void;
  onOpenChange?: (open: boolean, details: ChangeDetails<DatePickerOpenChangeReason>) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onCancel?: () => void;
};

/**
 * The calendar's popup. Every prop of `nsh/base`'s DatePicker passes through but the ones the
 * root owns; `datePickerLook` fills the popup, the scrim, the calendar and the time's row by
 * default. The `DatePickerTrigger` above it opens it.
 */
export type DatePickerContentProps = Omit<
  BaseDatePickerProps,
  | "value"
  | "defaultValue"
  | "open"
  | "defaultOpen"
  | "disabled"
  | "cleanable"
  | "trigger"
  | "onChange"
  | "onChangeStart"
  | "onOpenChange"
  | "onOpen"
  | "onClose"
  | "onCancel"
  | "children"
  | "placement"
  | "offset"
  | "margin"
> &
  PopupPositioning & {
    /** How the calendar presents itself: `"auto"` (a popup at the trigger on the desktops, a sheet
     * at the bottom on phones and tablets), `"popover"` or `"sheet"`; a change while open applies
     * at the next opening. */
    presentation?: MenuPresentation;
    /** The month the calendar opens on while there is no value, as a date in it (an ISO date such
     * as `"2026-12-01"`); default today's month. */
    defaultMonth?: string | null;
    children?: JSX.Element;
  };

/**
 * The pressed field (a calendar, the value or the placeholder, no chevron).
 * `class`, `classList`, `style`, `testID` and the accessibility props land on it.
 */
export type DatePickerTriggerProps = {
  /** The id a `Label htmlFor` or a `FieldLabel` uses to reach this trigger. */
  id?: string;
  /** What it says instead of the value (default: the value, else the root's `placeholder`). */
  children?: string;
  /** Draw the title as a placeholder (muted), whatever the value. */
  muted?: boolean;
  /** Edged in the danger tone. A wrapping `Field` is invalid too.
   * @default false
   */
  invalid?: boolean;
  /** The trigger's step: `sm`, `md` or `lg`, matching a `Button` of the same size.
   * @default "md"
   */
  size?: FieldSize;
  /** The trigger's variant, as `Input`'s: `default` the field's fill and edge, `soft` a faint fill
   * without a resting edge, `ghost` neither until the keys are in it.
   * @default "default"
   */
  variant?: FieldVariant;
  /** The app's own clear button lies over the end: room for it (default: the root's `cleanable`). */
  clearSpace?: boolean;
  /** Tailwind classes on the trigger, after its look. */
  class?: string;
  /** Tailwind classes toggled on the trigger. */
  classList?: Record<string, boolean | null | undefined>;
  /** The trigger's own style, over the look's. */
  style?: StyleProp<ViewStyle>;
  /** The trigger's test id. */
  testID?: string;
  /** What screen readers call it (the value or the placeholder by default; a `FieldLabel`'s text before that). */
  accessibilityLabel?: string;
};

/** The root of a date picker's parts. Put `DatePickerTrigger` before `DatePickerContent`. */
export function DatePicker(props: DatePickerProps) {
  const state = createOpenState<OpenChangeReason>({
    get open() {
      return props.open;
    },
    defaultOpen: props.defaultOpen,
    onOpenChange: props.onOpenChange,
  });
  const trigger = createSlot<JSX.Element>();
  const triggerSize = createSlot<FieldSize>();
  const picked = signal(false);
  const chosen = signal<DatePickerValue>(null);
  // The last complete value: a range's start, kept while its end is picked, goes back to it when
  // the popup closes, as `nsh/base`'s own value does.
  const applied = signal<DatePickerValue>(
    props.value !== undefined ? (props.value ?? null) : (props.defaultValue ?? null),
  );
  // A range the user started and has not ended: the popup's next close leaves it.
  const pending = signal(false);
  const value = () => {
    if (props.value !== undefined) return props.value ?? null;
    if (picked()) return chosen();
    return props.defaultValue ?? null;
  };
  const change = (event: { value: DatePickerValue }) => {
    pending.set(false);
    applied.set(event.value);
    if (props.value === undefined) {
      picked.set(true);
      chosen.set(event.value);
    }
    props.onValueChange?.(
      event.value,
      changeDetails<DatePickerChangeReason>({
        reason: event.value === null ? "clearPress" : "itemPress",
        source: inputSource(),
      }),
    );
  };
  const start = (event: { value: DatePickerValue }) => {
    pending.set(true);
    if (props.value === undefined) {
      picked.set(true);
      chosen.set(event.value);
    } else {
      const current = props.value ?? null;
      if (!Array.isArray(current) || current[1] != null) applied.set(current);
    }
    props.onValueChangeStart?.(event.value, baseChange());
  };
  const close = (open: boolean, reason: OpenChangeReason) => {
    // A half range the value leaves out while the popup closes is not the app's: the last complete
    // value stands, and the next open starts a new range. An app that wrote the start as its own
    // value hears the last complete one again, so its state returns to a complete range.
    if (!open && pending()) {
      pending.set(false);
      if (props.value === undefined) {
        chosen.set(applied());
        picked.set(true);
      } else {
        const current = props.value ?? null;
        if (Array.isArray(current) && current[1] == null) {
          props.onValueChange?.(
            applied(),
            changeDetails<DatePickerChangeReason>({
              reason: "rangeDiscarded",
              source: inputSource(),
            }),
          );
        }
      }
    }
    state.setOpen(open, { reason, source: inputSource() });
  };
  const ctx: DatePickerContextValue = {
    ...state,
    trigger,
    triggerSize,
    value,
    change,
    start,
    close,
    root: props,
  };
  return <DatePickerContext.Provider value={ctx}>{props.children}</DatePickerContext.Provider>;
}

/** The pressed field: it follows the root's open state, value and `disabled`. */
export function DatePickerTrigger(props: DatePickerTriggerProps) {
  const ctx = useDatePicker();
  const field = joinFieldState({
    invalid: () => !!props.invalid,
    disabled: () => !!ctx.root.disabled,
  });
  const triggerRef = signal<ViewRef | undefined>(undefined);
  // The field's one control: its label's text is the trigger's name, and a press on the label
  // focuses the trigger.
  const control = useFieldControl(props, {
    focus: () => {
      if (!field.disabled()) triggerRef()?.focus();
    },
  });
  // The trigger is an element, as an app hands one to `nsh/base` (`trigger={<View …>}`, the shape
  // upstream's demos use): built once, here, and placed by the field without building it again —
  // not a thunk the field would call on every layout. The child is only ever a string, so the
  // title reads it where it is drawn and follows a child that changes.
  ctx.triggerSize.set(props.size ?? "md");
  ctx.trigger.set(
    <DateTriggerField
      title={props.children ?? titleOf(ctx)}
      muted={props.muted ?? ctx.value() == null}
      open={ctx.open()}
      disabled={field.disabled()}
      invalid={field.invalid()}
      size={props.size}
      variant={props.variant}
      clearSpace={props.clearSpace ?? (ctx.root.cleanable && ctx.value() != null)}
      class={props.class}
      classList={props.classList}
      style={props.style}
      testID={props.testID}
      accessibilityLabel={control.label()}
      ref={(view) => {
        triggerRef.set(view ?? undefined);
      }}
    />,
  );
  return null;
}

/** The calendar in its popup, opened by the `DatePickerTrigger` above it. */
export function DatePickerContent(props: DatePickerContentProps) {
  const ctx = useDatePicker();
  const kids = computed(() => props.children);
  const field = joinFieldState({ disabled: () => !!ctx.root.disabled });
  const describedBy = useFieldDescribedBy();
  const [, rest] = split(props, [
    "children",
    "numberOfMonths",
    "firstDayOfWeek",
    "hourCycle",
    "popupStyle",
    "backdropStyle",
    "side",
    "align",
    "presentation",
    "sideOffset",
    "collisionPadding",
    "contentStyle",
    "presetsStyle",
    "presetStyle",
    "presetClass",
    "calendarStyle",
    "headerStyle",
    "bodyStyle",
    "itemClass",
    "renderItem",
    "presetDescriptionClass",
    "presetDescriptionStyle",
    "timeStyle",
    "timeFieldClass",
    "timeFieldStyle",
    "segmentClass",
    "separatorStyle",
    "renderSegment",
    "clearButtonClass",
    "clearButtonStyle",
    "clearButton",
  ]);
  return (
    <View>
      {kids()}
      {() => {
        const look = datePickerLook({
          months: () => props.numberOfMonths ?? 1,
          firstDayOfWeek: () => props.firstDayOfWeek ?? weekStart(),
          presentation: () => props.presentation,
        });
        // The clear button of a cleanable trigger: over its end, where the chevron would be.
        const clear = clearButtonLook({ over: true, size: ctx.triggerSize.get() });
        return (
          <BaseDatePicker
            {...rest}
            // The trigger writes the time on the user's clock, and so does the time row.
            hourCycle={props.hourCycle ?? userHourCycle()}
            value={ctx.value()}
            accessibilityDescribedBy={props.accessibilityDescribedBy ?? describedBy()}
            open={ctx.open()}
            disabled={field.disabled()}
            cleanable={ctx.root.cleanable}
            clearButtonClass={joinClass(clear.clearButtonClass, props.clearButtonClass)}
            clearButtonStyle={props.clearButtonStyle ?? clear.clearButtonStyle}
            clearButton={props.clearButton ?? clear.clearButton}
            clearButtonAccessibilityLabel={props.clearButtonAccessibilityLabel ?? t("ui.clear")}
            trigger={triggerOf(ctx)}
            numberOfMonths={props.numberOfMonths}
            firstDayOfWeek={props.firstDayOfWeek ?? weekStart()}
            previousAccessibilityLabel={
              props.previousAccessibilityLabel ?? t("ui.calendar.previousMonth")
            }
            nextAccessibilityLabel={props.nextAccessibilityLabel ?? t("ui.calendar.nextMonth")}
            placement={props.side}
            align={props.align}
            presentation={props.presentation}
            offset={props.sideOffset ?? look.offset}
            margin={props.collisionPadding ?? look.margin}
            popupClass={joinClass(look.popupClass, props.popupClass)}
            popupStyle={[look.popupStyle, props.popupStyle ?? null]}
            popupMacos={props.popupMacos ?? look.popupMacos}
            popupWindows={props.popupWindows ?? look.popupWindows}
            popupStartingClass={joinClass(look.popupStartingClass, props.popupStartingClass)}
            popupStartingStyle={props.popupStartingStyle ?? look.popupStartingStyle}
            backdropClass={joinClass(look.backdropClass, props.backdropClass)}
            backdropStyle={[look.backdropStyle, props.backdropStyle ?? null]}
            contentStyle={[look.contentStyle, props.contentStyle ?? null]}
            presetsClass={joinClass(look.presetsClass, props.presetsClass)}
            presetsStyle={[look.presetsStyle, props.presetsStyle ?? null]}
            presetStyle={[look.presetStyle, props.presetStyle ?? null]}
            presetClass={joinClass(look.presetClass, props.presetClass)}
            presetDescriptionClass={joinClass(
              look.presetDescriptionClass,
              props.presetDescriptionClass,
            )}
            presetDescriptionStyle={[
              look.presetDescriptionStyle,
              props.presetDescriptionStyle ?? null,
            ]}
            calendarStyle={[look.calendarStyle, props.calendarStyle ?? null]}
            headerStyle={[look.headerStyle, props.headerStyle ?? null]}
            bodyStyle={[look.bodyStyle, props.bodyStyle ?? null]}
            itemClass={joinClass(look.itemClass, props.itemClass)}
            renderItem={props.renderItem ?? look.renderItem}
            timeClass={joinClass(look.timeClass, props.timeClass)}
            timeStyle={[look.timeStyle, props.timeStyle ?? null]}
            timeFieldClass={joinClass(look.timeFieldClass, props.timeFieldClass)}
            timeFieldStyle={[look.timeFieldStyle, props.timeFieldStyle ?? null]}
            segmentClass={joinClass(look.segmentClass, props.segmentClass)}
            separatorClass={joinClass(look.separatorClass, props.separatorClass)}
            separatorStyle={[look.separatorStyle, props.separatorStyle ?? null]}
            renderSegment={props.renderSegment ?? look.renderSegment}
            onChange={ctx.change}
            onChangeStart={ctx.start}
            onOpenChange={({ open, reason }) => ctx.close(open, reason)}
            onOpen={ctx.root.onOpen}
            onClose={ctx.root.onClose}
            onCancel={ctx.root.onCancel}
          />
        );
      }}
    </View>
  );
}

/**
 * A date picker's trigger (`DatePicker`'s `trigger`), shadcn's, under every theme: `Picker`
 * led by a calendar in the muted color, the value in the text color or a
 * muted placeholder, and no chevron (a clear button goes over the end while
 * it has a value, `clearSpace`).
 */
function DateTriggerField(props: Omit<PickerProps, "icon" | "chevron" | "leading">) {
  // The calendar and the missing chevron are the trigger's own: every other prop is `Picker`'s.
  return (
    <Picker
      {...props}
      icon={Calendar}
      chevron={false}
      accessibilityState={{ expanded: props.open, hasPopup: true, ...props.accessibilityState }}
    />
  );
}

// Private helpers

type DatePickerContextValue = OpenState<OpenChangeReason> & {
  trigger: Slot<JSX.Element>;
  /** The trigger's step, for the clear button's height over its end. */
  triggerSize: Slot<FieldSize>;
  value: () => DatePickerValue;
  change: (event: { value: DatePickerValue }) => void;
  start: (event: { value: DatePickerValue }) => void;
  close: (open: boolean, reason: OpenChangeReason) => void;
  root: DatePickerProps;
};

const DatePickerContext = context<DatePickerContextValue | null>(null);

function useDatePicker() {
  const ctx = DatePickerContext();
  if (!ctx) throw new Error("DatePicker parts must be used within <DatePicker>");
  return ctx;
}

/** The trigger's words: a date in the user's short date pattern (a time after it in the locale's
 * clock), a range's two ends, else the placeholder. */
function titleOf(ctx: DatePickerContextValue): string {
  const value = ctx.value();
  if (typeof value === "string") return formatDateValue(value);
  if (Array.isArray(value))
    return `${value[0] ? formatDateValue(value[0]) : "…"} – ${value[1] ? formatDateValue(value[1]) : "…"}`;
  return ctx.root.placeholder ?? t("ui.datePicker.placeholder");
}

/** The trigger the base root draws: the app's `DatePickerTrigger`, or one of the value. */
function triggerOf(ctx: DatePickerContextValue): JSX.Element {
  const trigger = ctx.trigger.get();
  if (trigger) return trigger;
  const field = joinFieldState({ disabled: () => !!ctx.root.disabled });
  return (
    <DateTriggerField
      title={titleOf(ctx)}
      muted={ctx.value() == null}
      open={ctx.open()}
      disabled={field.disabled()}
      invalid={field.invalid()}
      // The clear button shows only while a value is chosen.
      clearSpace={ctx.root.cleanable && ctx.value() != null}
    />
  );
}

/** The room around the calendar in its popup (6 with a pointer) or sheet (10 on a touch screen):
 * NSH Gallery's calendar room, a calendar's grid rather than a list's rows, so not `listPadding`.
 *
 * density: NSH Gallery's calendar room, 6 points around the grid with a pointer and 10 on touch; no
 * `metrics.density` step is 6/10. */
const calendarRoom = platform.desktop ? 6 : 10;

/** Options of `datePickerLook`. */
interface DatePickerLookOptions {
  /** Months side by side (`numberOfMonths`), or a function reading it: each month's title over its month. */
  months?: Live<number>;
  /** The picker's `firstDayOfWeek` (`0` Sunday, the default), or a function reading it: the range's band rounds at its weeks' ends. */
  firstDayOfWeek?: Live<number>;
  /** How the calendar presents itself; `"auto"` follows the platform and the window. */
  presentation?: () => MenuPresentation | undefined;
}

/**
 * What a `DatePicker` takes besides its value and trigger (spread it): the
 * list's popup or sheet and scrim, the calendar's padding, header and
 * items (`CalendarItem`), the presets and the time's row, segments and
 * well. Parts a picker does not show (presets, the time) are unused.
 */
function datePickerLook(o?: DatePickerLookOptions) {
  // Every part's colours, edge and corner are classes, so the app's own class (after them) or a
  // state class of it wins; `style` stays strongest. The layout, the popup's filter and shadow and
  // the entrance's transform stay styles.
  //
  // On the desktops the popup is as wide as its calendar (shadcn's `w-auto`), not the trigger's
  // width, which `nsh/base` gives it as its least: a wide trigger left an empty strip beside the days.
  const popup = () =>
    lookClasses({
      ...listPopup({ padding: calendarRoom, presentation: o?.presentation?.() }),
      ...(platform.desktop ? { minWidth: 0 } : {}),
    });
  const popupStarting = () => lookClasses(listPopupStarting({ presentation: o?.presentation?.() }));
  const backdropLook = () => lookClasses(backdrop());
  const presets = () => lookClasses(calendarLook.presets);
  const preset = () => lookClasses(calendarLook.preset);
  const description = () => lookClasses(calendarLook.presetDescription);
  const time = () => lookClasses(calendarLook.time);
  const separator = () => lookClasses(calendarLook.separator);
  return {
    offset: 4,
    margin: 8,
    get popupClass(): string {
      return popup().class;
    },
    get popupStyle() {
      return popup().rest;
    },
    get popupMacos() {
      return listPopupMaterial({ presentation: o?.presentation?.() }).popupMacos;
    },
    get popupWindows() {
      return listPopupMaterial({ presentation: o?.presentation?.() }).popupWindows;
    },
    get popupStartingClass(): string {
      return popupStarting().class;
    },
    get popupStartingStyle() {
      return popupStarting().rest;
    },
    get backdropClass(): string {
      return backdropLook().class;
    },
    get backdropStyle() {
      return backdropLook().rest;
    },
    contentStyle: calendarLook.content,
    get presetsClass(): string {
      return presets().class;
    },
    get presetsStyle() {
      return presets().rest;
    },
    get presetClass(): string {
      return joinClass(preset().class, calendarLook.presetClass);
    },
    get presetStyle() {
      return preset().rest;
    },
    get presetDescriptionClass(): string {
      return description().class;
    },
    get presetDescriptionStyle() {
      return description().rest;
    },
    calendarStyle: calendarLook.calendar,
    headerStyle: calendarLook.header,
    bodyStyle: { gap: calendarLook.monthGap },
    get itemClass(): string {
      return calendarLook.itemClass;
    },
    renderItem: (item: CalendarEntry) => (
      <CalendarItem item={item} months={read(o?.months)} firstDayOfWeek={read(o?.firstDayOfWeek)} />
    ),
    get timeClass(): string {
      return time().class;
    },
    get timeStyle() {
      return time().rest;
    },
    get timeFieldClass(): string {
      return timeFieldClass();
    },
    get timeFieldStyle(): ViewStyle {
      return timeFieldGround();
    },
    get segmentClass(): string {
      return calendarLook.segmentClass;
    },
    get separatorClass(): string {
      return separator().class;
    },
    get separatorStyle() {
      return separator().rest;
    },
    renderSegment: (segment: { label: string }) => <TimeSegment label={segment.label} />,
  };
}

/**
 * The ground of a time field's well, for `nsh/base`'s `timeFieldStyle`: the theme's resolved `field.face`, which a
 * class cannot name. It is the only style key, so the well's state classes (`timeFieldClass`) keep their hover,
 * focus edge and ring.
 */
function timeFieldGround(): ViewStyle {
  return { backgroundColor: fieldDrawn(controlSlot("field")).face };
}
