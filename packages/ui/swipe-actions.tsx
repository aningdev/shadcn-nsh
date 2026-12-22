// Swipe actions: a row that slides aside to reveal actions on its leading or trailing edge.
// Built on PanResponder for the drag, a group for one open row per list, and theme roles for the
// action fills.

import type { JSX, ViewProps, ViewStyle } from "nsh";
import {
  context,
  createAnimatedValue,
  effect,
  PanResponder,
  reduceMotion,
  signal,
  split,
  View,
  type Signal,
} from "nsh";

import {
  colors,
  font,
  motion,
  rounded,
  shape,
  toneColor,
  type Tone,
  resolveSurface,
} from "../theme";
import { disabledFadeClass, disabledFace, focusRingClass } from "./lib/feedback";
import { impactHaptic } from "./lib/haptics";
import { Icon, type IconSource } from "./lib/icons";
import { joinClass, stateProps } from "./lib/look";
import { density, controlSize } from "./lib/sizes";
import { createControllable, type ChangeDetails } from "./lib/state";
import { AsText, partTestID, pointer, read, type Live } from "./lib/utils";

// One row open at a time among the swipe rows of a list: the shared open-row slot and the context
// that hands it to the rows.

/** What rows of one list share: which row is open. */
interface SwipeGroupValue {
  /** The open row's id, `null` when none is. */
  readonly open: () => object | null;
  /** Make `id` the open row, or `null` for none. */
  readonly setOpen: (id: object | null) => void;
}

const SwipeGroupContext = context<SwipeGroupValue | null>(null);

/** A group of swipe rows, one open at a time. A list creates one and provides it to its rows. */
export function createSwipeGroup(): SwipeGroupValue {
  const open = signal<object | null>(null);
  return {
    open,
    setOpen: (id) => open.set(id),
  };
}

/** The group a row sits in, or `null` when no list provides one. */
function useSwipeGroup(): SwipeGroupValue | null {
  return SwipeGroupContext();
}

/** Provide a swipe group to the rows under a list. */
export function SwipeGroupProvider(props: { group: SwipeGroupValue; children?: JSX.Element }) {
  return (
    <SwipeGroupContext.Provider value={props.group}>{props.children}</SwipeGroupContext.Provider>
  );
}

/** The edge a swipe reveals actions on: `leading` (start, swiping right) or `trailing` (end, swiping left). */
export type SwipeActionsSide = "leading" | "trailing";

/** Why the open side changed. */
export type SwipeActionsChangeReason =
  | "swipe"
  | "fullSwipe"
  | "action"
  | "hover"
  | "keyboard"
  | "group";

/** A swipe row's props. `value` is the side open now, `null` when the row is closed. */
export type SwipeActionsProps = Omit<ViewProps, "children" | "role"> & {
  /** The open side (controlled), or `null` for closed. Leave it out and the row keeps its own. */
  value?: SwipeActionsSide | null;
  /** The side open at first, while `value` is not set. */
  defaultValue?: SwipeActionsSide | null;
  /** The open side changed: the new side (or `null`), and `details`. */
  onValueChange?: (
    value: SwipeActionsSide | null,
    details: ChangeDetails<SwipeActionsChangeReason>,
  ) => void;
  /** The row takes no swipes and its actions take no presses. */
  disabled?: boolean;
  children?: JSX.Element;
};

/** A side's action rail: its actions register with the row, which draws them on the rail. */
export type SwipeActionsSideProps = {
  children?: JSX.Element;
};

/** One action on a row's rail: a button with a fill from the theme. */
export type SwipeActionProps = Omit<ViewProps, "children" | "onPress"> & {
  /** Its words; drawn as its label unless an element is given. */
  children?: string | JSX.Element;
  /** An optional glyph above its words. */
  icon?: IconSource;
  /** Its fill and ink from the theme's tones, `neutral` (`secondary`) unless set. */
  tone?: Live<Tone>;
  /** What the action does: pressed by a tap, a full swipe (the first action), or an accessibility action. */
  onPress?: () => void;
};

/**
 * A row that swipes aside to reveal actions: a `SwipeActionsLeading` rail (swipe right), a
 * `SwipeActionsTrailing` rail (swipe left), or both, each holding `SwipeAction`s. It wraps an `Item`
 * or a `ListboxItem`. A drag past half a rail's width (or a flick) opens that rail; dragging further
 * than 60% of the row runs the first action on that side. Only one row of a list is open at a time.
 * The actions are also accessibility actions on the row, and on a desktop they open on hover and
 * focus; a hardware keyboard opens either rail with the left and right arrows and closes it with
 * Escape on every platform.
 */
export function SwipeActions(props: SwipeActionsProps) {
  const [own, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "disabled",
    "children",
    "testID",
    "ref",
    "class",
    "classList",
    "style",
    "onLayout",
    "onKeyDown",
    "onMouseEnter",
    "onMouseLeave",
    "onFocusIn",
    "onFocusOut",
    "accessibilityActions",
    "onAccessibilityAction",
  ]);
  const state = createControllable<SwipeActionsSide | null, SwipeActionsChangeReason>({
    get value() {
      return own.value;
    },
    get defaultValue() {
      return own.defaultValue ?? null;
    },
    get onValueChange() {
      return (next: SwipeActionsSide | null, details: ChangeDetails<SwipeActionsChangeReason>) =>
        own.onValueChange?.(next, details);
    },
  });
  const parentGroup = useSwipeGroup();
  const group = parentGroup ?? createSwipeGroup();
  const selfId = {};
  const leadingActions = signal<SwipeActionEntry[]>([]);
  const trailingActions = signal<SwipeActionEntry[]>([]);
  const leadingWidth = signal(0);
  const trailingWidth = signal(0);
  const rowWidth = signal(0);
  const dragX = createAnimatedValue(0);
  const dragPosition = signal(0);
  const dragging = signal(false);
  const lastReason = signal<SwipeActionsChangeReason | null>(null);
  const dragBase = signal(0);
  const crossedThreshold = signal(false);

  const disabled = () => !!own.disabled;
  const actionsFor = (side: SwipeActionsSide) =>
    side === "leading" ? leadingActions() : trailingActions();
  const railWidth = (side: SwipeActionsSide) =>
    side === "leading" ? leadingWidth() : trailingWidth();

  /** A side's settled offset: its rail's width, signed, or zero for closed. */
  const offsetFor = (side: SwipeActionsSide | null): number => {
    if (side === "leading") return leadingWidth();
    if (side === "trailing") return -trailingWidth();
    return 0;
  };

  /** Rubber-band a pull past the rail's end, eased by the row's width. */
  const rubber = (over: number, width: number): number => {
    const dim = Math.max(width, 1);
    return (1 - 1 / ((over * RUBBER_FACTOR) / dim + 1)) * dim;
  };

  const clampDrag = (next: number): number => {
    const width = rowWidth();
    if (next > 0) {
      const room = leadingWidth();
      if (room <= 0) return 0;
      return next <= room ? next : room + rubber(next - room, width);
    }
    if (next < 0) {
      const room = trailingWidth();
      if (room <= 0) return 0;
      return next >= -room ? next : -room - rubber(-room - next, width);
    }
    return 0;
  };

  const settle = (side: SwipeActionsSide | null) => {
    const target = offsetFor(side);
    dragPosition.set(target);
    if (reduceMotion()) {
      dragX.set(target);
      return;
    }
    const spring = motion.springOf("snappy") ?? motion.spring;
    if (spring) void dragX.spring(target, spring);
    else dragX.set(target);
  };

  const openSide = (
    next: SwipeActionsSide | null,
    report: {
      reason: SwipeActionsChangeReason;
      source?: "mouse" | "touch" | "keyboard" | "virtual" | "programmatic";
    },
  ) => {
    if (disabled() && next !== null) return;
    if (next !== null && railWidth(next) <= 0) return;
    if (next !== null) group.setOpen(selfId);
    const applied = state.setValue(next, report);
    const current = state.value();
    if (next === null) {
      lastReason.set(null);
      if (current === null && group.open() === selfId) group.setOpen(null);
      return;
    }
    if (applied || current === next) lastReason.set(report.reason);
  };

  const runEntry = (
    entry: SwipeActionEntry,
    report: {
      reason: SwipeActionsChangeReason;
      source?: "mouse" | "touch" | "keyboard" | "virtual";
    },
  ) => {
    if (entry.disabled()) return;
    entry.run();
    openSide(null, report);
  };

  // A row in a list: when another row opens, close this one without taking the group's slot.
  effect(() => {
    const openId = group.open();
    if (openId !== null && openId !== selfId && state.value() !== null) {
      state.setValue(null, { reason: "group", source: "programmatic" });
    }
  });
  // A row opened by the app's value joins the group, so a list's next swipe closes it.
  effect(() => {
    if (state.value() !== null && group.open() !== selfId) group.setOpen(selfId);
  });

  // Follow the open side with the drag's resting offset, including controlled changes and a list
  // closing this row. While a finger drags, the pointer owns the offset.
  effect(() => {
    const side = state.value();
    if (dragging()) return;
    settle(side);
  });

  // The rail's own layout sets how far it opens and how far a full swipe must go.
  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_, g) =>
      !disabled() &&
      (leadingWidth() > 0 || trailingWidth() > 0) &&
      Math.abs(g.dx) > SLOP &&
      Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderGrant: () => {
      dragging.set(true);
      dragBase.set(dragPosition());
      crossedThreshold.set(false);
    },
    onPanResponderMove: (_, g) => {
      const next = clampDrag(dragBase() + g.dx);
      dragPosition.set(next);
      dragX.set(next);
      if (!crossedThreshold()) {
        const width = Math.max(rowWidth(), 1);
        const raw = dragBase() + g.dx;
        const pastRail =
          dragBase() === 0 &&
          ((next > 0 && leadingWidth() > 0 && next >= leadingWidth() / 2) ||
            (next < 0 && trailingWidth() > 0 && -next >= trailingWidth() / 2));
        const pastFull =
          (dragBase() === 0 && raw >= width * FULL_SWIPE && leadingWidth() > 0) ||
          (dragBase() === 0 && raw <= -width * FULL_SWIPE && trailingWidth() > 0);
        if (pastRail || pastFull) {
          crossedThreshold.set(true);
          impactHaptic("light");
        }
      }
    },
    onPanResponderRelease: (_, g) => {
      const pos = dragPosition();
      const base = dragBase();
      const raw = base + g.dx;
      const width = Math.max(rowWidth(), 1);
      const lead = leadingWidth();
      const trail = trailingWidth();
      if (base === 0 && raw <= -width * FULL_SWIPE && trail > 0) {
        const first = trailingActions()[0];
        if (first && !first.disabled()) {
          dragging.set(false);
          runEntry(first, { reason: "fullSwipe", source: "touch" });
          return;
        }
      }
      if (base === 0 && raw >= width * FULL_SWIPE && lead > 0) {
        const first = leadingActions()[0];
        if (first && !first.disabled()) {
          dragging.set(false);
          runEntry(first, { reason: "fullSwipe", source: "touch" });
          return;
        }
      }
      let side: SwipeActionsSide | null = null;
      if (Math.abs(g.vx) >= FLICK) {
        if (g.vx > 0 && lead > 0) side = "leading";
        else if (g.vx < 0 && trail > 0) side = "trailing";
      } else if (pos > 0 && lead > 0 && pos >= lead / 2) side = "leading";
      else if (pos < 0 && trail > 0 && -pos >= trail / 2) side = "trailing";
      dragging.set(false);
      openSide(side, { reason: "swipe", source: "touch" });
    },
    onPanResponderTerminate: () => {
      dragging.set(false);
      crossedThreshold.set(false);
    },
    onPanResponderTerminationRequest: () => false,
  });

  // The side the row shows: the open side, or the one a drag is revealing before the open state settles.
  const revealedSide = (): SwipeActionsSide | null => {
    if (dragging()) {
      const x = dragPosition();
      return x > 0 ? "leading" : x < 0 ? "trailing" : null;
    }
    return state.value();
  };

  const registerAction = (side: SwipeActionsSide, entry: SwipeActionEntry) => {
    const target: Signal<SwipeActionEntry[]> =
      side === "leading" ? leadingActions : trailingActions;
    target.update((entries) =>
      entries.some((found) => found.id === entry.id) ? entries : [...entries, entry],
    );
    return () => target.update((entries) => entries.filter((found) => found.id !== entry.id));
  };

  const rail = (side: SwipeActionsSide) => {
    const sideValue: SwipeSideValue = {
      side,
      revealed: () => state.value() === side,
      register: (entry) => registerAction(side, entry),
      close: () => openSide(null, { reason: "action", source: "virtual" }),
    };
    const entries = side === "leading" ? leadingActions : trailingActions;
    const setWidth = side === "leading" ? leadingWidth : trailingWidth;
    const frame: ViewStyle = {
      position: "absolute",
      top: 0,
      bottom: 0,
      ...(side === "leading" ? { start: 0 } : { end: 0 }),
      flexDirection: "row",
      opacity: revealedSide() === side ? 1 : 0,
      pointerEvents: state.value() === side ? "auto" : "none",
    };
    return (
      <View
        {...stateProps({}, { decorative: () => revealedSide() !== side })}
        testID={partTestID(read(own.testID), side)}
        style={frame}
        onLayout={({ bounds }) => setWidth.set(bounds.size.width)}
      >
        {() => entries().map((entry) => entry.render(sideValue))}
      </View>
    );
  };

  const actionList = () => {
    const out: { name: string; label: string }[] = [];
    for (const side of ["leading", "trailing"] as const) {
      actionsFor(side).forEach((entry, index) => {
        out.push({ name: `swipe-${side}-${index}`, label: entry.label() });
      });
    }
    return out;
  };

  const preferredHoverSide = (): SwipeActionsSide | null => {
    if (trailingWidth() > 0) return "trailing";
    if (leadingWidth() > 0) return "leading";
    return null;
  };

  const a11y = {
    get accessibilityActions() {
      const ownActions = own.accessibilityActions;
      return [...(Array.isArray(ownActions) ? ownActions : []), ...actionList()];
    },
  };

  const rootValue: SwipeRootValue = {
    register: registerAction,
    revealed: (side) => state.value() === side,
    close: () => openSide(null, { reason: "action", source: "virtual" }),
  };
  // The row's face: an opaque card that covers the rails when closed and moves with the content.
  const rootStyle: ViewStyle = {
    position: "relative",
    overflow: "hidden",
    width: "100%",
    ...rounded(shape.control),
  };

  return (
    <SwipeRootContext.Provider value={rootValue}>
      <View
        {...rest}
        {...a11y}
        {...pan.panHandlers}
        testID={read(own.testID)}
        role="group"
        focusable={!disabled()}
        ref={(view) => {
          if (typeof own.ref === "function") own.ref(view);
        }}
        onLayout={(e) => {
          rowWidth.set(e.bounds.size.width);
          own.onLayout?.(e);
        }}
        onMouseEnter={(e) => {
          if (pointer && state.value() === null) {
            const side = preferredHoverSide();
            if (side) openSide(side, { reason: "hover", source: "mouse" });
          }
          own.onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          if (state.value() !== null && lastReason() === "hover") {
            openSide(null, { reason: "hover", source: "mouse" });
          }
          own.onMouseLeave?.(e);
        }}
        onFocusIn={() => {
          if (pointer && state.value() === null) {
            const side = preferredHoverSide();
            if (side) openSide(side, { reason: "keyboard", source: "keyboard" });
          }
          own.onFocusIn?.();
        }}
        onFocusOut={() => {
          if (state.value() !== null && lastReason() === "keyboard") {
            openSide(null, { reason: "keyboard", source: "keyboard" });
          }
          own.onFocusOut?.();
        }}
        onKeyDown={(e) => {
          own.onKeyDown?.(e);
          const key = e.key.toLowerCase();
          if (key === "escape" && state.value() !== null) {
            openSide(null, { reason: "keyboard", source: "keyboard" });
            return;
          }
          if (key === "arrowright" || key === "right") {
            if (leadingWidth() <= 0) return;
            openSide(state.value() === "leading" ? null : "leading", {
              reason: "keyboard",
              source: "keyboard",
            });
          } else if (key === "arrowleft" || key === "left") {
            if (trailingWidth() <= 0) return;
            openSide(state.value() === "trailing" ? null : "trailing", {
              reason: "keyboard",
              source: "keyboard",
            });
          }
        }}
        onAccessibilityAction={(e) => {
          const match = /^swipe-(leading|trailing)-(\d+)$/.exec(e.actionName);
          if (match) {
            const side = match[1] as SwipeActionsSide;
            const index = Number(match[2]);
            const entry = actionsFor(side)[index];
            if (entry) runEntry(entry, { reason: "action", source: "virtual" });
            return;
          }
          own.onAccessibilityAction?.(e);
        }}
        class={joinClass(focusRingClass("focus-visible"), props.class)}
        classList={props.classList}
        style={[rootStyle, props.style ?? null]}
      >
        {() => rail("leading")}
        {() => rail("trailing")}
        <View
          testID={partTestID(read(own.testID), "content")}
          style={{
            backgroundColor: resolveSurface({ role: "card" }).style.backgroundColor,
            // physical: the drag translation is horizontal x, so the face's layout shift follows it.
            // Layout shifts with the open side while the transform carries the drag, so the hit
            // box covers exactly the visible face in every renderer.
            left: offsetFor(state.value()),
            translate: [dragX.sub(offsetFor(state.value())), 0],
          }}
        >
          {props.children}
        </View>
      </View>
    </SwipeRootContext.Provider>
  );
}

/** The actions a swipe to the right reveals, on the row's leading edge. */
export function SwipeActionsLeading(props: SwipeActionsSideProps) {
  return <SwipeSidePart side="leading">{props.children}</SwipeSidePart>;
}

/** The actions a swipe to the left reveals, on the row's trailing edge. */
export function SwipeActionsTrailing(props: SwipeActionsSideProps) {
  return <SwipeSidePart side="trailing">{props.children}</SwipeSidePart>;
}

/** One action on a rail: a theme-filled button that presses, and contributes an accessibility action. */
export function SwipeAction(props: SwipeActionProps) {
  const [own, rest] = split(props, [
    "children",
    "icon",
    "tone",
    "onPress",
    "disabled",
    "testID",
    "accessibilityLabel",
    "class",
    "classList",
    "style",
  ]);
  const side = SwipeSideContext();
  const id = {};
  const disabled = () => !!own.disabled || !side;
  const label = (): string => {
    const ownLabel = read(own.accessibilityLabel);
    if (ownLabel) return ownLabel;
    const children = read(own.children);
    return typeof children === "string" ? children : "";
  };
  const tone = () => read(own.tone) ?? "neutral";
  const fill = () => toneColor(tone());
  // Every tone's fill is its ink color (`toneColor`: `primary-ink` for `primary`), so the word on
  // it is the page's: white over a light page, dark over a dark one.
  const ink = () => colors.background;
  const actionStyle: ViewStyle = {
    minWidth: controlSize.row,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    gap: density.gap,
    paddingHorizontal: density.pad,
  };
  const entry: SwipeActionEntry = {
    id,
    label,
    disabled,
    run: () => {
      if (disabled()) return;
      own.onPress?.();
    },
    render: (rail) => (
      <View
        {...rest}
        {...stateProps({ disabled: disabled() })}
        testID={read(own.testID)}
        role="button"
        focusable={rail.revealed() && !disabled()}
        accessibilityLabel={label() || undefined}
        disabled={disabled()}
        onPress={() => {
          if (disabled()) return;
          entry.run();
          rail.close();
        }}
        class={joinClass(
          joinClass(focusRingClass("focus-visible"), disabled() ? disabledFadeClass() : undefined),
          props.class,
        )}
        classList={props.classList}
        style={[
          actionStyle,
          { backgroundColor: fill() },
          disabled() ? disabledFace() : null,
          props.style ?? null,
        ]}
      >
        {own.icon ? <Icon icon={read(own.icon)!} size={controlSize.control} tint={ink()} /> : null}
        {own.children !== undefined ? (
          <AsText
            style={{
              color: ink(),
              fontSize: controlSize.detail,
              fontWeight: font.weight("label"),
              textAlign: "center",
            }}
          >
            {own.children}
          </AsText>
        ) : null}
      </View>
    ),
  };
  effect(() => {
    if (!side) return;
    return side.register(entry);
  });
  return null;
}

// Private helpers & looks

/** One action as the row records it for full swipe and accessibility actions. */
interface SwipeActionEntry {
  readonly id: object;
  readonly label: () => string;
  readonly disabled: () => boolean;
  readonly run: () => void;
  readonly render: (rail: SwipeSideValue) => JSX.Element;
}

/** What a `SwipeAction` reads from the rail it sits in. */
interface SwipeSideValue {
  readonly side: SwipeActionsSide;
  readonly revealed: () => boolean;
  readonly register: (entry: SwipeActionEntry) => () => void;
  readonly close: () => void;
}

/** What the two side parts read from the root: where their actions register and how the root opens. */
interface SwipeRootValue {
  readonly register: (side: SwipeActionsSide, entry: SwipeActionEntry) => () => void;
  readonly revealed: (side: SwipeActionsSide) => boolean;
  readonly close: (side: SwipeActionsSide) => void;
}

const SwipeRootContext = context<SwipeRootValue | null>(null);
const SwipeSideContext = context<SwipeSideValue | null>(null);

const SLOP = 8;
const FLICK = 300;
const FULL_SWIPE = 0.6;
const RUBBER_FACTOR = 0.55;

function SwipeSidePart(props: SwipeActionsSideProps & { side: SwipeActionsSide }) {
  const root = SwipeRootContext();
  const value: SwipeSideValue = {
    side: props.side,
    revealed: () => root?.revealed(props.side) ?? false,
    register: (entry) => root?.register(props.side, entry) ?? (() => {}),
    close: () => root?.close(props.side),
  };
  return <SwipeSideContext.Provider value={value}>{props.children}</SwipeSideContext.Provider>;
}
