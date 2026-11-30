// A segmented control: the look (`segmentedLook`) and the parts that wear it.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.

import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { cleanup, context, effect, platform, signal, split, Text, untracked, View } from "nsh";
import {
  Tab as BaseTab,
  Tabs as BaseTabs,
  type TabProps as BaseTabProps,
  type TabsProps as BaseTabsProps,
} from "nsh/base";
import { SegmentedControl as SystemSegmentedControl } from "nsh/mobile";

import {
  colors,
  controlHeight,
  feedback,
  font,
  rounded,
  shape,
  stroke,
  surface,
  systemControls,
} from "../theme";
import { selectionHaptic } from "./lib/haptics";
import { joinClass, type Live, read } from "./lib/utils";
import { hoverOf, type TabLook, type TabState } from "./tabs";

/**
 * A segmented control's size: the theme's middle height (`height.md`) by default, its small one
 * (`height.sm`) for `sm`.
 */
export type SegmentedSize = "sm" | "default";

/** Composition root: the selected segment value. */
export type SegmentedProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children?: JSX.Element;
  /** Tailwind classes on the root. */
  class?: string | null;
  /** Tailwind classes toggled on the root. */
  classList?: Record<string, boolean | null | undefined>;
  style?: StyleProp<ViewStyle>;
};

/** The sink the segments sit in (`nsh/base`'s `Tabs`): the track and its thumb. */
export type SegmentedListProps = Omit<BaseTabsProps, "children"> & {
  /** @default "default" */
  size?: SegmentedSize;
  fill?: boolean;
  children?: JSX.Element;
};

/** One segment. String children are the label. */
export type SegmentedItemProps = Omit<BaseTabProps, "selected" | "children"> & {
  value: string;
  count?: number;
  children?: string | JSX.Element;
};

/** Holds the selected value; wrap {@link SegmentedList} and panels. */
export function Segmented(props: SegmentedProps) {
  const [, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "children",
    "class",
    "classList",
    "style",
  ]);
  const uncontrolled = signal(props.value ?? props.defaultValue ?? "");
  const value = () => (props.value != null ? props.value : uncontrolled());

  return (
    <SegmentedContext.Provider
      value={{
        value,
        onValueChange: (next) => {
          if (props.value == null) uncontrolled.set(next);
          props.onValueChange?.(next);
        },
      }}
    >
      <View
        {...rest}
        class={joinClass(undefined, props.class)}
        classList={props.classList}
        style={props.style ?? null}
      >
        {props.children}
      </View>
    </SegmentedContext.Provider>
  );
}

/** The track list. Pass `size` and `fill` here (they are read once per control). */
export function SegmentedList(props: SegmentedListProps) {
  const ctx = useSegmented();
  const [, rest] = split(props, [
    "size",
    "fill",
    "class",
    "classList",
    "style",
    "indicatorStyle",
    "children",
  ]);
  const size = () => props.size ?? "default";
  const fill = () => !!props.fill;
  const look = segmentedLook({ size, fill });

  // The items register as they render. A value keeps the rank it first had, so an item that `If`
  // takes away and brings back is not moved to the end of the control. The registry is a plain
  // array: a signal written here and read here in the same render would loop the commit.
  const registered: RegisteredSlot[] = [];
  const ranks = new Map<string, number>();
  const counters = { id: 0, rank: 0 };
  const revision = signal(0);
  const ready = signal(false);
  const register = (segment: RegisteredSegment) =>
    untracked(() => {
      const value = segment.value();
      const existing = ranks.get(value);
      const rank = existing ?? counters.rank;
      const id = ++counters.id;
      if (existing === undefined) counters.rank += 1;
      ranks.set(value, rank);
      registered.push({ ...segment, id, rank });
      revision.update((n) => n + 1);
      return id;
    });
  const unregister = (id: number) =>
    untracked(() => {
      const at = registered.findIndex((slot) => slot.id === id);
      if (at === -1) return;
      registered.splice(at, 1);
      revision.update((n) => n + 1);
    });
  const segments = () => [...registered].sort((a, b) => a.rank - b.rank);

  // Decide after the commit, when every item has registered. `ready` is the only signal the tree
  // reads; registration only bumps `revision`, which this effect and the system control follow.
  effect(() => {
    revision();
    const next =
      systemControls() &&
      size() === "default" &&
      props.accessibilityLabel == null &&
      !hasLookOverride(props) &&
      registered.every((segment) => segment.fits());
    if (ready() !== next) ready.set(next);
  });
  const system = () => ready();
  const items = () => {
    revision();
    return segments().map((segment) => ({ title: segment.title(), disabled: segment.disabled() }));
  };
  const selectedIndex = () => {
    const current = ctx.value();
    const slots = segments();
    const index = slots.findIndex((slot) => slot.value() === current);
    return index === -1 ? slots.length : index;
  };
  const hidden = (): ViewStyle | null => (system() ? { display: "none" } : null);
  const value: SegmentedListValue = { size, fill, system, register, unregister };

  return (
    <SegmentedListContext.Provider value={value}>
      <>
        <If when={system()}>
          <SystemSegmentedControl
            items={items()}
            selectedIndex={selectedIndex()}
            classList={props.classList}
            testID={props.testID}
            style={{ alignSelf: "stretch" }}
            onChange={({ index }) => {
              const segment = segments()[index];
              if (!segment || segment.disabled()) return;
              ctx.onValueChange(segment.value());
              segment.onPress?.();
            }}
          />
        </If>
        {/* The tabs stay mounted while the system control shows: registration must not depend on
            which branch is visible, or swapping the two would churn the items. */}
        <BaseTabs
          {...rest}
          class={props.class}
          classList={props.classList}
          indicatorStyle={[look.indicatorStyle, props.indicatorStyle ?? null]}
          style={[look.style, props.style ?? null, hidden()]}
        >
          {props.children}
        </BaseTabs>
      </>
    </SegmentedListContext.Provider>
  );
}

/** A segment in the list. */
export function SegmentedItem(props: SegmentedItemProps) {
  const ctx = useSegmented();
  const list = SegmentedListContext();
  // One read, here in the component body: the label is both the system segment's title and the
  // drawn tab's child.
  const kids = props.children;
  const [, rest] = split(props, [
    "value",
    "count",
    "children",
    "class",
    "classList",
    "style",
    "hoverStyle",
    "activeStyle",
    "focusVisibleStyle",
    "disabledStyle",
    "selectedStyle",
    "onPress",
    "accessibilityLabel",
  ]);
  const look = segmentedLook({
    size: () => list?.size() ?? "default",
    fill: () => !!list?.fill(),
  });
  const selected = () => ctx.value() === props.value;
  const segment = look.segment({
    selected: () => selected(),
    disabled: () => !!props.disabled,
  });

  if (list) {
    // The system control needs the segments' names before its children can be drawn. Registration
    // is by value, so a segment hidden by `If` keeps its place when it comes back.
    const id = list.register({
      value: () => props.value,
      title: () => (typeof kids === "string" ? kids : ""),
      disabled: () => !!props.disabled,
      fits: () =>
        typeof kids === "string" &&
        props.count === undefined &&
        props.accessibilityLabel == null &&
        !hasLookOverride(props),
      onPress: () => props.onPress?.(),
    });
    cleanup(() => list.unregister(id));
  }

  const drawn = (
    <BaseTab
      {...rest}
      selected={selected()}
      onPress={() => {
        // A press on the already selected segment is not a change: only the drawn path ticks,
        // the system control keeps its own feedback.
        if (!props.disabled && !selected()) selectionHaptic();
        ctx.onValueChange(props.value);
        props.onPress?.();
      }}
      class={props.class}
      classList={props.classList}
      style={[segment.style, props.style ?? null]}
      hoverStyle={[segment.hoverStyle ?? null, props.hoverStyle ?? null]}
      activeStyle={[segment.activeStyle ?? null, props.activeStyle ?? null]}
      focusVisibleStyle={[segment.focusVisibleStyle, props.focusVisibleStyle ?? null]}
      disabledStyle={[segment.disabledStyle, props.disabledStyle ?? null]}
      selectedStyle={props.selectedStyle}
    >
      {typeof kids === "string" ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: look.gap }}>
          <Text style={look.label(selected())}>{kids}</Text>
          <If when={props.count !== undefined}>
            <Text style={look.count}>{props.count}</Text>
          </If>
        </View>
      ) : (
        kids
      )}
    </BaseTab>
  );

  // The drawn tab and the system segment are the same child rendered once: only one is visible.
  return list ? <If when={!list.system()}>{drawn}</If> : drawn;
}

// Shared segmented primitives
// `radio-group` and the segmented demo wear `segmentedLook`.

/** Options of `segmentedLook`. */
export interface SegmentedLookOptions {
  /** Default `default`: the theme's `height.md` (`sm`: `height.sm`). Read where it is drawn. */
  size?: Live<SegmentedSize>;
  /** Span the row, the segments sharing it equally (always on a touch screen). */
  fill?: Live<boolean>;
}

/**
 * A segmented control's look. On a track (`style`, on `Tabs` or a `RadioGroup`): sunk, as wide as
 * its labels with a pointer (the theme's `height.md` high, 12-point labels, the thumb's corners a
 * step inside the track's), spanning the row on a touch screen or with `fill`; the selected
 * segment's thumb, standing off the track in both appearances (`surface("plate")`: a labelled block
 * chosen inside a well), as `Tabs`' traveling `indicatorStyle` or as a `Radio`'s `checkedStyle`
 * (`thumbStyle`). Each segment's props (`segment(state)`: hover, the focus ring, dimmed while
 * disabled) and its label are the look's.
 */
export function segmentedLook(o?: SegmentedLookOptions) {
  const small = () => read(o?.size) === "sm";
  const spread = () => !pointer || !!read(o?.fill);
  // The track's padding, and the room the thumb keeps inside it: both the same step, so a segment's
  // own box is the thumb's box — the one the pointer's hover paints.
  const inset = 2;
  // The theme's height scale, read where it is drawn: the middle step, or the small one for `sm`
  // (so a small control is as tall as a small button, and the two sit level in a row).
  const height = () => (small() ? controlHeight.sm : controlHeight.md);
  const plate = () => surface("plate").style;
  const plateBorderWidth = () => {
    const edge = plate().borderColor;
    return edge === undefined || edge === "transparent" ? 0 : stroke.control;
  };
  // The thumb: the track's raised plate, a segment's own box (the theme's `plate`: a labelled block
  // chosen inside a well).
  const thumb = (): ViewStyle => ({
    ...rounded(shape.control, inset),
    borderWidth: plateBorderWidth(),
    // A face without an edge of its own draws none: `surface("plate")` states the colour where it
    // names one, and a border with no colour of its own draws black.
    borderColor: "transparent",
    ...plate(),
  });
  return {
    get style(): ViewStyle {
      const channel = surface("channel").style;
      return {
        height: height(),
        flexDirection: "row",
        alignSelf: spread() ? "stretch" : "flex-start",
        padding: inset,
        ...rounded(shape.control),
        // The channel the chosen block sits in (`channel`), not the switch's track: in dark a
        // switch's track is as raised as its thumb, which would hide the thumb.
        ...channel,
        borderWidth:
          channel.borderColor === undefined || channel.borderColor === "transparent"
            ? 0
            : stroke.control,
      };
    },
    /** The thumb as `Tabs`' indicator, which the core springs to the selected tab. */
    get indicatorStyle(): ViewStyle {
      // The thumb takes a segment's box, which stands a pad in from the track's edge.
      return { top: inset, bottom: inset, ...thumb() };
    },
    /** The selected segment drawn on itself (a `Radio`'s `checkedStyle`). */
    get thumbStyle(): ViewStyle {
      return thumb();
    },
    segment(state: TabState): TabLook {
      return {
        // A clear edge the thumb's takes over, so a checked segment keeps its size.
        get style(): ViewStyle {
          return {
            ...(spread() ? { flex: 1, paddingHorizontal: 7 } : { paddingHorizontal: 9 }),
            ...rounded(shape.control, inset),
            borderWidth: plateBorderWidth(),
            borderColor: "transparent",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 5,
          };
        },
        get hoverStyle() {
          return hoverOf(state);
        },
        get focusVisibleStyle() {
          return feedback.focusRing();
        },
        get disabledStyle(): ViewStyle {
          return { opacity: feedback.disabled.contentOpacity };
        },
      };
    },
    label(selected: Live<boolean | undefined>): TextStyle {
      return {
        numberOfLines: 1,
        // No type role has this size: a segment's 12, 13 or 14 follow the control's size.
        fontSize: pointer ? 12 : small() ? 13 : 14,
        fontWeight: font.weight("label"),
        color: read(selected) ? colors.foreground : colors.mutedForeground,
      };
    },
    get count(): TextStyle {
      return {
        fontSize: font.size("caption"),
        color: colors.faint,
        fontVariant: ["tabular-nums"],
      };
    },
    /** The gap between a segment's parts: its label and its count. */
    get gap(): number {
      return 5;
    },
  };
}

// Private helpers & looks

const pointer = platform.desktop;

type SegmentedContextValue = {
  value: () => string;
  onValueChange: (value: string) => void;
};

const SegmentedContext = context<SegmentedContextValue | null>(null);

/** What a segment reads from its list: the options the list was given, read where a segment is drawn. */
type RegisteredSegment = {
  value: () => string;
  title: () => string;
  disabled: () => boolean;
  fits: () => boolean;
  onPress?: () => void;
};

type RegisteredSlot = RegisteredSegment & { id: number; rank: number };

type SegmentedListValue = {
  size: () => SegmentedSize;
  fill: () => boolean;
  system: () => boolean;
  register: (segment: RegisteredSegment) => number;
  unregister: (id: number) => void;
};

const SegmentedListContext = context<SegmentedListValue | null>(null);

/** A prop the system control cannot take: a look override, a platform look or an extra state. */
function hasLookOverride(props: object): boolean {
  const values = props as Record<string, unknown>;
  return Object.keys(values).some((key) => {
    const value = values[key];
    return (
      value != null &&
      (key === "class" ||
        key.endsWith("Class") ||
        key === "classList" ||
        key === "style" ||
        key.endsWith("Style") ||
        key === "ios" ||
        key === "android" ||
        key === "windows" ||
        key === "web")
    );
  });
}

function useSegmented() {
  const ctx = SegmentedContext();
  if (!ctx) throw new Error("Segmented parts must be used within <Segmented>");
  return ctx;
}
