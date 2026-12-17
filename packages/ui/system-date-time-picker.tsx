// SystemDateTimePicker: the system's date and time picker on iOS and Android
// (`nsh-system-controls`), the library's date picker and time field everywhere else, behind one
// value.
import type { StyleProp, ViewStyle } from "nsh";
import { platform } from "nsh";
import {
  DateTimePicker as SystemDateTimePickerControl,
  type DateTimePickerMode,
} from "nsh-system-controls";

import { colors } from "../theme";
import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  type DateMatcher,
  type HourCycle,
} from "./date-picker";
import type { PopupPositioning } from "./lib/popup";
import { baseChange, createControllable, type ChangeDetails } from "./lib/state";
import { TimeField } from "./time-field";

/** What a `SystemDateTimePicker` picks: a day, a time of day, or both. */
export type SystemDateTimePickerMode = DateTimePickerMode;

/**
 * The props of a `SystemDateTimePicker`: one value on every platform, so an app swaps the import
 * and keeps its code.
 *
 * The value is a wall-clock string in the mode's form — `"2026-11-17"` for a day, `"09:30"` for a
 * time, `"2026-11-17T09:30"` for both — as `nsh/base`'s `DatePicker` and `TimeField` write it, so
 * an app's state does not change shape with the platform. `null` is no value: the system's picker
 * then shows the present day and time, and the drawn one its placeholder.
 *
 * `mode`, `value`, `defaultValue`, `onValueChange`, `min`, `max`, `disabled` and
 * `accessibilityLabel` mean the same thing wherever the picker comes from. Where the library draws
 * it, the picker is a popup: the props that place and style that popup are the drawn one's alone,
 * in this library's words (`side`, `align`, `sideOffset`, `collisionPadding`), and the system's
 * ignores them. `minuteInterval` reaches the system's picker only: the drawn one steps minutes at
 * full precision, and a value a coarser step would rule out is the app's to reject.
 *
 * `min` and `max` bound the days the drawn calendar offers; its popup's time row is not bounded
 * (a calendar bounds days, not times), so an app that must hold a time of day inside bounds checks
 * the value it gets. The system's picker enforces both.
 */
export interface SystemDateTimePickerProps extends PopupPositioning {
  /** What it picks: a day, a time of day, or both.
   * @default "date"
   */
  mode?: SystemDateTimePickerMode;
  /** The value, in the mode's form (controlled). `null` is none; leave it out and the picker keeps
   * its own (`defaultValue`). */
  value?: string | null;
  /** The value at first, while `value` is not set.
   * @default null
   */
  defaultValue?: string | null;
  /** The user picked a value, in the mode's form, or cleared it (`null`: the drawn popup's clear
   * button, `cleanable`); `details` says how (`reason: "none"`: the system's picker and `nsh/base`
   * carry no reason for a choice). */
  onValueChange?: (value: string | null, details: ChangeDetails) => void;
  /** The earliest day the user can pick, in the mode's form (its time is not a bound: see above). */
  min?: string | null;
  /** The latest day the user can pick, in the mode's form (its time is not a bound either). */
  max?: string | null;
  /** The minutes offered are this many apart: 1 to 30, a divisor of 60. The system's picker only. */
  minuteInterval?: number;
  /** It cannot be changed (default false). */
  disabled?: boolean;
  /** A clear button while there is a value. The drawn picker only. */
  cleanable?: boolean;
  /** What screen readers say with its value: what it sets ("Due date"). */
  accessibilityLabel?: string | null;
  /** Tailwind classes on the picker's trigger, or on the time field. */
  class?: string;
  /** The picker's own style, over the look's. */
  style?: StyleProp<ViewStyle>;
  /** The id UI tests find the picker by. */
  testID?: string;
  /** The popup's own style, over the look's. The drawn picker only. */
  popupStyle?: StyleProp<ViewStyle>;
  /** How many months the popup shows at once (1 to 3). The drawn picker only.
   * @default 1
   */
  numberOfMonths?: number;
  /** The first day of the week, 0 for Sunday. The drawn picker only.
   * @default 0
   */
  firstDayOfWeek?: number;
  /** The clock the popup's time row reads. The drawn picker only. */
  hourCycle?: HourCycle;
}

/**
 * The platforms whose picker `nsh-system-controls` draws, decided once for the module: iOS and
 * Android, outside a terminal (where the system draws nothing and the module's control takes no room).
 */
const system =
  (platform.os === "ios" || platform.os === "android") && platform.idiom !== "terminal";

/**
 * The value a picker reports and what it does with it: the branches read the value here, so both
 * platforms land in the same state.
 */
interface Pick {
  /** The value at hand, in the mode's form; `null` is none. */
  value: () => string | null;
  /** A pick, or a clear: reported to the app, and kept when the app does not hold the value. */
  pick: (value: string | null) => void;
}

interface BranchProps {
  props: SystemDateTimePickerProps;
  pick: Pick;
}

/** A date and time picker: the system's on iOS and Android, this library's controls elsewhere. */
export function SystemDateTimePicker(props: SystemDateTimePickerProps) {
  const value = createControllable<string | null>({
    // Read the app's `value` where the value is read: the picker follows it on every render.
    get value() {
      return props.value;
    },
    defaultValue: props.defaultValue ?? null,
    onValueChange: (next, details) => props.onValueChange?.(next, details),
  });
  const pick: Pick = {
    value: value.value,
    pick: (next) => {
      value.setValue(next, baseChange());
    },
  };
  return system ? (
    <SystemBranch props={props} pick={pick} />
  ) : (
    <LibraryBranch props={props} pick={pick} />
  );
}

/** The system's picker, given this library's props: every prop it honors passes through. */
function SystemBranch(props: BranchProps) {
  // Props as attributes, never a prebuilt object: an attribute is read live, so a later value,
  // bound or `disabled` reaches the system's control.
  const own = props.props;
  return (
    <SystemDateTimePickerControl
      class={own.class}
      style={[{ accentColor: colors.primary }, own.style]}
      testID={own.testID}
      mode={own.mode ?? "date"}
      value={props.pick.value()}
      min={own.min}
      max={own.max}
      minuteInterval={own.minuteInterval}
      disabled={own.disabled}
      accessibilityLabel={own.accessibilityLabel}
      onChange={(event) => props.pick.pick(event.value)}
    />
  );
}

/**
 * The library's picker, given this library's props: a `TimeField` for a time of day, a `DatePicker`
 * (its popup holding the calendar and, for both, a time row) for a day or both.
 */
function LibraryBranch(props: BranchProps) {
  return (props.props.mode ?? "date") === "time" ? (
    <TimeBranch props={props.props} pick={props.pick} />
  ) : (
    <DayBranch props={props.props} pick={props.pick} />
  );
}

/** A time of day in the library's `TimeField`, its bounds kept. */
function TimeBranch(props: BranchProps) {
  const own = props.props;
  return (
    <TimeField
      value={props.pick.value() ?? undefined}
      min={own.min ?? undefined}
      max={own.max ?? undefined}
      disabled={own.disabled}
      accessibilityLabel={own.accessibilityLabel}
      class={own.class}
      style={own.style}
      testID={own.testID}
      onValueChange={(value) => props.pick.pick(value)}
    />
  );
}

/** A day, or a day and a time, in the library's `DatePicker` and its popup. */
function DayBranch(props: BranchProps) {
  const own = props.props;
  // The bounds a calendar honors are the days it does not let the user pick: `min` and `max` are
  // its `before` and `after`, each the day it falls on, since a calendar bounds days and not times.
  const day = (value: string | null | undefined) =>
    value == null ? undefined : value.slice(0, 10);
  const bounds = (): DateMatcher | undefined => {
    if (own.min == null && own.max == null) return undefined;
    return { before: day(own.min), after: day(own.max) };
  };
  return (
    <DatePicker
      value={props.pick.value()}
      disabled={own.disabled}
      cleanable={own.cleanable}
      onValueChange={(next) => {
        // A single date (or a day and a time) is one string; a range is not this picker's.
        props.pick.pick(
          typeof next === "string" ? next : Array.isArray(next) ? (next[0] ?? null) : null,
        );
      }}
    >
      <DatePickerTrigger
        class={own.class}
        style={own.style}
        testID={own.testID}
        accessibilityLabel={own.accessibilityLabel ?? undefined}
      />
      <DatePickerContent
        disabledMatcher={bounds()}
        timePrecision={own.mode === "dateTime" ? "minute" : undefined}
        side={own.side}
        align={own.align}
        sideOffset={own.sideOffset}
        collisionPadding={own.collisionPadding}
        popupStyle={own.popupStyle}
        numberOfMonths={own.numberOfMonths}
        firstDayOfWeek={own.firstDayOfWeek}
        hourCycle={own.hourCycle}
      />
    </DatePicker>
  );
}
