// A card that previews what its trigger points at, on the pointer resting on it: `nsh/base`'s
// HoverCard, wearing the popover panel's look. A press-opened panel is `Popover`; a tip on a
// control is `Tooltip`.
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { context, split, View } from "nsh";
import {
  HoverCard as BaseHoverCard,
  type HoverCardProps as BaseHoverCardProps,
  type OpenChangeReason,
} from "nsh/base";

import { control, resolveSurface, rounded } from "../theme";
import { type ButtonProps, type ButtonSize, popupTriggerButton } from "./button";
import { popupHost } from "./lib/layer";
import { joinClass, lookClasses } from "./lib/look";
import { PopIn, popInStyles, popoverSurface, type PopupPositioning } from "./lib/popup";
import {
  type ChangeDetails,
  createOpenState,
  createSlot,
  inputSource,
  type OpenState,
} from "./lib/state";

/** Why the card opened or closed, as `nsh/base` reports it (`"hover"`, `"triggerPress"`, `"pressOutside"`, `"cancel"`). */
export type HoverCardOpenChangeReason = OpenChangeReason;

/**
 * The root: it owns whether the card is open and its delays, and nothing of how it looks.
 */
export type HoverCardProps = {
  /** Controlled; leave it out and the root keeps the state (`defaultOpen`). */
  open?: boolean | null;
  /** Open at first, while `open` is not set. */
  defaultOpen?: boolean;
  /** Milliseconds the pointer rests on the trigger before the card opens. */
  openDelay?: number;
  /** Milliseconds the pointer is away from both the trigger and the card before it closes. */
  closeDelay?: number;
  children?: JSX.Element;
  /** It asks to open or close, with why: `"hover"`, `"triggerPress"`, `"pressOutside"` or
   * `"cancel"`. Set `open` to follow it. `cancel()` does nothing: `nsh/base` has shown or hidden the
   * card before it reports. */
  onOpenChange?: (open: boolean, details: ChangeDetails<HoverCardOpenChangeReason>) => void;
  /** It is shown. */
  onOpen?: () => void;
  /** It is gone, after its exit. */
  onClose?: () => void;
};

/** What opens the card: a string is a `Button`'s label, an `icon` with no children a square icon
 * button named by `accessibilityLabel`, anything else a pressable of its own. */
export type HoverCardTriggerProps = Omit<ButtonProps, "children" | "size"> & {
  /** The button's size, for its string child or its icon-only square (`sm` … `lg` match
   * `IconButton`'s heights). */
  size?: ButtonSize;
  children?: string | JSX.Element;
};

/**
 * The content. Every prop of `nsh/base`'s HoverCard passes through but the ones the root owns;
 * `side`, `align`, `sideOffset` and `collisionPadding` are its placement, and style props go
 * over the look's.
 */
export type HoverCardContentProps = Omit<
  BaseHoverCardProps,
  | "trigger"
  | "open"
  | "defaultOpen"
  | "onOpenChange"
  | "onOpen"
  | "onClose"
  | "children"
  | "placement"
  | "offset"
  | "margin"
> &
  PopupPositioning & {
    /** A line or two: less padding, and less room between rows. */
    compact?: boolean;
    /** Its width in points. */
    width?: number;
    class?: string;
    /** Tailwind classes toggled on the panel. */
    classList?: Record<string, boolean | null | undefined>;
    style?: StyleProp<ViewStyle>;
    children?: JSX.Element;
  };

/** The root of a hover card: the open flag and the delays its trigger and content read. */
export function HoverCard(props: HoverCardProps) {
  const state = createOpenState<HoverCardOpenChangeReason>({
    get open() {
      return props.open;
    },
    defaultOpen: props.defaultOpen,
    onOpenChange: props.onOpenChange,
  });
  const trigger = createSlot<JSX.Element>();
  const disabledTrigger = { read: () => false };
  return (
    <HoverCardContext.Provider
      value={{
        ...state,
        trigger,
        disabled: () => disabledTrigger.read(),
        setDisabled: (read) => {
          disabledTrigger.read = read;
        },
        get openDelay() {
          return () => props.openDelay;
        },
        get closeDelay() {
          return () => props.closeDelay;
        },
        get onOpen() {
          return () => props.onOpen?.();
        },
        get onClose() {
          return () => props.onClose?.();
        },
      }}
    >
      {props.children}
    </HoverCardContext.Provider>
  );
}

/**
 * What the pointer rests on: a string child's `Button`, or the element itself with the open state
 * on it.
 */
export function HoverCardTrigger(props: HoverCardTriggerProps) {
  const ctx = useHoverCard();
  ctx.setDisabled(() => Boolean(props.disabled));
  ctx.trigger.set(popupTriggerButton(props, () => ctx.open()));
  return null;
}

/** The card: the popover panel's surface, placed against its trigger. */
export function HoverCardContent(props: HoverCardContentProps) {
  const ctx = useHoverCard();
  const [, rest] = split(props, [
    "children",
    "compact",
    "width",
    "class",
    "classList",
    "style",
    "side",
    "align",
    "sideOffset",
    "collisionPadding",
    "testID",
  ]);
  // The panel is made again on each opening.
  const side = () => props.side ?? "bottom";
  const look = () => lookClasses(popoverSurface({ compact: props.compact, width: props.width }));
  return (
    <BaseHoverCard
      {...rest}
      open={ctx.disabled() ? false : ctx.open()}
      trigger={ctx.trigger.get() ?? <View />}
      placement={side()}
      openDelay={ctx.openDelay()}
      closeDelay={ctx.closeDelay()}
      align={props.align}
      offset={props.sideOffset}
      margin={props.collisionPadding}
      onOpenChange={({ open, reason }) => {
        if (ctx.disabled()) return;
        ctx.setOpen(open, { reason, source: inputSource() });
      }}
      onOpen={ctx.onOpen}
      onClose={ctx.onClose}
      popupMacos={
        props.popupMacos ??
        popupHost(resolveSurface({ layer: "popover", host: "popup", part: "popover" })).popupMacos
      }
      popupWindows={
        props.popupWindows ??
        popupHost(resolveSurface({ layer: "popover", host: "popup", part: "popover" })).popupWindows
      }
      popupStyle={{
        ...rounded(control("popup").corner),
        ...popInStyles(side()).style,
      }}
      popupStartingStyle={popInStyles(side()).starting}
      popupEndingStyle={popInStyles(side()).ending}
    >
      <PopIn
        testID={props.testID}
        class={joinClass(look().class, props.class)}
        classList={props.classList}
        style={[look().rest, props.style ?? null]}
      >
        {props.children}
      </PopIn>
    </BaseHoverCard>
  );
}

// Private helpers

type HoverCardContextValue = OpenState<HoverCardOpenChangeReason> & {
  trigger: ReturnType<typeof createSlot<JSX.Element>>;
  /** The trigger is disabled: the card stays shut, even when the app owns `open`. */
  disabled: () => boolean;
  setDisabled: (read: () => boolean) => void;
  openDelay: () => number | undefined;
  closeDelay: () => number | undefined;
  onOpen: () => void;
  onClose: () => void;
};

const HoverCardContext = context<HoverCardContextValue | null>(null);

function useHoverCard(): HoverCardContextValue {
  const ctx = HoverCardContext();
  if (ctx == null) throw new Error("HoverCard parts must be used within <HoverCard>");
  return ctx;
}
