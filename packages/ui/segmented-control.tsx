// Switching between a few views or modes, one at a time.

import type { JSX, ViewStyle } from "nsh";
import { computed, context, reduceMotion, signal, split, Text, View } from "nsh";
import {
  Radio as BaseSegmentedControlItem,
  RadioGroup as BaseSegmentedControl,
  type RadioGroupProps as BaseSegmentedControlProps,
  type RadioProps as BaseSegmentedControlItemProps,
} from "nsh/base";

import { colors, control, follow, iconSize, motion } from "../theme";
import { joinFieldState, useFieldControl } from "./lib/field-state";
import { selectionHaptic } from "./lib/haptics";
import { Icon, type IconSource } from "./lib/icons";
import { joinClass } from "./lib/look";
import { cssMotion, motionClass } from "./lib/motion";
import { segmentLabelSize, segmentTrack } from "./lib/segment-look";
import { BAR_TEXT_CAP } from "./lib/sizes";
import { baseChange, type ChangeDetails, type ChangeReport, createControllable } from "./lib/state";
import { type Live, partTestID, read } from "./lib/utils";

/**
 * How tall a segment is: `sm` (`controlHeight.sm`), `md` (the theme's tab strip,
 * `controlSize.tabs`), or `lg` (`controlHeight.lg`), each with its label and icon step.
 */
export type SegmentedControlSize = "sm" | "md" | "lg";

/**
 * A row of segments, one of them chosen: `nsh/base`'s RadioGroup in the look of a segmented
 * control, so a screen reader hears a set of radios — one tab stop, the arrow keys moving the
 * choice — and a `FieldLabel` names the set. Every base prop passes through but `axis` (a row
 * always); the track's layout and paint are the app's `class` and `style`.
 *
 * The plate under the chosen segment is the control's own: it slides to whatever segment is
 * chosen, so the movement says the press was taken.
 */
export type SegmentedControlProps = Omit<BaseSegmentedControlProps, "axis" | "children"> & {
  /** The chosen segment's `value` (controlled), or `null` for none. Leave it out and the control
   * keeps the value, from `defaultValue`. */
  value?: string | null;
  /** The segment chosen at first, while `value` is not set. */
  defaultValue?: string;
  /** The chosen segment changed: its `value`. The control sets it when `value` is not set, and
   * reports before it does, so `details.cancel()` keeps the old one.
   * `details.reason` is `"none"`: `nsh/base` reports the change, not why (a segment's press, an
   * arrow key). */
  onValueChange?: (value: string, details: ChangeDetails) => void;
  /** A segment's height, label and icon: `sm`, `md` (the tab strip's), or `lg`.
   * @default "md"
   */
  size?: Live<SegmentedControlSize>;
  /** Share the track's width between the segments; without it they are as wide as their labels
   * (a touch screen always shares).
   * @default false
   */
  fill?: Live<boolean>;
  /** No segment can be chosen.
   * @default false
   */
  disabled?: boolean;
  children?: JSX.Element;
};

/**
 * One segment of a `SegmentedControl`. The control owns which one is chosen.
 *
 * A string child is its label. `icon` draws an icon before that label, or alone in a square
 * segment (give it an `accessibilityLabel` then). Every base prop passes through; the style props
 * go over the look's.
 */
export type SegmentedControlItemProps = Omit<
  BaseSegmentedControlItemProps,
  "children" | "checked" | "checkedStyle" | "onChange"
> & {
  /** Its value in the control: the segment is chosen while the control's value is this one. */
  value: string;
  /** The icon before its label; alone, an icon-only segment.
   * A lucide `IconNode`, or an image source, such as a set's SVG `data:` URI.
   */
  icon?: IconSource;
  /** A string is the label; anything else is drawn as given. */
  children?: string | JSX.Element;
};

/** Where a segment sits: its left edge and its width, in page points. */
interface SegmentedControlBox {
  readonly x: number;
  readonly width: number;
}

/** What a `SegmentedControlItem` takes from its control. */
interface SegmentedControlValue {
  /** The chosen segment's value. */
  value: () => string | null;
  /** Asks the control for a segment. */
  change: (value: string, details: ChangeReport) => void;
  /** The control's own `disabled`. */
  disabled: () => boolean;
  /** The plate's and the segments' geometry, read where they are drawn. */
  look: ReturnType<typeof segmentedLook>;
  /** Where a segment sits, as it lays out. */
  report: (value: string, box: SegmentedControlBox) => void;
}

const SegmentedControlContext = context<SegmentedControlValue | null>(null);

/** A control's own look, for a `SegmentedControlItem` drawn outside one (a look specimen). */
const loneLook = segmentedLook();

/**
 * A row of segments with one chosen: the control owns the value, a `FieldLabel` names the set, and
 * the plate slides to the chosen segment.
 */
export function SegmentedControl(props: SegmentedControlProps) {
  const [, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "size",
    "fill",
    "disabled",
    "children",
    "class",
    "classList",
    "style",
  ]);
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
  // The set is a field's one control: its label's text is the set's name, and the segments inside
  // keep their own. A label press has nothing to do here, so the registration only names it.
  const field = useFieldControl(props, {}, () => undefined);
  const look = segmentedLook(
    () => read(props.size) ?? "md",
    () => read(props.fill) ?? false,
  );
  // Where the plate's frame starts and where each segment sits, in page points: the frame lays
  // its segments out itself, so the two are measured, not assumed.
  const frameX = signal<number | undefined>(undefined);
  const boxes = signal<{ [value: string]: SegmentedControlBox }>({});
  const change: SegmentedControlValue["change"] = (value, details) =>
    state.setValue(value, details);
  /** The chosen segment's box, from the plate's frame; `undefined` until both have laid out. */
  const plate = (): SegmentedControlBox | undefined => {
    const chosen = state.value();
    const box = chosen === null ? undefined : boxes()[chosen];
    const origin = frameX();
    return box === undefined || origin === undefined
      ? undefined
      : { x: box.x - origin, width: box.width };
  };
  return (
    <SegmentedControlContext.Provider
      value={{
        value: state.value,
        change,
        disabled: () => !!props.disabled,
        look,
        report: (value, box) => boxes.set({ ...boxes(), [value]: box }),
      }}
    >
      <BaseSegmentedControl
        {...rest}
        axis="horizontal"
        accessibilityLabel={field.label()}
        accessibilityDescribedBy={field.describedBy()}
      >
        <View
          class={joinClass(look.class, props.class)}
          classList={props.classList}
          style={[look.style, props.style ?? null]}
        >
          {/* The plate's frame: the track's inside, measured for the plate's trip across it. The
              pointer never lands here, so a press on the chosen segment's own box still reaches it. */}
          <View style={look.frameStyle} onLayout={({ bounds }) => frameX.set(bounds.origin.x)}>
            <If when={plate() !== undefined}>
              <View
                testID={partTestID(props.testID, "plate")}
                class={look.plateClass}
                style={{
                  position: "absolute",
                  start: 0,
                  top: 0,
                  bottom: 0,
                  width: plate()?.width ?? 0,
                  transform: [{ translateX: plate()?.x ?? 0 }],
                  transitionProperty: reduceMotion() ? "none" : "transform",
                  // motion: the platform theme glides its plate on a spring; reduced motion drops it.
                  ...cssMotion(motion.indicatorGlide.timing, motion.indicatorGlide.spring),
                  ...look.plateStyle,
                }}
              />
            </If>
          </View>
          {props.children}
        </View>
      </BaseSegmentedControl>
    </SegmentedControlContext.Provider>
  );
}

/** One segment of a `SegmentedControl`, a radio to a screen reader. */
export function SegmentedControlItem(props: SegmentedControlItemProps) {
  const kids = computed(() => props.children);
  const [, rest] = split(props, [
    "value",
    "icon",
    "children",
    "class",
    "style",
    "hoverStyle",
    "activeStyle",
    "focusVisibleStyle",
    "disabledStyle",
    "onLayout",
    "testID",
  ]);
  // Read once, in the component body: a press reports outside any render, where a context read
  // finds nothing.
  const owner = SegmentedControlContext();
  const disabled = () => !!read(props.disabled) || (owner ? owner.disabled() : false);
  const field = joinFieldState({ disabled });
  const selected = () => (owner ? owner.value() === props.value : false);
  /** Asks the control for this segment; one outside a control has no set to tell. */
  const select = (details: ChangeReport) => {
    if (!owner || field.disabled() || selected()) return;
    selectionHaptic();
    owner.change(props.value, details);
  };
  // A press on the segment, or an arrow key of its control's that reached it.
  const change: NonNullable<BaseSegmentedControlItemProps["onChange"]> = () => select(baseChange());
  // No children with an icon: the icon is the whole segment, a square with no label. The look
  // needs it before it is computed, and it is a question of the props, not of a later render.
  const iconOnly = kids() === undefined && props.icon !== undefined;
  const look = () => (owner ? owner.look : loneLook);
  const segment = computed(() =>
    look().item({ selected: () => selected(), disabled: field.disabled }, iconOnly),
  );
  return (
    <BaseSegmentedControlItem
      {...rest}
      testID={props.testID}
      checked={selected()}
      onChange={change}
      disabled={field.disabled()}
      // The track is one control high: a finger gets the theme's hit target above and below it.
      hitSlop={props.hitSlop ?? segment().hitSlop}
      class={joinClass(segment().class, props.class)}
      style={[segment().style, props.style ?? null]}
      hoverStyle={[segment().hoverStyle ?? null, props.hoverStyle ?? null]}
      activeStyle={[segment().activeStyle ?? null, props.activeStyle ?? null]}
      focusVisibleStyle={[segment().focusVisibleStyle, props.focusVisibleStyle ?? null]}
      disabledStyle={props.disabledStyle ?? null}
      onLayout={(event) => {
        owner?.report(props.value, {
          x: event.bounds.origin.x,
          width: event.bounds.size.width,
        });
        props.onLayout?.(event);
      }}
    >
      <If when={typeof kids() === "string" || iconOnly} else={kids()}>
        <SegmentLabel
          name={typeof kids() === "string" ? (kids() as string) : undefined}
          icon={props.icon}
          selected={selected()}
          fontSize={look().labelSize}
          iconSide={look().iconSize}
          testID={partTestID(props.testID, "label")}
        />
      </If>
    </BaseSegmentedControlItem>
  );
}

/** What a segment says: its icon (the chosen one in the page's ink, the others dimmed) and its
 * label, sized by the control. The segment states the label's ink and weight as classes, so an
 * app's `class` on the segment restyles them. */
function SegmentLabel(props: {
  name?: string;
  icon?: IconSource;
  selected: boolean;
  fontSize: number;
  iconSide: number;
  testID?: string;
}) {
  const on = follow(() => (props.selected ? 1 : 0), motion.base);
  const away = on.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  return (
    <View
      testID={props.testID}
      style={{ flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 }}
    >
      <If when={props.icon !== undefined}>
        <View style={{ width: props.iconSide, height: props.iconSide }}>
          <View style={{ position: "absolute", opacity: away }}>
            <Icon icon={props.icon!} size={props.iconSide} tint={colors.mutedForeground} />
          </View>
          <View style={{ position: "absolute", opacity: on }}>
            <Icon icon={props.icon!} size={props.iconSide} tint={control("tabs").indicator.ink} />
          </View>
        </View>
      </If>
      <If when={props.name !== undefined}>
        <Text
          // The ink and the weight are the segment's, as classes: this text sets neither, so it
          // inherits both and an app's `class` on the segment reaches it. Its own transition eases
          // that inherited ink between the resting and the chosen one.
          class={motionClass("colors")}
          // The track is one box the segments share, so a label stops at a bar's step.
          maxFontSizeMultiplier={BAR_TEXT_CAP}
          style={{ numberOfLines: 1, fontSize: props.fontSize }}
        >
          {props.name}
        </Text>
      </If>
    </View>
  );
}

// Private looks

/**
 * A segmented control's look: the shared segmented track (`segmentTrack`) with a plate that slides
 * to the chosen segment, and the label and icon sizes of its step.
 */
function segmentedLook(size?: Live<SegmentedControlSize>, fill?: Live<boolean>) {
  const track = segmentTrack({ chosen: "checked", size, fill });
  return {
    get class(): string {
      return track.class;
    },
    get style(): ViewStyle {
      return track.style;
    },
    get labelSize(): number {
      return segmentLabelSize(read(size));
    },
    /** A segment's icon side: 14 at `sm` and `md`, the middle theme icon at `lg`. */
    get iconSize(): number {
      return read(size) === "lg" ? iconSize.md : 14;
    },
    /** The plate's frame: the track's inside, where the plate's segment sits. */
    get frameStyle(): ViewStyle {
      const step = track.inset;
      return { position: "absolute", top: step, bottom: step, start: step, end: step };
    },
    get plateClass(): string {
      return track.plateClass;
    },
    get plateStyle(): ViewStyle {
      return track.plateStyle;
    },
    item: track.segment,
  };
}
