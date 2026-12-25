// Recording a keyboard shortcut in a field.

import type { InputStyle, ViewRef, ViewStyle } from "nsh";
import { signal, split } from "nsh";
import {
  ShortcutInput as BaseShortcutInput,
  type ShortcutInputProps as BaseShortcutInputProps,
} from "nsh/base";
import { t } from "nsh/i18n";

import {
  fieldFrame,
  fieldLook,
  type FieldLookOptions,
  type FieldSize,
  fieldText,
  fieldTextClass,
  type FieldVariant,
} from "./lib/field-look";
import { controlAccessibilityState, joinFieldState, useFieldControl } from "./lib/field-state";
import { joinClass, lookClasses, placeholderInkClass } from "./lib/look";
import { baseChange, type ChangeDetails, createControllable } from "./lib/state";
import { kbdKeyText } from "./lib/typography";
import { read } from "./lib/utils";

/**
 * `nsh/base`'s ShortcutInput in the look of an `Input`: the same well, text metrics and states,
 * with the recorded shortcut in `Kbd`'s type and the placeholder in `Input`'s. Every base prop
 * passes through; `class`, `style`, `hoverStyle`, `focusStyle`, `focusWithinStyle` and
 * `disabledStyle` go over the look's.
 */
export type ShortcutInputProps = Omit<BaseShortcutInputProps, "onChange"> & {
  /**
   * The shortcut changed: its keystroke text (`"cmd+k"`, `""` for none). The app's `value` makes
   * it controlled; without one the field keeps its own, from `defaultValue`.
   */
  onValueChange?: (value: string, details: ChangeDetails) => void;
  /** The id a `Label htmlFor` or a `FieldLabel` uses to focus this field. */
  id?: string;
  /** Default `default`: the field's fill and edge. `soft`: the theme's faint fill, no resting edge, the focus ring kept. `ghost`: nothing at rest, the focus ring kept.
   * @default "default"
   */
  variant?: FieldVariant;
  /** Edged in the danger tone, its focus edge too. A wrapping `Field` is invalid too.
   * @default false
   */
  invalid?: boolean;
  /** The field's step: `sm`, `md` or `lg`, matching a `Button` of the same size.
   * @default "md"
   */
  size?: FieldSize;
};

/** A field that records a keyboard shortcut. */
export function ShortcutInput(props: ShortcutInputProps) {
  const [, rest] = split(props, [
    "id",
    "ref",
    "variant",
    "invalid",
    "size",
    "class",
    "style",
    "hoverStyle",
    "focusStyle",
    "focusWithinStyle",
    "disabledStyle",
    "disabled",
    "placeholder",
    "value",
    "defaultValue",
    "onValueChange",
    "accessibilityLabel",
    "accessibilityDescribedBy",
    "accessibilityState",
    "onFocus",
    "onBlur",
  ]);
  const shortcut = createControllable<string>({
    get value() {
      return props.value ?? undefined;
    },
    defaultValue: props.defaultValue ?? "",
    onValueChange: (value, details) => props.onValueChange?.(value, details),
  });
  const focused = signal(false);
  const field = joinFieldState({
    invalid: () => !!props.invalid,
    disabled: () => !!props.disabled,
  });
  const fieldRef = signal<ViewRef | undefined>(undefined);
  // A `FieldLabel` or a `Label htmlFor` names it; the app's own name wins.
  const control = useFieldControl(props, {
    focus: () => {
      if (!field.disabled()) fieldRef()?.focus();
    },
  });
  const look = shortcutInputLook({
    variant: () => props.variant,
    invalid: field.invalid,
    disabled: field.disabled,
    focused: () => focused(),
    size: () => props.size,
    recorded: () => shortcut.value() !== "",
  });
  const placeholder = () => {
    if (focused() && shortcut.value() === "") return t("ui.shortcutInput.recording");
    return props.placeholder ?? t("ui.shortcutInput.placeholder");
  };
  return (
    <BaseShortcutInput
      {...rest}
      disabled={field.disabled()}
      ref={(view) => {
        fieldRef.set(view);
        if (typeof props.ref === "function") props.ref(view);
      }}
      value={shortcut.value()}
      placeholder={placeholder()}
      onChange={(event) => shortcut.setValue(event.value, baseChange())}
      accessibilityLabel={control.label()}
      accessibilityDescribedBy={control.describedBy()}
      accessibilityState={controlAccessibilityState(field, props)}
      onFocus={() => {
        focused.set(true);
        props.onFocus?.();
      }}
      onBlur={() => {
        focused.set(false);
        props.onBlur?.();
      }}
      class={joinClass(look.class, props.class)}
      style={[look.style, props.style ?? null]}
      hoverStyle={[look.hoverStyle ?? null, props.hoverStyle ?? null]}
      focusStyle={[look.focusStyle, props.focusStyle ?? null]}
      focusWithinStyle={[look.focusWithinStyle, props.focusWithinStyle ?? null]}
      disabledStyle={props.disabledStyle ?? null}
    />
  );
}

// Private helpers

const textOptions = (o?: FieldLookOptions) => ({
  disabled: !!read(o?.disabled),
  size: read(o?.size),
});

/** An `Input`'s well and text; a recorded shortcut takes `Kbd`'s type. */
function shortcutInputLook(o: FieldLookOptions & { recorded: () => boolean }) {
  const look = fieldLook({ ...o, focusState: "focus" });
  return {
    get class(): string {
      return (
        joinClass(
          joinClass(look.class, fieldTextClass(textOptions(o))),
          `whitespace-nowrap overflow-hidden data-empty:${placeholderInkClass}`,
        ) ?? ""
      );
    },
    get style(): ViewStyle {
      return {
        ...lookClasses(fieldFrame(o)).rest,
        ...fieldText(textOptions(o)),
        flex: undefined,
        // The host is a box around its text, not a text field: it keeps one centred line itself.
        justifyContent: "center",
        ...(o.recorded() ? kbdKeyText() : null),
      } as InputStyle;
    },
    get hoverStyle(): ViewStyle | undefined {
      return look.hoverStyle;
    },
    get focusStyle(): ViewStyle {
      return look.focusStyle;
    },
    get focusWithinStyle(): ViewStyle {
      return look.focusWithinStyle;
    },
  };
}
