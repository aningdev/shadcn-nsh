// A label: the visible name of a field or a choice, drawn on `nsh`'s own View and Text.

import type { JSX, TextStyle, ViewProps, ViewStyle } from "nsh";
import { split, View } from "nsh";

import { colors, dimmed, font } from "../theme";
import { joinFieldState } from "./lib/field-state";
import { controlSize } from "./lib/surface";
import { AsText } from "./lib/utils";

/**
 * A label's props. Besides `disabled`, every `nsh` view prop passes through; `class` and
 * `classList` follow the look, and `style` goes over it.
 */
export type LabelProps = Omit<ViewProps, "children"> & {
  /** A string is the label's text, in the look's type; anything else (an icon, a note) is drawn as given. */
  children?: string | JSX.Element;
  /**
   * The control beside it is off: the label dims to half, as it does in shadcn where a disabled
   * peer dims it. A wrapping `Field` that is disabled dims it too.
   * @default false
   */
  disabled?: boolean;
};

/**
 * The visible name of a field, a checkbox or a radio, after shadcn/ui's `Label`: its text in the
 * control labels' size, medium, in the text color, a row so a `Switch` or an `Icon` can sit before
 * it. Every `nsh` view prop passes through; `style` goes over the look's.
 *
 * It names nothing for screen readers: nsh has no `htmlFor` and no `labelledBy`, so give the
 * control beside it an `accessibilityLabel`, which it reads as its name — a `Checkbox` or a
 * `TextField` is also named by the texts it draws.
 */
export function Label(props: LabelProps) {
  const [, rest] = split(props, ["children", "disabled", "class", "classList", "style"]);
  const field = joinFieldState({ disabled: props.disabled });
  const look = labelLook({ disabled: field.disabled() });
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[look.root, props.style ?? null]}
    >
      <AsText style={look.text}>{props.children}</AsText>
    </View>
  );
}

// Private helpers

/** A label's look: the row it is (a control can sit before its text) and the type of its text. */
interface LabelLook {
  /** A row, its content a gap apart, dimmed to half while the control beside it is off. */
  readonly root: ViewStyle;
  /** The label's own type: the control labels' size, medium, in the text color. */
  readonly text: TextStyle;
}

/** Options of `labelLook`. */
interface LabelLookOptions {
  /** The control beside it is off: the label dims with it, as shadcn's `peer-disabled` does. */
  disabled?: boolean;
}

/**
 * A label's look, after shadcn/ui's `Label`: a row, its content a small gap apart, the text in
 * the control labels' size (14 points with a pointer, 15 on a touch screen) and weight, and the
 * theme's text color. `disabled` dims the whole label to half, which is how a label says that the
 * control beside it cannot be used.
 */
function labelLook(o?: LabelLookOptions): LabelLook {
  return {
    get root(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        opacity: o?.disabled ? dimmed.disabled : 1,
      };
    },
    get text(): TextStyle {
      return {
        fontSize: controlSize.label,
        fontWeight: font.weight("label"),
        color: colors.foreground,
      };
    },
  };
}
