// A date field: the locale's order of day, month and year (and, to the minute, the time), typed one
// segment at a time in the well and segments of the date picker.

import type { InputRef, JSX, ViewProps, ViewStyle } from "nsh";
import { effect, keymap, locale, localeSettings, signal, Text, untracked, View } from "nsh";
import { Input } from "nsh/base";

import { terminal } from "../theme";
import { TimeSegment, calendarLook } from "./lib/calendar-look";
import {
  dateFieldBoundsOf,
  dateFieldCompare,
  dateFieldEmpty,
  dateFieldFieldsOf,
  dateFieldHourCycle,
  dateFieldLayout,
  dateFieldNormalizeValue,
  dateFieldSegmentsOf,
  dateFieldStep,
  dateFieldTypeDigit,
  dateFieldTypePeriod,
  dateFieldValueOf,
  type DateFieldBuffer,
  type DateFieldFields,
  type DateFieldFormat,
  type DateFieldSegment,
  type DateFieldStep,
  type DateFieldType,
} from "./lib/date-field";
import { fieldLook, fieldSize, timeFieldClass } from "./lib/field-look";
import { controlAccessibilityState, joinFieldState, useFieldControl } from "./lib/field-state";
import { joinClass } from "./lib/look";
import { changeDetails, createControllable, type ChangeDetails } from "./lib/state";
import { pointer, type Live } from "./lib/utils";

/** Why a date field's value changed: typing, a step key, or a segment cleared. */
export type DateInputChangeReason = "input" | "step" | "clear";

/** The props of a `DateInput`: its value, bounds and the segments' look. */
export type DateInputProps = {
  /** The id a `Label htmlFor` or a `FieldLabel` uses to reach this field. */
  id?: string;
  /**
   * The value: `YYYY-MM-DD` for a day, `YYYY-MM-DDTHH:mm` when the field shows the time too, and
   * `null` while a shown segment is empty. The app's `value` makes it controlled; without one the
   * field keeps its own value, from `defaultValue`.
   */
  value?: string | null;
  /** The value the field starts with, when the app does not control it. */
  defaultValue?: string | null;
  /**
   * The value changed: the value now (`null` while a shown segment is empty), and why.
   */
  onValueChange?: (value: string | null, details: ChangeDetails<DateInputChangeReason>) => void;
  /**
   * What the field shows: `day` the date alone; `minute` the date and the time to the minute.
   * @default "day"
   */
  granularity?: "day" | "minute";
  /** The earliest value: a value before it is marked invalid. */
  min?: string;
  /** The latest value: a value after it is marked invalid. */
  max?: string;
  /**
   * The value is outside `min`/`max`: the field's edge turns to the danger tone. A wrapping `Field`
   * is invalid too.
   * @default false
   */
  invalid?: boolean;
  /** The field cannot be used: its segments do not take the keys. */
  disabled?: boolean;
  /** The value is not the user's to change: the segments do not take the keys. */
  readOnly?: boolean;
  ref?: ViewProps["ref"];
  class?: ViewProps["class"];
  style?: ViewProps["style"];
  hoverStyle?: ViewProps["hoverStyle"];
  focusWithinStyle?: ViewProps["focusWithinStyle"];
  disabledStyle?: ViewProps["disabledStyle"];
  /** What screen readers call the field; a `FieldLabel` names it when this is left out. */
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewProps["accessibilityDescribedBy"];
  accessibilityState?: ViewProps["accessibilityState"];
  /** The id tests and tools use to reach the field; segments add their type (`year`, `month`, …). */
  testID?: string;
  /** The classes of one segment, over the calendar's `segmentClass`. */
  segmentClass?: string;
  segmentStyle?: ViewStyle;
  /** The classes of the literals between segments. */
  separatorClass?: string;
  separatorStyle?: ViewProps["style"];
  /** Draws one segment's text; the default is a `TimeSegment` with the segment's text. */
  renderSegment?: (segment: DateFieldSegment) => JSX.Element;
};

// physical: these are keymap key names, not sides; `left` is the ArrowLeft key.
const KEY_NAMES: Record<string, string> = {
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  pageup: "PageUp",
  pagedown: "PageDown",
  home: "Home",
  end: "End",
  backspace: "Backspace",
  delete: "Delete",
  enter: "Enter",
  space: " ",
};

/** The app's test id, extended by the segment's type; the library invents no name. */
function segmentTestID(root: string | undefined, type: DateFieldType): string | undefined {
  return root === undefined ? undefined : `${root}-${type}`;
}

/**
 * A date (or a date and a time) typed one segment at a time. The segments follow the locale's
 * order and literals, and share the date picker's look: the well of `dateInputLook`, the segments
 * of `calendarLook.segmentClass` and its `TimeSegment`, the literals of `calendarLook.separator`.
 */
export function DateInput(props: DateInputProps) {
  const format = (): DateFieldFormat => ({
    locale: locale(),
    hourCycle: dateFieldHourCycle(localeSettings().hourCycle),
    granularity: props.granularity ?? "day",
  });
  const normalize = (value: string | null | undefined): string | null =>
    value ? dateFieldNormalizeValue(value, format()) : null;
  const initial = normalize(props.value !== undefined ? props.value : props.defaultValue);
  const value = createControllable<string | null, DateInputChangeReason>({
    get value() {
      return props.value;
    },
    defaultValue: initial,
    onValueChange: (next, details) => props.onValueChange?.(next, details),
  });
  const fields = signal<DateFieldFields>(
    initial ? dateFieldFieldsOf(initial, format()) : dateFieldEmpty(),
  );
  const buffer = signal<DateFieldBuffer>(null);
  // The value this layer last read or reported. An app that writes the same value again does not
  // reset the segments being typed.
  const reported = signal<string | null>(initial);
  const focused = signal<DateFieldType | null>(null);
  const refs = new Map<DateFieldType, InputRef>();

  // A controlled value written by the app fills the segments, unless it is the value the field
  // already has (a rejected change leaves them as they were).
  effect(() => {
    const external = props.value;
    if (external === undefined) return;
    const next = normalize(external);
    untracked(() => {
      if (next === reported()) return;
      reported.set(next);
      fields.set(next ? dateFieldFieldsOf(next, format()) : dateFieldEmpty());
      buffer.set(null);
    });
  });

  const range = () => {
    const next = dateFieldValueOf(fields(), format());
    if (!next) return false;
    if (props.min && dateFieldCompare(next, props.min) < 0) return true;
    if (props.max && dateFieldCompare(next, props.max) > 0) return true;
    return false;
  };
  const field = joinFieldState({
    invalid: () => !!props.invalid || range(),
    disabled: () => !!props.disabled,
  });
  const control = useFieldControl(props, {
    focus: () => {
      const shown = dateFieldSegmentsOf(fields(), null, format());
      const first = shown.find((segment) => segment.editable);
      if (first) refs.get(first.type as DateFieldType)?.focus();
    },
  });
  const look = dateInputLook({
    invalid: field.invalid,
    disabled: field.disabled,
  });
  const segments = () => dateFieldSegmentsOf(fields(), buffer(), format());
  const editable = () =>
    segments().filter((segment) => segment.editable) as (DateFieldSegment & {
      type: DateFieldType;
    })[];

  const apply = (
    nextFields: DateFieldFields,
    nextBuffer: DateFieldBuffer,
    reason: DateInputChangeReason,
  ) => {
    fields.set(nextFields);
    buffer.set(nextBuffer);
    if (nextBuffer) return;
    const next = dateFieldValueOf(nextFields, format());
    if (next === reported()) return;
    reported.set(next);
    value.setValue(next, changeDetails({ reason, source: "keyboard" }));
  };

  const finish = () => {
    if (buffer()) apply(fields(), null, "input");
  };

  const move = (type: DateFieldType, direction: 1 | -1): boolean => {
    const shown = editable();
    const index = shown.findIndex((segment) => segment.type === type);
    if (index === -1) return false;
    const next = shown[index + direction];
    if (!next) return false;
    refs.get(next.type)?.focus();
    return true;
  };

  const step = (type: DateFieldType, how: DateFieldStep) => {
    buffer.set(null);
    apply(dateFieldStep(fields(), type, how, format()), null, "step");
  };

  const literal = (key: string): boolean =>
    dateFieldLayout(format()).some((part) => part.type === "literal" && part.text.includes(key));

  const handleKey = (type: DateFieldType, key: string) => {
    if (field.disabled() || props.readOnly) return;
    const digit = /^(?:Digit|Numpad)?([0-9])$/.exec(key)?.[1];
    if (digit !== undefined) {
      const typed = dateFieldTypeDigit(fields(), buffer(), type, digit, format());
      apply(typed.fields, typed.done ? null : typed.buffer, "input");
      if (typed.done) move(type, 1);
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      const period = dateFieldTypePeriod(fields(), key, format());
      if (period) {
        apply(period, null, "input");
        if (type === "dayPeriod") move(type, 1);
      }
      return;
    }
    if (key.length === 1 && (literal(key) || key.trim() === "")) {
      finish();
      move(type, 1);
      return;
    }
    switch (key) {
      case "ArrowUp":
        step(type, "up");
        return;
      case "ArrowDown":
        step(type, "down");
        return;
      case "PageUp":
        step(type, "pageUp");
        return;
      case "PageDown":
        step(type, "pageDown");
        return;
      case "Home":
        step(type, "start");
        return;
      case "End":
        step(type, "end");
        return;
      case "ArrowLeft":
        finish();
        move(type, -1);
        return;
      case "ArrowRight":
        finish();
        move(type, 1);
        return;
      case "Enter":
        finish();
        return;
      case "Backspace": {
        const typed = buffer();
        if (typed && typed.type === type && typed.text.length > 1) {
          const text = typed.text.slice(0, -1);
          const [min, max] = dateFieldBoundsOf(type, fields(), format());
          const number = Number(text);
          fields.set({
            ...fields(),
            [type]: number >= min && number <= max ? number : null,
          });
          buffer.set({ type, text });
          return;
        }
        if (fields()[type] !== null) {
          apply({ ...fields(), [type]: null }, null, "clear");
          return;
        }
        move(type, -1);
        return;
      }
      case "Delete":
        apply({ ...fields(), [type]: null }, null, "clear");
        return;
    }
  };

  // A native input keeps the keys that edit it, so the keys go through the keymap while a segment
  // has the focus: its own typed digits, the separators, the arrows and the clearing keys.
  effect(() => {
    const type = focused();
    if (!type) return;
    const bindings: Record<string, () => void> = {};
    for (const [name, key] of Object.entries(KEY_NAMES)) {
      bindings[name] = () => handleKey(type, key);
    }
    for (let digit = 0; digit <= 9; digit++) {
      bindings[String(digit)] = () => handleKey(type, String(digit));
    }
    for (const letter of ["a", "p"]) bindings[letter] = () => handleKey(type, letter);
    for (const separator of ["/", "-", ".", ","]) {
      bindings[separator] = () => handleKey(type, separator);
    }
    return keymap.bind(bindings, { when: "always" });
  });

  return (
    <View
      ref={(view) => {
        if (typeof props.ref === "function") props.ref(view);
      }}
      class={joinClass(look.class, props.class)}
      style={[look.style, props.style ?? null]}
      hoverStyle={[look.hoverStyle ?? null, props.hoverStyle ?? null]}
      focusWithinStyle={[look.focusWithinStyle ?? null, props.focusWithinStyle ?? null]}
      disabledStyle={[look.disabledStyle ?? null, props.disabledStyle ?? null]}
      accessibilityLabel={control.label()}
      accessibilityDescribedBy={control.describedBy()}
      accessibilityState={controlAccessibilityState(field, props)}
      testID={props.testID}
      onFocusOut={finish}
    >
      <Each of={segments()} key={(segment) => segment.key}>
        {(item) => {
          const segment = item();
          if (segment.type === "literal") {
            return (
              <Text
                class={props.separatorClass}
                style={[calendarLook.separator, props.separatorStyle ?? null]}
              >
                {segment.text}
              </Text>
            );
          }
          const type = segment.type;
          return (
            <View
              class={joinClass(
                calendarLook.segmentClass,
                joinClass(focused() === type ? "bg-primary" : undefined, props.segmentClass),
              )}
              style={[props.segmentStyle ?? null, { position: "relative" }]}
              onPress={() => refs.get(type)?.focus()}
              testID={segmentTestID(props.testID, type)}
            >
              <Input
                ref={(input) => {
                  if (input) refs.set(type, input);
                  else refs.delete(type);
                }}
                value=""
                disabled={field.disabled()}
                readonly={props.readOnly}
                role="spinbutton"
                accessibilityLabel={segment.label}
                accessibilityValue={{ text: segment.text }}
                onFocus={() => focused.set(type)}
                onBlur={() => focused.set(null)}
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  bottom: 0,
                  left: 0,
                  opacity: 0,
                }}
              />
              {props.renderSegment ? (
                props.renderSegment(segment)
              ) : (
                <TimeSegment
                  label={segment.text}
                  class={
                    focused() === type
                      ? "text-primary-foreground"
                      : segment.empty
                        ? "text-muted-foreground"
                        : undefined
                  }
                />
              )}
            </View>
          );
        }}
      </Each>
    </View>
  );
}

/**
 * The well around the segments: `fieldLook`'s fill, corners, edge and focus ring, the box of
 * `timeFieldClass`, and a quiet face while disabled.
 */
function dateInputLook(o: { invalid: Live<boolean>; disabled: Live<boolean> }) {
  const box = (): ViewStyle => ({
    height: fieldSize.height,
    // density: the date picker's time well, 8 points in with a pointer and 12 on touch.
    paddingHorizontal: pointer ? 8 : 12,
  });
  const well = fieldLook({
    invalid: o.invalid,
    disabled: o.disabled,
    style: box,
  });
  return {
    get class(): string {
      return terminal ? timeFieldClass() : well.class;
    },
    get style(): ViewStyle {
      return well.style;
    },
    get hoverStyle(): ViewStyle | undefined {
      return well.hoverStyle;
    },
    get focusWithinStyle(): ViewStyle {
      return well.focusWithinStyle;
    },
    get disabledStyle(): ViewStyle {
      return well.disabledStyle;
    },
  };
}
