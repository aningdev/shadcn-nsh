// An OTP input: `OtpInput`. `otpCells` is shared; `otpCellLook` is private.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.

import type { StyleProp, ViewStyle } from "nsh";
import { platform, signal, split } from "nsh";
import {
  OtpInput as BaseOtpInput,
  type OtpInputProps as BaseOtpInputProps,
  type OtpInputRef,
} from "nsh/base";

import { colors, control, terminal, type Tone, toneColor, toneTint } from "../theme";
import { disabledClass } from "./lib/feedback";
import { edgeClass, fieldCornerClass, fieldDrawn, fieldEdgeClass } from "./lib/field-edge";
import { insetShade } from "./lib/field-look";
import { controlAccessibilityState, joinFieldState, useFieldControl } from "./lib/field-state";
import { createRejectShake } from "./lib/motion";
import { joinClass, type Live, read } from "./lib/utils";

/**
 * `nsh/base`'s OtpInput in the look of `otpCellLook`. Every base prop passes through; the cell
 * and caret props go over the look's.
 */
export type OtpInputProps = BaseOtpInputProps & {
  /** The id a `Label htmlFor` or a `FieldLabel` uses to focus this code field. */
  id?: string;
  /** A cell's size classes (`otpCells` by default).
   * @default otpCells
   */
  cells?: string;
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
    "ref",
    "class",
    "groupClass",
    "cells",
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
  const fieldRef = signal<OtpInputRef | undefined>(undefined);
  // A `FieldLabel` or a `Label htmlFor` names it; the app's own name wins.
  const control = useFieldControl(props, {
    focus: () => {
      if (!field.disabled()) fieldRef()?.focus();
    },
  });
  const look = otpCellLook({
    cells: props.cells,
    invalid: field.invalid,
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
      accessibilityLabel={control.label()}
      accessibilityDescribedBy={control.describedBy()}
      accessibilityState={controlAccessibilityState(field, props)}
      style={fieldStyle()}
      class={joinClass(fit, props.class)}
      groupClass={joinClass(fit, props.groupClass)}
      cellClass={joinClass(look.cellClass, props.cellClass)}
      cellStyle={[look.cellStyle, props.cellStyle ?? null]}
      caretClass={joinClass(look.caretClass, props.caretClass)}
      caretStyle={[look.caretStyle, props.caretStyle ?? null]}
    />
  );
}

// Shared OTP primitives

const pointer = platform.desktop;

/**
 * The cells of a code of six: 36 × 44 with a pointer, 44 × 52 on a touch screen — NSH Gallery's
 * cells, each the width of its digit and a touch taller than `metrics.height` holds. They narrow
 * together (`shrink min-w-0`) where the code is wider than the room it has, a narrow phone's card.
 *
 * density: NSH Gallery's cells, the digit at 18 with a pointer and 20 on touch; no `metrics.height`
 * step is 44/52 and no type role is 18/20.
 */
export const otpCells = pointer
  ? "w-9 h-11 text-lg shrink min-w-0"
  : "w-11 h-13 text-xl shrink min-w-0";

// Private helpers & looks

/** Options of `otpCellLook`. */
interface OtpCellOptions {
  /** A cell's size classes (`otpCells` by default; a PIN's are larger). */
  cells?: string;
  /** A verdict: every cell edged and tinted in its tone (or a function reading it). */
  tone?: Live<Tone | undefined>;
  /** The cells' edge and focus ring take the danger tone. */
  invalid?: Live<boolean>;
}

const FILLED_FOCUS_CLASS = {
  ring: "data-filled:focus:border-ring",
  line: "data-filled:focus:border-b-brand",
  brand: "data-filled:focus:border-brand",
} as const;

/**
 * A one-time code's cells (spread on `OtpInput`): fields on the field's ground
 * whose edge firms once a digit (a bullet too) fills them (`data-filled:`), the cell taking the next digit
 * edged in the accent while the code has the keys (the fields' focus edge),
 * a verdict's tone over all of them, every change fading; the caret a
 * rounded bar in the text color, blinking (the input's own). In a terminal a
 * cell is a framed box, its line only.
 */
function otpCellLook(o?: OtpCellOptions) {
  const cells = o?.cells ?? otpCells;
  return {
    // A cell is a field (its recipe), read here, where the classes are applied: a cell drawn
    // after the theme changed wears that theme's form (material's line, winui's box and line).
    get cellClass(): string {
      if (terminal) return terminalOtpCellClass();
      if (read(o?.invalid)) {
        const drawn = fieldDrawn(control("field"));
        return `${cells} items-center justify-center ${fieldCornerClass(drawn)} font-semibold text-foreground ${fieldEdgeClass(drawn)} ${edgeClass({ rest: "border-destructive", invalid: true })} ${disabledClass()}`;
      }
      const field = fieldDrawn(control("field"));
      // A line under a cell whose sides are drawn would meet them in another color, which breaks
      // the corners open: there the focus tints the whole edge, as `edgeClass` does.
      const filledFocus =
        field.focusLine && field.edges === "bottom"
          ? FILLED_FOCUS_CLASS.line
          : field.focusUsesRing
            ? FILLED_FOCUS_CLASS.ring
            : FILLED_FOCUS_CLASS.brand;
      return `${cells} items-center justify-center ${fieldCornerClass(field)} font-semibold text-foreground ${fieldEdgeClass(field)} border-line data-filled:border-input ${filledFocus} ${disabledClass()} ${edgeClass({ rest: "", focus: "focus" })}`;
    },
    get cellStyle(): ViewStyle {
      const tone = read(o?.tone);
      if (terminal) return terminalOtpCellStyle(tone);
      // A copy, as the other looks hand a surface out: the theme is read when the style is applied,
      // so a cell drawn after an appearance change wears that appearance (a shared object passed as
      // it is would keep the one of the render that made it).
      // The field's resting ground and the shade the theme lays there (`field.shade`), as the other
      // fields draw them.
      const shade = { backgroundColor: control("field").ground, ...insetShade() };
      if (read(o?.invalid)) return { ...shade, borderColor: colors.destructive };
      return tone
        ? { ...shade, backgroundColor: toneTint(tone), borderColor: toneColor(tone) }
        : shade;
    },
    caretClass: "w-0.5 h-6 rounded-full",
    get caretStyle(): ViewStyle {
      return { backgroundColor: colors.foreground };
    },
  };
}

/**
 * The code and its groups never grow past the room they have: they shrink with the cells
 * (`otpCells`) in front of the app's own `class` / `groupClass`, which lay them out.
 */
const fit = terminal ? "" : "max-w-full shrink min-w-0";

// Terminal

/** A terminal cell: a framed box, its line only. */
function terminalOtpCellClass(): string {
  return `w-10 h-12 items-center justify-center border border-line font-semibold text-foreground focus:border-brand data-invalid:border-destructive ${disabledClass()}`;
}

/** A verdict's edge on a terminal cell. No tint: the frame is the mark. */
function terminalOtpCellStyle(tone: Tone | undefined): ViewStyle {
  return tone ? { borderColor: toneColor(tone) } : {};
}
