// Typing a one-time code.

import type { StyleProp, ViewStyle } from "nsh";
import { signal, split } from "nsh";
import {
  OtpInput as BaseOtpInput,
  type OtpInputProps as BaseOtpInputProps,
  type OtpInputRef,
} from "nsh/base";

import { colors, control, font, type Tone, toneColor, toneTint } from "../theme";
import {
  fieldCornerClass,
  fieldDrawn,
  fieldEdgeClass,
  type FieldLook,
  wellEdgeClasses,
} from "./lib/field-edge";
import { fieldDisabledClass, fieldLook, type FieldSize, type FieldVariant } from "./lib/field-look";
import { controlAccessibilityState, joinFieldState, useFieldControl } from "./lib/field-state";
import { joinClass, lookClasses, weightClass } from "./lib/look";
import { createRejectShake } from "./lib/motion";
import { baseChange, type ChangeDetails, createControllable } from "./lib/state";
import { tabularNumerals } from "./lib/typography";
import { type Live, pointer, read } from "./lib/utils";

/**
 * `nsh/base`'s OtpInput in the look of `otpCellLook`. Every base prop passes through; the cell
 * and caret props go over the look's.
 */
export type OtpInputProps = Omit<BaseOtpInputProps, "length" | "onChange"> & {
  /** How many cells the code has: one per digit (`nsh/base`'s `length`, which is required there). */
  maxLength: number;
  /**
   * The code changed: the code now, and why — `reason: "none"` for the typing, deleting or pasting
   * `nsh/base` reports without a reason. The app's `value` makes it controlled; without one the
   * field keeps the code itself, from `defaultValue`.
   */
  onValueChange?: (value: string, details: ChangeDetails) => void;
  /** The id a `Label htmlFor` or a `FieldLabel` uses to focus this code field. */
  id?: string;
  /** A cell's size classes (`otpCells` by default).
   * @default otpCells
   */
  cells?: string;
  /** The cells' step: `sm`, `md` or `lg`, each cell as tall as a field at that step.
   * @default "md"
   */
  size?: FieldSize;
  /** The cells' variant, as `Input`'s: `default` the field's fill and edge, `soft` a faint fill
   * without a resting edge, `ghost` neither until the keys are in it.
   * @default "default"
   */
  variant?: FieldVariant;
  /** Edged in the danger tone, its focus edge too. A wrapping `Field` is invalid too.
   * @default false
   */
  invalid?: boolean;
  /** A verdict: every cell edged and tinted in its tone. */
  tone?: Live<Tone | undefined>;
  /**
   * Shakes the cells each time this becomes a new number (a code the check refused). The tone
   * only recolours them. Less motion plays nothing.
   */
  reject?: number;
};

/** A one-time code's cells. */
export function OtpInput(props: OtpInputProps) {
  const [, rest] = split(props, [
    "id",
    "maxLength",
    "ref",
    "value",
    "defaultValue",
    "onValueChange",
    "class",
    "groupClass",
    "cells",
    "size",
    "variant",
    "invalid",
    "tone",
    "reject",
    "style",
    "cellClass",
    "cellStyle",
    "caretClass",
    "caretStyle",
    "accessibilityLabel",
    "accessibilityState",
  ]);
  const field = joinFieldState({
    invalid: () => !!props.invalid,
    disabled: () => !!props.disabled,
  });
  const code = createControllable<string>({
    get value() {
      return props.value === undefined ? undefined : (props.value ?? "");
    },
    defaultValue: props.defaultValue ?? "",
    onValueChange: (value, details) => props.onValueChange?.(value, details),
  });
  const fieldRef = signal<OtpInputRef | undefined>(undefined);
  // A `FieldLabel` or a `Label htmlFor` names it; the app's own name wins.
  const fieldControl = useFieldControl(props, {
    focus: () => {
      if (!field.disabled()) fieldRef()?.focus();
    },
  });
  const look = otpCellLook({
    cells: () => props.cells,
    size: () => props.size,
    variant: () => props.variant,
    invalid: field.invalid,
    disabled: field.disabled,
    tone: props.tone,
  });
  const shake = createRejectShake(() => props.reject);
  // An idle field passes no style of its own: an empty transform would be a different box to the
  // look spread on `nsh/base` in the reference page.
  const fieldStyle = (): StyleProp<ViewStyle> | undefined => {
    const moved = shake.style();
    return props.style || moved ? [props.style ?? null, moved] : undefined;
  };
  return (
    <BaseOtpInput
      {...rest}
      ref={(otp) => {
        fieldRef.set(otp);
        if (typeof props.ref === "function") props.ref(otp);
      }}
      disabled={field.disabled()}
      length={props.maxLength}
      value={code.value()}
      onChange={(event) => code.setValue(event.value, baseChange())}
      accessibilityLabel={fieldControl.label()}
      accessibilityDescribedBy={fieldControl.describedBy()}
      accessibilityState={controlAccessibilityState(field, props)}
      style={fieldStyle()}
      class={joinClass(look.fit, props.class)}
      groupClass={joinClass(look.fit, props.groupClass)}
      cellClass={joinClass(look.cellClass, props.cellClass)}
      cellStyle={[look.cellStyle, props.cellStyle ?? null]}
      caretClass={joinClass(look.caretClass, props.caretClass)}
      caretStyle={[look.caretStyle, props.caretStyle ?? null]}
    />
  );
}

// Shared OTP primitives

/**
 * The cells of a code: every cell is tall and wide enough for a finger on touch and a pointer on
 * desktop, growing one even step at a time (`sm` 32×40, `md` 36×44, `lg` 40×48 with a pointer;
 * 40×48, 44×52, 48×56 on touch). They narrow together (`shrink min-w-0`) where the code is wider
 * than the room it has, a narrow phone's card.
 *
 * density: the digit is larger than a field's text, one even step per size: 16/18/20 with a pointer
 * and 18/20/22 on touch.
 */
function otpCellsFor(size: FieldSize = "md"): string {
  const step = size === "sm" ? -1 : size === "lg" ? 1 : 0;
  const width = (pointer ? 36 : 44) + 4 * step;
  const height = (pointer ? 44 : 52) + 4 * step;
  const digit = (pointer ? 18 : 20) + 2 * step;
  // font: the digit steps with the cell, one even point per size either side of `md`.
  return `w-[${width}px] h-[${height}px] text-[${digit}px] ${tabularNumerals} shrink min-w-0`;
}

/** The `md`-step cells of a code, for an app that draws its own cells. */
export const otpCells = otpCellsFor();

// Private helpers & looks

/** Options of `otpCellLook`. */
interface OtpCellOptions {
  /** A cell's size classes (`otpCells` by default; a PIN's are larger). */
  cells?: Live<string | undefined>;
  /** The cells' step: `sm`, `md` or `lg`. */
  size?: Live<FieldSize | undefined>;
  /** The cells' variant: `default`, `soft` or `ghost`. */
  variant?: Live<FieldVariant | undefined>;
  /** A verdict: every cell edged and tinted in its tone (or a function reading it). */
  tone?: Live<Tone | undefined>;
  /** The cells' edge and focus ring take the danger tone. */
  invalid?: Live<boolean>;
  /** Disabled: the verdict yields to the disabled look. */
  disabled?: Live<boolean>;
}

const FILLED_FOCUS_CLASS = {
  line: {
    "primary-line": "data-filled:focus:border-b-primary-line",
    ring: "data-filled:focus:border-b-ring",
  },
  edge: {
    "primary-line": "data-filled:focus:border-primary-line",
    ring: "data-filled:focus:border-ring",
  },
} as const;

/**
 * A filled cell's edge with the keys, in the fields' focus colour. A line under a cell whose sides
 * are drawn would meet them in another color, which breaks the corners open: there the focus tints
 * the whole edge, as `wellEdgeClasses` does.
 */
function filledFocusClass(field: FieldLook): string {
  const place = field.focusLine && field.edges === "bottom" ? "line" : "edge";
  return FILLED_FOCUS_CLASS[place][field.focusColor];
}

/**
 * A one-time code's cells (spread on `OtpInput`): fields on the field's ground
 * whose edge firms once a digit (a bullet too) fills them (`data-filled:`), the cell taking the next digit
 * edged in the accent while the code has the keys (the fields' focus edge),
 * a verdict's tone over all of them, every change fading; the caret a
 * rounded bar in the text color, blinking (the input's own).
 */
function otpCellLook(o?: OtpCellOptions) {
  const cells = () => read(o?.cells) ?? otpCellsFor(read(o?.size));
  const variant = (): FieldVariant => read(o?.variant) ?? "default";
  return {
    /** The code and its groups never grow past the room they have: they shrink with the cells
     * (`otpCells`) in front of the app's own `class` / `groupClass`, which lay them out. */
    get fit(): string {
      return "max-w-full shrink min-w-0";
    },
    // A cell is a field (its recipe), read here, where the classes are applied: a cell drawn
    // after the theme changed wears that theme's form (material's line, winui's box and line).
    get cellClass(): string {
      const tone = read(o?.tone);
      if (read(o?.invalid) && !read(o?.disabled)) {
        return (
          joinClass(
            `${cells()} items-center justify-center ${weightClass(font.weight("title"))} text-foreground`,
            fieldLook({
              variant: variant(),
              invalid: true,
              disabled: o?.disabled,
              focusState: "focus",
            }).class,
          ) ?? ""
        );
      }
      if (variant() !== "default") {
        const filledFocus = filledFocusClass(fieldDrawn(control("field")));
        const tinted = tone
          ? `${lookClasses({ backgroundColor: toneTint(tone) }).class} ${lookClasses({ borderColor: toneColor(tone) }).class}`
          : "";
        return (
          joinClass(
            `${cells()} items-center justify-center ${weightClass(font.weight("title"))} text-foreground ${filledFocus} ${tinted}`,
            fieldLook({
              variant: variant(),
              disabled: o?.disabled,
              focusState: "focus",
            }).class,
          ) ?? ""
        );
      }
      const face = lookClasses({ backgroundColor: control("field").face }).class;
      const field = fieldDrawn(control("field"));
      const filledFocus = filledFocusClass(field);
      const tinted = tone
        ? `${lookClasses({ backgroundColor: toneTint(tone) }).class} ${lookClasses({ borderColor: toneColor(tone) }).class}`
        : "";
      return `${cells()} items-center justify-center ${fieldCornerClass(field)} ${weightClass(font.weight("title"))} text-foreground ${face} ${fieldEdgeClass(field)} border-line data-filled:border-input ${filledFocus} ${tinted} ${fieldDisabledClass()} ${wellEdgeClasses({ rest: "", focus: "focus" })}`;
    },
    /** The shade the theme lays on the ground: a shadow, which stays style. */
    get cellStyle(): ViewStyle {
      return variant() === "default" ? insetShade() : {};
    },
    /** The caret: a rounded bar in the text colour, as a class on the view the base draws it in. */
    get caretClass(): string {
      return (
        joinClass(
          "w-0.5 h-6 rounded-full",
          lookClasses({ backgroundColor: colors.foreground }).class,
        ) ?? ""
      );
    },
    /** The caret's style, left to the app. */
    get caretStyle(): ViewStyle {
      return {};
    },
  };
}

/**
 * The shadow of the surface a resting field lies in (`field.shade`), as a button's and a choice's
 * shade: the fill is the field's own `field.face`, and its edges stay the field's. Nothing where
 * the theme states `"none"` or the surface has no shadow.
 */
function insetShade(): ViewStyle {
  const { shadow } = control("field");
  return shadow === "none" ? {} : { boxShadow: shadow };
}
