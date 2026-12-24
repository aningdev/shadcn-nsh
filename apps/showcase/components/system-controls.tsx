// System controls: on the platform whose theme is on, the showcase uses the system's control; on
// every other platform or theme it uses the drawn one. The wrappers below hold one value across
// the swap, so a theme change never resets what the user chose.

import type { JSX } from "nsh";
import { platform, signal, View } from "nsh";

import {
  type DateMatcher,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
} from "@/components/ui/date-picker";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import {
  SystemDateTimePicker,
  type SystemDateTimePickerProps,
} from "@/components/ui/system-date-time-picker";
import {
  SystemSegmentedControl,
  type SystemSegmentedControlProps,
} from "@/components/ui/system-segmented-control";
import { SystemSwitch, type SystemSwitchProps } from "@/components/ui/system-switch";
import { listRow, RowDivider } from "@/lib/ui/rows";
import { controlSize } from "@/lib/ui/sizes";
import { activeTheme } from "@/lib/ui/theme";

import { Caption, RowLabel } from "./kit";

export type { SystemDateTimePickerProps, SystemSegmentedControlProps, SystemSwitchProps };
import { TimeField } from "@/components/ui/time-field";

type SwitchChange = NonNullable<SystemSwitchProps["onCheckedChange"]>;
type SegmentedChange = NonNullable<SystemSegmentedControlProps["onValueChange"]>;
type DateTimeChange = NonNullable<SystemDateTimePickerProps["onValueChange"]>;

/**
 * Whether the platform's theme is the one whose system controls this platform has: Apple on iOS,
 * Material on Android. Everything else — another theme, a desktop platform, a terminal — is drawn.
 */
export function systemLook(): boolean {
  if (platform.idiom === "terminal") return false;
  const theme = activeTheme().id;
  return (
    (platform.os === "ios" && theme === "apple") ||
    (platform.os === "android" && theme === "material")
  );
}

/** Whether this platform has a system control at all; `iosOnly` for the segmented control. */
export function systemPlatform(iosOnly = false): boolean {
  return platform.os === "ios" || (!iosOnly && platform.os === "android");
}

/** What draws the control under a platform, for the showcase's caption. */
export function systemCaption(iosOnly = false): string {
  return systemPlatform(iosOnly) ? "The system's control" : "No system control here: the drawn one";
}

/** The one-line note every affected page carries about the system controls. */
export function SystemNote() {
  return (
    <Caption>
      Under Apple on iOS and Material on Android, plain switches, segmented controls and date or
      time pickers are the system's.
    </Caption>
  );
}

/** What the drawn column shows on this platform, for the showcase's caption. */
export function drawnCaption(iosOnly = false): string {
  return systemPlatform(iosOnly) ? "The drawn control" : "No system control here: the drawn one";
}

/** A switch that is the system's where the platform and theme match, and the drawn one elsewhere. */
export function ThemedSwitch(props: SystemSwitchProps) {
  const own = signal(props.defaultChecked ?? false);
  const checked = () => props.checked ?? own();
  const change: SwitchChange = (next, details) => {
    own.set(next);
    props.onCheckedChange?.(next, details);
  };
  return (
    <If
      when={systemLook()}
      else={<Switch {...props} checked={checked()} onCheckedChange={change} />}
    >
      <SystemSwitch {...props} checked={checked()} onCheckedChange={change} />
    </If>
  );
}

/**
 * A settings row whose switch is the system's where the platform and theme match. Drawn, the row
 * is the switch (a press anywhere on it toggles), its track at the trailing edge; the system
 * switch takes no children, so there the row lays out `leading`, the label and the switch
 * itself. A hairline above all but a group's first row either way.
 */
export function ThemedSwitchRow(props: {
  label: string;
  detail?: string;
  checked: boolean;
  disabled?: boolean;
  /** Before the label: an icon tile. */
  leading?: () => JSX.Element;
  /** The leading block's width, without the row's gap. */
  leadingWidth?: number;
  /** The label's column (`RowLabel`'s). */
  column?: "desktop" | "terminal" | "none";
  onCheckedChange: (checked: boolean) => void;
}) {
  const row = listRow({
    disabled: () => props.disabled,
    leadingWidth: () =>
      props.leadingWidth === undefined
        ? undefined
        : props.leadingWidth + (systemLook() ? 8 : controlSize.gap),
    style: { flexDirection: "row-reverse" },
  });
  const label = () => <RowLabel column={props.column} label={props.label} detail={props.detail} />;
  return (
    <If
      when={systemLook()}
      else={
        <Switch
          checked={props.checked}
          disabled={props.disabled}
          accessibilityLabel={props.label}
          onCheckedChange={props.onCheckedChange}
          {...row}
        >
          <RowDivider row={row} />
          {label()}
          {props.leading?.()}
        </Switch>
      }
    >
      <View
        class={row.class}
        style={{ ...row.style, flexDirection: "row", alignItems: "center", gap: 8 }}
      >
        <RowDivider row={row} />
        {props.leading?.()}
        {label()}
        <SystemSwitch
          checked={props.checked}
          disabled={props.disabled}
          accessibilityLabel={props.label}
          onCheckedChange={props.onCheckedChange}
        />
      </View>
    </If>
  );
}

/** A segmented control that is the system's on iOS under Apple, and the drawn one elsewhere. */
export function ThemedSegmentedControl(props: SystemSegmentedControlProps) {
  const own = signal(props.defaultValue);
  const value = () => props.value ?? own();
  const change: SegmentedChange = (next, details) => {
    own.set(next);
    props.onValueChange?.(next, details);
  };
  return (
    <If
      when={systemLook() && platform.os === "ios"}
      else={<DrawnSegmentedControl props={props} value={value() ?? null} onChange={change} />}
    >
      <SystemSegmentedControl {...props} value={value()} onValueChange={change} />
    </If>
  );
}

/** The drawn segmented control with the same props as the system one. */
function DrawnSegmentedControl(props: {
  props: SystemSegmentedControlProps;
  value: string | null;
  onChange: (value: string, details: Parameters<SegmentedChange>[1]) => void;
}) {
  const own = props.props;
  return (
    <SegmentedControl
      value={props.value}
      onValueChange={(next, details) => props.onChange(next, details)}
      size={own.size ?? "md"}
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
          <SegmentedControlItem value={item().value} disabled={item().disabled}>
            {item().label}
          </SegmentedControlItem>
        )}
      </Each>
    </SegmentedControl>
  );
}

/** A date, time or date-and-time picker: the system's where platform and theme match, drawn elsewhere. */
export function ThemedDateTimePicker(props: SystemDateTimePickerProps) {
  const own = signal<string | null>(props.defaultValue ?? null);
  const value = () => (props.value !== undefined ? props.value : own());
  const change: DateTimeChange = (next, details) => {
    own.set(next);
    props.onValueChange?.(next, details);
  };
  return (
    <If
      when={systemLook()}
      else={<DrawnDateTimePicker props={props} value={value()} onChange={change} />}
    >
      <SystemDateTimePicker {...props} value={value()} onValueChange={change} />
    </If>
  );
}

/** The drawn date/time picker with the same props as the system one. */
function DrawnDateTimePicker(props: {
  props: SystemDateTimePickerProps;
  value: string | null;
  onChange: (value: string | null, details: Parameters<DateTimeChange>[1]) => void;
}) {
  const own = props.props;
  if ((own.mode ?? "date") === "time") {
    return (
      <TimeField
        value={props.value ?? undefined}
        min={own.min ?? undefined}
        max={own.max ?? undefined}
        disabled={own.disabled}
        accessibilityLabel={own.accessibilityLabel}
        class={own.class}
        style={own.style}
        testID={own.testID}
        onValueChange={(value, details) => props.onChange(value, details)}
      />
    );
  }
  const day = (value: string | null | undefined) =>
    value == null ? undefined : value.slice(0, 10);
  const bounds = (): DateMatcher | undefined => {
    if (own.min == null && own.max == null) return undefined;
    return { before: day(own.min), after: day(own.max) };
  };
  return (
    <DatePicker
      value={props.value}
      disabled={own.disabled}
      cleanable={own.cleanable}
      onValueChange={(next, details) => {
        props.onChange(
          typeof next === "string" ? next : Array.isArray(next) ? (next[0] ?? null) : null,
          details,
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
