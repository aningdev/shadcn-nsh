// A date picker: `DatePicker` and its parts. `datePickerLook` is private.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.

import type { JSX, Signal, StyleProp, ViewRef, ViewStyle } from "nsh";
import { context, platform, signal, split, View } from "nsh";
import {
  DatePicker as BaseDatePicker,
  type CalendarEntry,
  type DateMatcher,
  type DatePickerProps as BaseDatePickerProps,
  type DatePickerValue,
  type OpenChangeReason,
} from "nsh/base";
import { DateTimePicker as SystemDateTimePicker } from "nsh/mobile";

/** Which days a rule picks (`disabled`, `modifiers`), from `nsh/base`. */
export type { DateMatcher } from "nsh/base";

/** A named range in the side list (`presets`), from `nsh/base`. */
export type { DateRangePreset } from "nsh/base";

/** A 12- or 24-hour clock (`hourCycle`), from `nsh/base`. */
export type { HourCycle } from "nsh/base";

import { systemControls, terminal } from "../theme";
import { CalendarItem, TimeSegment } from "./calendar";
import { calendarLook } from "./lib/calendar-look";
import { timeFieldClass } from "./lib/field-look";
import { type JoinedFieldState, joinFieldState } from "./lib/field-state";
import { Calendar } from "./lib/icons";
import { useLabelName, useLabelTarget } from "./lib/label-target";
import { clearButtonLook, listboxPopup, listboxPopupStarting } from "./lib/listbox";
import { backdrop } from "./lib/popup";
import { createOpenState, createSlot, type OpenState, type Slot } from "./lib/state";
import { fitsSystemControl, type SystemControlProps } from "./lib/system-props";
import { type Live, read } from "./lib/utils";
import { Picker, type PickerProps } from "./select";

/** A day as the date picker hands it over: `nsh/base`'s `CalendarEntry`, under this part's name. */
export type DatePickerEntry = CalendarEntry;

/** A chosen day, or `null` for none (`value`, `onChange`), from `nsh/base`. */
export type { DatePickerValue };

/** Why the date picker's list closed (`onOpenChange`'s `reason`): `nsh/base`'s `OpenChangeReason`, under this part's name. */
export type DatePickerOpenChangeReason = OpenChangeReason;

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
  /** The trigger's words while there is no value (default "Pick a date").
   * @default "Pick a date"
   */
  placeholder?: string;
  children?: JSX.Element;
  onChange?: (event: { value: DatePickerValue }) => void;
  onOpenChange?: (event: { open: boolean; reason: DatePickerOpenChangeReason }) => void;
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
  | "onOpenChange"
  | "onOpen"
  | "onClose"
  | "onCancel"
  | "children"
> & {
  children?: JSX.Element;
};

/**
 * The pressed field: a `DateTrigger` (a calendar, the value or the placeholder, no chevron).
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
  /** The app's own clear button lies over the end: room for it (default: the root's `cleanable`). */
  clearSpace?: boolean;
  /** Tailwind classes on the trigger, after its look. */
  class?: string;
  /** Tailwind classes toggled on the trigger. */
  classList?: Record<string, boolean | null | undefined>;
  /** The trigger's own style, over the look's. */
  style?: StyleProp<ViewStyle>;
  /** The id UI tests find the trigger by. */
  testID?: string;
  /** What screen readers call it (the value or the placeholder by default; a `FieldLabel`'s text before that). */
  accessibilityLabel?: string;
};

/** The root of a date picker's parts. Put `DatePickerTrigger` before `DatePickerContent`. */
export function DatePicker(props: DatePickerProps) {
  const state = createOpenState<OpenChangeReason>(props);
  const trigger = createSlot<JSX.Element>();
  const triggerInfo = signal<TriggerInfo | null>(null);
  const picked = signal(false);
  const chosen = signal<DatePickerValue>(null);
  const value = () => {
    if (props.value !== undefined) return props.value ?? null;
    if (picked()) return chosen();
    return props.defaultValue ?? null;
  };
  const change = (event: { value: DatePickerValue }) => {
    if (props.value === undefined) {
      picked.set(true);
      chosen.set(event.value);
    }
    props.onChange?.(event);
  };
  const ctx: DatePickerContextValue = {
    ...state,
    trigger,
    triggerInfo,
    value,
    change,
    root: props,
  };
  return <DatePickerContext.Provider value={ctx}>{props.children}</DatePickerContext.Provider>;
}

/** The pressed field: a `DateTrigger` that follows the root's open state, value and `disabled`. */
export function DatePickerTrigger(props: DatePickerTriggerProps) {
  const ctx = useDatePicker();
  const field = joinFieldState({
    invalid: () => !!props.invalid,
    disabled: () => !!ctx.root.disabled,
  });
  const triggerRef = signal<ViewRef | undefined>(undefined);
  // The field's one control: its label's text is the trigger's name, and a press on the label
  // focuses the trigger.
  const key = useLabelTarget(() => props.id, {
    focus: () => {
      if (!field.disabled()) triggerRef()?.focus();
    },
  });
  const name = useLabelName(key);
  // The trigger is an element, as an app hands one to `nsh/base` (`trigger={<View …>}`, the shape
  // upstream's demos use): built once, here, and placed by the field without building it again —
  // not a thunk the field would call on every layout.
  // Whether the part is a plain trigger the system can draw itself, plus the few props that
  // carry over to it. The content cannot inspect a child it does not own; the part says so here,
  // as getters: a later `invalid` or a `FieldLabel` naming the trigger reaches the content.
  const kids = props.children;
  ctx.triggerInfo.set({
    plain: () =>
      kids == null &&
      props.muted == null &&
      !field.invalid() &&
      props.clearSpace == null &&
      props.class == null &&
      props.classList == null &&
      props.style == null,
    accessibilityLabel: () => props.accessibilityLabel ?? name(),
    testID: () => props.testID,
  });
  ctx.trigger.set(
    <DateTrigger
      title={typeof kids === "string" ? kids : titleOf(ctx)}
      muted={props.muted ?? ctx.value() == null}
      open={ctx.open()}
      disabled={field.disabled()}
      invalid={field.invalid()}
      clearSpace={props.clearSpace ?? (ctx.root.cleanable && ctx.value() != null)}
      class={props.class}
      classList={props.classList}
      style={props.style}
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel ?? name()}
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
  const children = props.children;
  const field = joinFieldState({ disabled: () => !!ctx.root.disabled });
  // A `DatePickerTrigger` is the field's control, and names it. Without one the content is, so
  // a `FieldLabel` names the system picker: it registers only while no trigger is there.
  const key = useLabelTarget(() => undefined, { when: () => ctx.triggerInfo() == null });
  const name = useLabelName(key);
  const [, rest] = split(props, [
    "children",
    "numberOfMonths",
    "firstDayOfWeek",
    "popupStyle",
    "backdropStyle",
    "offset",
    "margin",
    "contentStyle",
    "presetsStyle",
    "presetStyle",
    "presetClass",
    "calendarStyle",
    "headerStyle",
    "bodyStyle",
    "itemClass",
    "renderItem",
    "timeStyle",
    "timeFieldClass",
    "segmentClass",
    "separatorStyle",
    "renderSegment",
    "clearButtonClass",
    "clearButtonStyle",
    "clearButton",
  ]);
  return (
    <View>
      {children}
      {() => {
        const look = datePickerLook({
          months: () => props.numberOfMonths ?? 1,
          firstDayOfWeek: () => props.firstDayOfWeek ?? 0,
        });
        // The clear button of a cleanable trigger: over its end, where the chevron would be.
        const clear = clearButtonLook({ over: true });
        const drawn = (
          <BaseDatePicker
            {...rest}
            value={ctx.value()}
            open={ctx.open()}
            disabled={field.disabled()}
            cleanable={ctx.root.cleanable}
            clearButtonClass={props.clearButtonClass ?? clear.clearButtonClass}
            clearButtonStyle={props.clearButtonStyle ?? clear.clearButtonStyle}
            clearButton={props.clearButton ?? clear.clearButton}
            trigger={triggerOf(ctx)}
            numberOfMonths={props.numberOfMonths}
            firstDayOfWeek={props.firstDayOfWeek}
            offset={props.offset ?? look.offset}
            margin={props.margin ?? look.margin}
            popupStyle={[look.popupStyle, props.popupStyle ?? null]}
            backdropStyle={[look.backdropStyle, props.backdropStyle ?? null]}
            contentStyle={[look.contentStyle, props.contentStyle ?? null]}
            presetsStyle={[look.presetsStyle, props.presetsStyle ?? null]}
            presetStyle={[look.presetStyle, props.presetStyle ?? null]}
            presetClass={props.presetClass ?? look.presetClass}
            calendarStyle={[look.calendarStyle, props.calendarStyle ?? null]}
            headerStyle={[look.headerStyle, props.headerStyle ?? null]}
            bodyStyle={[look.bodyStyle, props.bodyStyle ?? null]}
            itemClass={props.itemClass ?? look.itemClass}
            renderItem={props.renderItem ?? look.renderItem}
            timeStyle={[look.timeStyle, props.timeStyle ?? null]}
            timeFieldClass={props.timeFieldClass ?? look.timeFieldClass}
            segmentClass={props.segmentClass ?? look.segmentClass}
            separatorStyle={[look.separatorStyle, props.separatorStyle ?? null]}
            renderSegment={props.renderSegment ?? look.renderSegment}
            onChange={ctx.change}
            onOpenChange={({ open, reason }) => ctx.setOpen(open, reason)}
            onOpen={ctx.root.onOpen}
            onClose={ctx.root.onClose}
            onCancel={ctx.root.onCancel}
          />
        );
        return (
          <If when={systemControls() ? systemDatePlan(ctx, props, field, name) : null} else={drawn}>
            {(plan) => (
              <SystemDateTimePicker
                mode="date"
                value={plan().day ?? undefined}
                min={plan().min}
                max={plan().max}
                disabled={field.disabled()}
                accessibilityLabel={plan().accessibilityLabel}
                testID={plan().testID}
                onChange={({ value }) => ctx.change({ value })}
              />
            )}
          </If>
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
export function DateTrigger(props: Omit<PickerProps, "icon" | "chevron" | "lead">) {
  // The calendar and the missing chevron are the trigger's own: every other prop is `Picker`'s.
  return <Picker {...props} icon={Calendar} chevron={false} />;
}

// Private helpers

/** What the trigger tells the content: whether the system can draw it, and its own labels, read
 * as getters so a later value reaches the content. */
type TriggerInfo = {
  plain: () => boolean;
  accessibilityLabel: () => string | undefined;
  testID: () => string | undefined;
};

type DatePickerContextValue = OpenState & {
  trigger: Slot<JSX.Element>;
  triggerInfo: Signal<TriggerInfo | null>;
  value: () => DatePickerValue;
  change: (event: { value: DatePickerValue }) => void;
  root: DatePickerProps;
};

const DatePickerContext = context<DatePickerContextValue | null>(null);

function useDatePicker() {
  const ctx = DatePickerContext();
  if (!ctx) throw new Error("DatePicker parts must be used within <DatePicker>");
  return ctx;
}

/** The trigger's words: a date as it is (the time space-separated), a range's two ends, else the placeholder. */
function titleOf(ctx: DatePickerContextValue): string {
  const value = ctx.value();
  if (typeof value === "string") return value.replace("T", " ");
  if (Array.isArray(value)) return `${value[0] ?? "…"} – ${value[1] ?? "…"}`;
  return ctx.root.placeholder ?? "Pick a date";
}

/** The system picker's value and bounds when the compound picker fits it, else `null`. Every
 * content prop is checked: one the system cannot express keeps the drawn calendar. */
type SystemDatePlan = {
  day: string | null;
  min?: string;
  max?: string;
  accessibilityLabel?: string;
  testID?: string;
};

function systemDatePlan(
  ctx: DatePickerContextValue,
  props: DatePickerContentProps,
  field: JoinedFieldState,
  name: () => string | undefined,
): SystemDatePlan | null {
  if (!fitsSystemControl(props, systemDateProps)) return null;
  if (field.invalid()) return null;
  const root = ctx.root;
  if (
    root.open != null ||
    root.defaultOpen ||
    root.cleanable ||
    root.placeholder != null ||
    root.onOpenChange ||
    root.onOpen ||
    root.onClose ||
    root.onCancel
  ) {
    return null;
  }
  // Read the root's value inside this `when` expression, not into a local of the drawing
  // closure: `nsh` tracks a value signal read by a JSX prop, and a second read in the closure
  // rebuilds the base picker each time it changes (a row-height change then loses the popup).
  const value = ctx.value();
  if (value !== null && systemDay(value) == null) return null;
  const info = ctx.triggerInfo();
  if (info && !info.plain()) return null;
  const bounds = systemBounds(props.disabledMatcher);
  if (!bounds) return null;
  return {
    day: systemDay(value),
    ...bounds,
    accessibilityLabel: info?.accessibilityLabel() ?? props.accessibilityLabel ?? name(),
    testID: info?.testID(),
  };
}

/** The trigger the base root draws: the app's `DatePickerTrigger`, or a `DateTrigger` of the value. */
function triggerOf(ctx: DatePickerContextValue): JSX.Element {
  const trigger = ctx.trigger.get();
  if (trigger) return trigger;
  const field = joinFieldState({ disabled: () => !!ctx.root.disabled });
  return (
    <DateTrigger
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

// Private helpers & looks

/** The room around the calendar in its popup (6 with a pointer) or sheet (10 on a touch screen):
 * the gallery's calendar room, a calendar's grid rather than a list's rows, so not `listPadding`. */
const calendarRoom = platform.desktop ? 6 : 10;

/** Options of `datePickerLook`. */
interface DatePickerLookOptions {
  /** Months side by side (`numberOfMonths`), or a function reading it: each month's title over its month. */
  months?: Live<number>;
  /** The picker's `firstDayOfWeek` (`0` Sunday, the default), or a function reading it: the range's band rounds at its weeks' ends. */
  firstDayOfWeek?: Live<number>;
}

/**
 * What a `DatePicker` takes besides its value and trigger (spread it): the
 * list's popup or sheet and scrim, the calendar's padding, header and
 * items (`CalendarItem`), the presets and the time's row, segments and
 * well. Parts a picker does not show (presets, the time) are unused.
 */
function datePickerLook(o?: DatePickerLookOptions) {
  return {
    offset: 4,
    margin: 8,
    get popupStyle() {
      // On the desktops the popup is as wide as its calendar (shadcn's `w-auto`), not the trigger's
      // width, which `nsh/base` gives it as its least: a wide trigger left an empty strip beside the days.
      return {
        ...listboxPopup({ padding: calendarRoom }),
        ...(platform.desktop ? { minWidth: 0 } : {}),
      };
    },
    get popupStartingStyle() {
      return listboxPopupStarting();
    },
    get backdropStyle() {
      return backdrop();
    },
    contentStyle: calendarLook.content,
    get presetsStyle() {
      return calendarLook.presets;
    },
    get presetStyle() {
      return calendarLook.preset;
    },
    get presetClass(): string {
      return calendarLook.presetClass;
    },
    calendarStyle: calendarLook.calendar,
    headerStyle: calendarLook.header,
    bodyStyle: datePickerBodyStyle(),
    get itemClass(): string {
      return calendarLook.itemClass;
    },
    renderItem: (item: CalendarEntry) => (
      <CalendarItem item={item} months={read(o?.months)} firstDayOfWeek={read(o?.firstDayOfWeek)} />
    ),
    get timeStyle() {
      return calendarLook.time;
    },
    get timeFieldClass(): string {
      return timeFieldClass();
    },
    get segmentClass(): string {
      return calendarLook.segmentClass;
    },
    get separatorStyle() {
      return calendarLook.separator;
    },
    renderSegment: (segment: { label: string }) => <TimeSegment label={segment.label} />,
  };
}

// Terminal

/** The gap between months. A terminal calendar has no extra gap between its rows. */
function datePickerBodyStyle(): ViewStyle | undefined {
  return terminal ? undefined : { gap: calendarLook.monthGap };
}

/** The props a system date picker can express: a name, and bounds as a bare earliest / latest day. */
const systemDateProps: SystemControlProps = {
  takes: ["accessibilityLabel"],
  accepts: { disabledMatcher: (value) => systemBounds(value as DateMatcher) != null },
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A wall-clock `YYYY-MM-DD` day, as `nsh/mobile`'s `DateTimePicker` takes it. A time, a range or
 * no value has no single-day form. */
function systemDay(value: DatePickerValue): string | null {
  return typeof value === "string" && DAY.test(value) ? value : null;
}

/** The bounds a `disabledMatcher` gives the system picker, or `null` when it says more than a bare
 * earliest / latest day. `before` is the earliest allowed day; `after` the latest. */
function systemBounds(
  matcher: DateMatcher | null | undefined,
): { min?: string; max?: string } | null {
  if (matcher == null) return {};
  if (Array.isArray(matcher) || typeof matcher === "function") return null;
  if (!("before" in matcher) && !("after" in matcher)) return null;
  const { before, after } = matcher;
  if (before != null && (typeof before !== "string" || !DAY.test(before))) return null;
  if (after != null && (typeof after !== "string" || !DAY.test(after))) return null;
  return { min: before ?? undefined, max: after ?? undefined };
}
