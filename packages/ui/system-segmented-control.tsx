// SystemSegmentedControl: the system's segmented control on iOS (`nsh-system-controls`), this
// library's `SegmentedControl` everywhere else, behind one set of props.
import type { StyleProp, ViewStyle } from "nsh";
import { platform } from "nsh";
import {
  SegmentedControl as SystemSegmentedControlControl,
  type SegmentedControlItem,
} from "nsh-system-controls";

import { colors } from "../theme";
import { baseChange, createControllable, type ChangeDetails, type ChangeReport } from "./lib/state";
import {
  SegmentedControl,
  SegmentedControlItem as SegmentedControlPart,
  type SegmentedControlSize,
} from "./segmented-control";

/** One segment: the value it stands for and the words it shows. */
export type SystemSegmentedItem = {
  /** What `value` holds while this segment is chosen. */
  value: string;
  /** What the segment shows. */
  label: string;
  /** The user cannot choose it (default false). */
  disabled?: boolean;
};

/**
 * The props of a `SystemSegmentedControl`: one value on every platform, so an app swaps the import
 * and keeps its code.
 *
 * `items`, `value`, `defaultValue`, `onValueChange`, `disabled`, `accessibilityLabel`, `class`,
 * `classList`, `style` and `testID` mean the same thing wherever the control comes from. The props
 * only the drawn control has — `size` (including `lg`) and `fill` — are honored where it is drawn
 * and ignored on the system's, which is sized by the system (its standard size; it has no
 * `sm`/`lg` axis) and shares its width among the segments itself.
 */
export type SystemSegmentedControlProps = {
  /** The segments, in order. */
  items: readonly SystemSegmentedItem[];
  /** The chosen segment's `value` (controlled). Leave it out and the control keeps the value, from
   * `defaultValue`. */
  value?: string;
  /** The segment chosen at first, while `value` is not set. */
  defaultValue?: string;
  /** The user chose a segment: its `value`, and why. `details.reason` is `"none"`: the system's
   * control reports no reason, and the drawn one reports the change, not why. */
  onValueChange?: (value: string, details: ChangeDetails) => void;
  /** No segment can be chosen (default false). */
  disabled?: boolean;
  /** The segment's height, label and icon on the drawn control: `sm`, `default`, or `lg`. The
   * system's control has no size axis, so `lg` draws its standard native size there (ignored on
   * iOS).
   * @default "default"
   */
  size?: SegmentedControlSize;
  /** The segments share the room they are given, where the control is drawn. */
  fill?: boolean;
  /** What screen readers call the control ("Sections"). */
  accessibilityLabel?: string | null;
  /** Tailwind classes on the control. */
  class?: string;
  /** Tailwind classes toggled on the control. */
  classList?: Record<string, boolean | null | undefined>;
  /** The control's own style, over the look's. */
  style?: StyleProp<ViewStyle>;
  /** The id UI tests find the control by. */
  testID?: string;
};

/**
 * The platforms whose segmented control `nsh-system-controls` draws, decided once for the module:
 * iOS, outside a terminal (where the system draws nothing and the module's control takes no room).
 */
const system = platform.os === "ios" && platform.idiom !== "terminal";

/** A segmented control: the system's on iOS, this library's everywhere else. */
export function SystemSegmentedControl(props: SystemSegmentedControlProps) {
  const state = createControllable<string | null>({
    get value() {
      return props.value;
    },
    defaultValue: props.defaultValue ?? null,
    // Every change of the control's chooses a segment; `null` is only ever the app's value.
    get onValueChange() {
      return (next: string | null, details: ChangeDetails) => {
        if (next !== null) props.onValueChange?.(next, details);
      };
    },
  });
  const change: SegmentChange = (value, details) => state.setValue(value, details);
  return system ? (
    <SystemBranch props={props} value={state.value()} onChange={change} />
  ) : (
    <ListBranch props={props} value={state.value()} onChange={change} />
  );
}

/** Asks for a segment: the value, and why a press asked for it. */
type SegmentChange = (value: string, details: ChangeReport) => void;

/** What a branch is handed: the value in effect (the app's, or the control's own) and the way to
 * ask for another one — the reason included, so a press's reason survives to the app. */
interface BranchProps {
  props: SystemSegmentedControlProps;
  value: string | null;
  onChange: SegmentChange;
}

/** The value a branch is given, as `nsh-system-controls` takes it: a value no segment has is one
 * past the end, a control with no choice. */
function selectedIndex(props: SystemSegmentedControlProps, value: string | null): number {
  const index = props.items.findIndex((item) => item.value === value);
  return index >= 0 ? index : props.items.length;
}

/**
 * The system's segmented control, given this library's props: the value becomes a segment's
 * index here, and the index the user picks becomes a value there.
 */
function SystemBranch(props: BranchProps) {
  // Props as attributes, never a prebuilt object: an attribute is read live, so a later value,
  // item list or `disabled` reaches the system's control.
  const own = props.props;
  const items = (): SegmentedControlItem[] =>
    own.items.map((item) => ({ title: item.label, disabled: item.disabled }));
  return (
    <SystemSegmentedControlControl
      class={own.class}
      classList={own.classList}
      style={[{ accentColor: colors.primary }, own.style]}
      testID={own.testID}
      accessibilityLabel={own.accessibilityLabel ?? undefined}
      items={items()}
      selectedIndex={selectedIndex(own, props.value)}
      disabled={own.disabled}
      onChange={(event) => {
        const item = own.items[event.index];
        if (item) props.onChange(item.value, baseChange());
      }}
    />
  );
}

/**
 * This library's segmented control, given this library's props: the same parts, one segment per
 * item, and a `radiogroup` where a `Tabs` with no panels behind it would be announced as a tab
 * list.
 */
function ListBranch(props: BranchProps) {
  const own = props.props;
  return (
    <SegmentedControl
      value={props.value}
      onValueChange={(next, details) => props.onChange(next, details)}
      size={own.size ?? "default"}
      fill={own.fill}
      disabled={own.disabled}
      accessibilityLabel={own.accessibilityLabel}
      class={own.class}
      classList={own.classList}
      style={own.style}
      testID={own.testID}
    >
      <Each of={own.items} key={(item) => item.value}>
        {(item) => (
          <SegmentedControlPart value={item().value} disabled={item().disabled}>
            {item().label}
          </SegmentedControlPart>
        )}
      </Each>
    </SegmentedControl>
  );
}
