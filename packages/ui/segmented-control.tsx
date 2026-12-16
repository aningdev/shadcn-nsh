// A segmented control: one value among a few, in a sunk track whose plate slides to the chosen
// segment. A radio group underneath, so the arrow keys move and choose, and a screen reader hears
// a set of radios.

import type { JSX, ViewStyle } from "nsh";
import { computed, context, reduceMotion, signal, split, Text, View } from "nsh";
import {
  Radio as BaseSegmentedControlItem,
  RadioGroup as BaseSegmentedControl,
  type RadioGroupProps as BaseSegmentedControlProps,
  type RadioProps as BaseSegmentedControlItemProps,
} from "nsh/base";

import {
  CAPSULE_RADIUS,
  colors,
  control,
  controlHeight,
  feedback,
  follow,
  font,
  iconSize,
  motion,
  rounded,
  stroke,
} from "../theme";
import { disabledClass, enabledStateClass } from "./lib/feedback";
import { joinFieldState, useFieldControl } from "./lib/field-state";
import { selectionHaptic } from "./lib/haptics";
import { Icon, type IconSource } from "./lib/icons";
import { inkClass, joinClass, lookClasses, weightClass } from "./lib/look";
import { cssMotion, motionClass } from "./lib/motion";
import { controlSize } from "./lib/sizes";
import { baseChange, createControllable, type ChangeDetails, type ChangeReport } from "./lib/state";
import { partTestID, pointer, read, type Live } from "./lib/utils";

/**
 * How tall a segment is: `sm` (`controlHeight.sm`), `default` (the theme's tab strip,
 * `controlSize.tabs`), or `lg` (`controlHeight.lg`), each with its label and icon step.
 */
export type SegmentedControlSize = "sm" | "default" | "lg";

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
  /** A segment's height, label and icon: `sm`, `default` (the tab strip's), or `lg`.
   * @default "default"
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

/** The props a segment's look is asked for. */
interface SegmentState {
  selected: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
}

/** The props a segment's look gives it. */
interface SegmentLook {
  /** The segment's paint (its corner, its edge, its resting and `checked:` ink) as classes. */
  readonly class: string;
  readonly style: ViewStyle;
  readonly hoverStyle: ViewStyle | undefined;
  readonly activeStyle: ViewStyle | undefined;
  readonly focusVisibleStyle: ViewStyle;
  readonly hitSlop?: { top: number; bottom: number };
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
    () => read(props.size) ?? "default",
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
  // children-lint: a string label and its kind; the text is re-read when it changes.
  const readKids = () => props.children;
  const kids = readKids();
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
  const iconOnly = kids === undefined && props.icon !== undefined;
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
      <If when={typeof readKids() === "string" || iconOnly} else={readKids()}>
        <SegmentLabel
          name={typeof readKids() === "string" ? (readKids() as string) : undefined}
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
  const on = follow(() => (props.selected ? 1 : 0), motion.default);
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
            <Icon icon={props.icon!} size={props.iconSide} tint={colors.foreground} />
          </View>
        </View>
      </If>
      <If when={props.name !== undefined}>
        <Text
          // The ink and the weight are the segment's, as classes: this text sets neither, so it
          // inherits both and an app's `class` on the segment reaches it. Its own transition eases
          // that inherited ink between the resting and the chosen one.
          class={motionClass("colors")}
          // The track is a fixed height: the text follows the system size, but only so far.
          maxFontSizeMultiplier={1.2}
          style={{ numberOfLines: 1, fontSize: props.fontSize }}
        >
          {props.name}
        </Text>
      </If>
    </View>
  );
}

// Private looks

/** The icon at a segment's side, and the room it keeps in the label row. */
const SEGMENT_ICON = 14;
/** A segment's label: 13, or 12 on a small control (no type role has this size: a segment's label
 * is the tab strip's); `lg` takes the theme's label role. */
const SEGMENT_LABEL = 13;
const SEGMENT_LABEL_SMALL = 12;

/**
 * A segmented control's look: a sunken track with a plate that slides to the chosen segment, and
 * the segment's own box as that plate — the pointer's hover lands exactly where the plate does. A
 * `default` track is `controlSize.tabs` high, its corners concentric with the plate; `sm` is
 * `controlHeight.sm` high with a smaller label and `lg` is `controlHeight.lg` high with the
 * theme's label role and the middle icon (`inset` and padding continue the step symmetrically;
 * the theme has no larger track step). The track is as wide as its segments with a
 * pointer (`fill` shares it, as a touch screen always does). The theme's `tabs` recipe draws it
 * (`control("tabs")`: the track's face and edge, the plate's surface, the chosen label's weight),
 * because a strip of tabs and a row of segments are the same control to the theme.
 *
 * The track's and the plate's paint are classes (the app's `class` comes after them); where the
 * plate sits and its backdrop blur stay style. `item(state)`: a segment's props (its paint as
 * classes, hover on the others, the focus ring, dimmed while disabled).
 */
function segmentedLook(size?: Live<SegmentedControlSize>, fill?: Live<boolean>) {
  const small = () => read(size) === "sm";
  const large = () => read(size) === "lg";
  const spread = () => !pointer || !!read(fill);
  // The track's padding, and the room the plate keeps inside it: the same step, so a segment's own
  // box is the plate's box — the one the pointer's hover paints. `lg` continues the 2/3/4
  // symmetric step (no theme value above the default track).
  const inset = () => (small() ? 2 : large() ? 4 : 3);
  const height = () => (small() ? controlHeight.sm : large() ? controlHeight.lg : controlSize.tabs);
  const pill = () => control("tabs").track.corner === CAPSULE_RADIUS;
  const plateHeight = () => height() - inset() * 2;
  // The track's corner, and the plate's one step inside it — concentric: `tabs.track.corner`
  // (`full` snaps to half the strip's height), with the curve the theme states for corners.
  const radius = () => {
    const corner = control("tabs").track.corner;
    return corner === CAPSULE_RADIUS ? height() / 2 : corner;
  };
  const corners = (step = 0) => rounded(radius(), step);
  const plate = () => control("tabs").indicator.style;
  const plateBorderWidth = () => {
    const edge = plate().borderColor;
    return edge === undefined || edge === "transparent" ? 0 : stroke.control;
  };
  // The track's paint: the theme's corner, face and edge, as the class an app's `class` restyles.
  const trackFace = (): ViewStyle => ({ ...corners(), ...control("tabs").track.style });
  const face = (): ViewStyle => ({
    ...corners(inset()),
    borderWidth: plateBorderWidth(),
    borderColor: "transparent",
  });
  // The plate's paint, as the class the control's own view wears.
  const plateFace = (): ViewStyle => ({ ...face(), ...plate() });
  return {
    get class(): string {
      return lookClasses(trackFace()).class;
    },
    get style(): ViewStyle {
      return {
        height: height(),
        flexDirection: "row",
        alignSelf: spread() ? "stretch" : "flex-start",
        gap: 2,
        padding: inset(),
        ...lookClasses(trackFace()).rest,
      };
    },
    /** A segment's label size: the small control's beside a smaller track, the theme's label role
     * on `lg`. */
    get labelSize(): number {
      return small() ? SEGMENT_LABEL_SMALL : large() ? font.size("label") : SEGMENT_LABEL;
    },
    /** A segment's icon side: 14 at `sm` and `default`, the middle theme icon at `lg`. */
    get iconSize(): number {
      return large() ? iconSize.md : SEGMENT_ICON;
    },
    /** The plate's frame: the track's inside, where the plate's segment sits. */
    get frameStyle(): ViewStyle {
      return { position: "absolute", top: inset(), bottom: inset(), start: inset(), end: inset() };
    },
    get plateClass(): string {
      return lookClasses(plateFace()).class;
    },
    get plateStyle(): ViewStyle {
      return { ...lookClasses(plateFace()).rest };
    },
    item(state: SegmentState, iconOnly?: boolean): SegmentLook {
      // The segment's box: its corner and its (transparent) edge, and the label's ink and weight —
      // the resting ones and the `checked:` ones, so an app's `class` on the segment (plain or
      // under `checked:`) restyles the label.
      return {
        get class(): string {
          return [
            lookClasses(face()).class,
            inkClass(colors.mutedForeground),
            inkClass(colors.foreground, "checked"),
            weightClass(font.weight("label")),
            control("tabs").selectedWeight
              ? weightClass(control("tabs").selectedWeight, "checked")
              : "",
            enabledStateClass(read(state.disabled) ?? false, hoverOf(state), "hover"),
            enabledStateClass(read(state.disabled) ?? false, pressed(), "active"),
            disabledClass(),
          ]
            .filter(Boolean)
            .join(" ");
        },
        get style(): ViewStyle {
          return {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: SEGMENT_GAP,
            // A shared track divides between its segments; otherwise each is as wide as its label.
            ...(spread() ? { flex: 1 } : { flexShrink: 0 }),
            // Concentric with a capsule track: a segment's plate is never narrower than it is tall,
            // so a short label ("10", "1") stays a round or horizontal capsule instead of standing
            // on end against the track's semicircle.
            ...(pill() || iconOnly ? { minWidth: plateHeight() } : {}),
            // An icon-only segment has no label to pad: its box is the plate's height square.
            ...(iconOnly
              ? { paddingHorizontal: 0 }
              : {
                  paddingHorizontal: pill()
                    ? small()
                      ? 10
                      : large()
                        ? 16
                        : 12
                    : spread()
                      ? large()
                        ? 10
                        : 8
                      : large()
                        ? 12
                        : 10,
                }),
            ...lookClasses(face()).rest,
          };
        },
        get hoverStyle() {
          return read(state.disabled) ? undefined : lookClasses(hoverOf(state)).rest;
        },
        get activeStyle(): ViewStyle | undefined {
          return read(state.disabled) ? undefined : lookClasses(pressed()).rest;
        },
        get focusVisibleStyle(): ViewStyle {
          return feedback.focusRing();
        },
        get hitSlop() {
          const slop = feedback.touchSlop(height());
          return slop === undefined ? undefined : { top: slop, bottom: slop };
        },
      };
    },
  };
}

/** The room between a segment's icon and its label. */
const SEGMENT_GAP = 6;

/** A pressed segment dims, as a pressed tab does. */
const pressed = (): ViewStyle => ({ opacity: feedback.passive.pressedOpacity });

/** Under the pointer, a segment that is neither chosen nor disabled. */
const hoverOf = (state: SegmentState) =>
  read(state.selected) || read(state.disabled) ? undefined : feedback.hoverStyle();
