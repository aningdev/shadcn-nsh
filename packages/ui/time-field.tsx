// A time field: the well of `timeFieldClass` and the segments of the date picker's time row, and the
// `TimeField` that wears them.

import type { ViewRef } from "nsh";
import { signal, split } from "nsh";
import { TimeField as BaseTimeField, type TimeFieldProps as BaseTimeFieldProps } from "nsh/base";
import { DateTimePicker as SystemDateTimePicker } from "nsh/mobile";

import { systemControls } from "../theme";
import { calendarLook, TimeSegment } from "./calendar";
import { timeFieldLook } from "./lib/field-look";
import { joinFieldState } from "./lib/field-state";
import { useLabelName, useLabelTarget } from "./lib/label-target";
import { fitsSystemControl, type SystemControlProps } from "./lib/system-props";
import { joinClass } from "./lib/utils";

/**
 * `nsh/base`'s TimeField in the look of `timeFieldLook`, its segments and its `:` the ones of the
 * date picker's time row (`calendarLook.segmentClass`, `calendarLook.separator`, `TimeSegment`),
 * so a field on a page and the one in a calendar's popup read alike. Every base prop passes
 * through; `class`, `style`, `hoverStyle`, `focusWithinStyle`, `disabledStyle`, `segmentClass`,
 * `separatorStyle` and `renderSegment` go over the look's.
 *
 * Those come from the calendar's look: a time field is the date picker's time row, so the two read
 * it from `calendar.tsx` rather than each keeping a copy.
 *
 * Inside a `Field` it follows the field's `invalid` and `disabled`, and the field's `FieldLabel`
 * names it for screen readers.
 */
export type TimeFieldProps = BaseTimeFieldProps & {
  /** The id a `Label htmlFor` or a `FieldLabel` uses to reach this field. */
  id?: string;
};

/** A time of day, one segment at a time. */
export function TimeField(props: TimeFieldProps) {
  const [, rest] = split(props, [
    "id",
    "class",
    "style",
    "hoverStyle",
    "focusWithinStyle",
    "disabledStyle",
    "segmentClass",
    "separatorStyle",
    "renderSegment",
    "value",
    "defaultValue",
    "onChange",
    "disabled",
    "accessibilityLabel",
    "ref",
  ]);
  const field = joinFieldState({ disabled: () => !!props.disabled });
  const fieldRef = signal<ViewRef | undefined>(undefined);
  // The field's one control: its label's text is its name, and a press on the label asks for the
  // keys through the field's own view (the segments keep their own focus inside it).
  const key = useLabelTarget(() => props.id, {
    focus: () => {
      if (!field.disabled()) fieldRef()?.focus();
    },
  });
  const name = useLabelName(key);
  const look = timeFieldLook({
    invalid: field.invalid,
    disabled: field.disabled,
  });
  // The shell owns the one value both drawings show: the drawn field is controlled by it, so a
  // time picked from the system picker survives a switch to the drawn field and back. `value`
  // that is `null` is uncontrolled, as in `nsh/base`.
  const picked = signal(false);
  const chosen = signal(props.defaultValue ?? "00:00");
  const value = () => {
    if (props.value != null) return props.value;
    return picked() ? chosen() : (props.defaultValue ?? "00:00");
  };
  const change = (event: { value: string }) => {
    if (props.value == null) {
      picked.set(true);
      chosen.set(event.value);
    }
    props.onChange?.(event);
  };
  const system = () =>
    systemControls() && fitsSystemControl(props, systemTimeProps) && !field.invalid();
  const drawn = (
    <BaseTimeField
      {...rest}
      value={value()}
      onChange={change}
      ref={(view) => {
        fieldRef.set(view ?? undefined);
        if (typeof props.ref === "function") props.ref(view);
      }}
      disabled={field.disabled()}
      accessibilityLabel={props.accessibilityLabel ?? name()}
      class={joinClass(look.class, props.class)}
      style={[look.style, props.style ?? null]}
      hoverStyle={[look.hoverStyle ?? null, props.hoverStyle ?? null]}
      focusWithinStyle={[look.focusWithinStyle, props.focusWithinStyle ?? null]}
      disabledStyle={[look.disabledStyle, props.disabledStyle ?? null]}
      segmentClass={props.segmentClass ?? calendarLook.segmentClass}
      separatorStyle={[calendarLook.separator, props.separatorStyle ?? null]}
      renderSegment={props.renderSegment ?? ((segment) => <TimeSegment label={segment.label} />)}
    />
  );
  return (
    <If when={system()} else={drawn}>
      <SystemDateTimePicker
        mode="time"
        value={systemTime(value()) ?? undefined}
        min={systemTime(props.min) ?? undefined}
        max={systemTime(props.max) ?? undefined}
        disabled={field.disabled()}
        accessibilityLabel={props.accessibilityLabel ?? name()}
        testID={props.testID}
        onChange={(event) => change({ value: event.value })}
      />
    </If>
  );
}

/** A wall-clock `HH:mm` time, as `nsh/mobile`'s `DateTimePicker` takes it; one with seconds has no
 * form in a minute picker. */
function systemTime(value: string | null | undefined): string | null {
  return typeof value === "string" && /^\d{2}:\d{2}$/.test(value) ? value : null;
}

/** The props a system time picker can express: the value and its bounds in `HH:mm`, minute
 * precision, a name, and the field's own state. A second, an hour cycle, a look override or a
 * `ref` (which has no system view to point at) keeps the drawn field. */
const systemTimeProps: SystemControlProps = {
  takes: ["id", "disabled", "accessibilityLabel", "onChange", "testID"],
  accepts: {
    value: (value) => systemTime(value as string) != null,
    defaultValue: (value) => systemTime(value as string) != null,
    min: (value) => systemTime(value as string) != null,
    max: (value) => systemTime(value as string) != null,
    precision: (value) => value === "minute",
  },
};
