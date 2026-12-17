// SystemSwitch: the system's switch on iOS and Android (`nsh-system-controls`), this library's
// `Switch` everywhere else, behind one set of props.
import type { StyleProp, ViewRef, ViewStyle } from "nsh";
import { platform } from "nsh";
import { Switch as SystemSwitchControl } from "nsh-system-controls";

import { colors } from "../theme";
import { baseChange, type ChangeDetails } from "./lib/state";
import { Switch, type SwitchChangeReason, type SwitchSize } from "./switch";

/**
 * The props of a `SystemSwitch`: one set on every platform, so an app swaps the import and keeps
 * its code. `checked`, `defaultChecked`, `onCheckedChange`, `disabled` and `accessibilityLabel`
 * mean the same thing wherever the switch comes from; `class`, `classList`, `style` and `testID`
 * reach it on every platform.
 *
 * There is no `children`: a switch draws no label of its own. Its words go in a `FieldLabel`
 * beside it, on every platform, and its `accessibilityLabel` says what it sets ("Notifications").
 * The other props are the drawn switch's alone, and the system's ignores them:
 *
 * - `size` and `invalid` — the system's switch has its own size and its own state colours;
 * - `defaultChecked` — the system's switch holds its own on/off when `checked` is not set, and
 *   starts off;
 * - `accessibilityHint`, `accessibilityDescribedBy`, `id` — its words reach a system switch
 *   through `accessibilityLabel` alone.
 */
export interface SystemSwitchProps {
  /** On (controlled). Leave it out and the switch keeps its own state, from `defaultChecked`. */
  checked?: boolean;
  /** On at first, while `checked` is not set. The drawn switch only.
   * @default false
   */
  defaultChecked?: boolean;
  /** Runs when the switch changes: a press, a label press, a form reset or a controller.
   * `details.reason` is `"itemPress"` when its label is pressed; the system's switch carries no
   * reason, so it reports `"none"`. */
  onCheckedChange?: (checked: boolean, details: ChangeDetails<SwitchChangeReason>) => void;
  /** It cannot be changed (default false). */
  disabled?: boolean;
  /** Compact (`sm`), standard (`default`), or large (`lg`) geometry. The drawn switch only; the
   * system switch has no size axis and draws its standard size.
   * @default "default"
   */
  size?: SwitchSize;
  /** Rejected by the app, or by a wrapping `Field`: the track's edge and focus ring take the danger
   * tone. The drawn switch only.
   * @default false
   */
  invalid?: boolean;
  /** What screen readers say with its state: what it sets ("Notifications"). */
  accessibilityLabel?: string | null;
  /** A second sentence screen readers say. The drawn switch only. */
  accessibilityHint?: string | null;
  /** Another view whose words describe this one, on the drawn switch only. */
  accessibilityDescribedBy?: ViewRef | null;
  /** The id a `FieldLabel` uses to activate the switch, on the drawn switch only. */
  id?: string;
  /** Tailwind classes on the switch, after its look. */
  class?: string;
  /** Tailwind classes toggled on the switch. */
  classList?: Record<string, boolean | null | undefined>;
  /** Style over the switch's look. `style` wins over `class`. */
  style?: StyleProp<ViewStyle>;
  /** Its test id (the one UI tests press). */
  testID?: string;
}

/** A switch: the system's on iOS and Android, this library's elsewhere. */
export function SystemSwitch(props: SystemSwitchProps) {
  return system ? <SystemBranch props={props} /> : <LibraryBranch props={props} />;
}

/**
 * The platforms whose switch `nsh-system-controls` draws, decided once for the module: iOS and
 * Android, outside a terminal (where the system draws nothing and the module's control takes no room).
 */
const system =
  (platform.os === "ios" || platform.os === "android") && platform.idiom !== "terminal";

/**
 * The system's switch, given this library's props: what the system honors passes, the rest stays
 * on this side of the seam. A part of its own, so the system's control is what this branch draws.
 */
function SystemBranch(props: { props: SystemSwitchProps }) {
  // Props as attributes, never a prebuilt object: an attribute is read live, so a later
  // `checked` or `disabled` reaches the system's control.
  const own = props.props;
  return (
    <SystemSwitchControl
      class={own.class}
      classList={own.classList}
      style={[{ accentColor: colors.primary }, own.style]}
      testID={own.testID}
      checked={own.checked}
      disabled={own.disabled}
      accessibilityLabel={own.accessibilityLabel}
      onChange={(event) => own.onCheckedChange?.(event.checked, baseChange())}
    />
  );
}

/** The drawn switch, given this library's props: every prop it has passes. */
function LibraryBranch(props: { props: SystemSwitchProps }) {
  const own = props.props;
  return (
    <Switch
      id={own.id}
      checked={own.checked}
      defaultChecked={own.defaultChecked}
      onCheckedChange={own.onCheckedChange}
      disabled={own.disabled}
      size={own.size}
      invalid={own.invalid}
      accessibilityLabel={own.accessibilityLabel}
      accessibilityHint={own.accessibilityHint}
      accessibilityDescribedBy={own.accessibilityDescribedBy}
      class={own.class}
      classList={own.classList}
      style={own.style}
      testID={own.testID}
    />
  );
}
