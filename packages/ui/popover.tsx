// A popover: the parts first. Its panel's surface is `popoverSurface` in `lib/popup`, shared with a
// color picker.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.

import type { JSX, StyleProp, TextProps, ViewProps, ViewStyle } from "nsh";
import { context, split, View } from "nsh";
import {
  HoverCard as BaseHoverCard,
  Popover as BasePopover,
  type OpenChangeReason,
  type PopoverProps as BasePopoverProps,
} from "nsh/base";

import { controlHeight } from "../theme";
import { Button, type ButtonProps, type ButtonSize } from "./button";
import { PopIn, popoverSurface } from "./lib/popup";
import { createOpenState, createSlot, type OpenState, type Slot } from "./lib/state";
import { AsText, joinClass } from "./lib/utils";

/** Why a popover closed (`onOpenChange`'s `reason`): `nsh/base`'s `OpenChangeReason`, under this part's name. */
export type PopoverOpenChangeReason = OpenChangeReason;

/** The root: it owns whether the popover is open, and the trigger slot. */
export type PopoverProps = {
  /** Controlled; leave it out and the root keeps the state (`defaultOpen`). */
  open?: boolean | null;
  defaultOpen?: boolean;
  children?: JSX.Element;
  onOpenChange?: (event: { open: boolean; reason: PopoverOpenChangeReason }) => void;
  /**
   * The pointer resting on the trigger (or keyboard focus staying on it) opens the popover, and
   * moving away closes it; on a touch screen a press opens it.
   *
   * @default false
   */
  openOnHover?: boolean;
  /**
   * Milliseconds the pointer rests on the trigger before the popover opens (default 600).
   * `Infinity`: never by itself, only when the app opens it (or a press on a touch screen).
   *
   * @default 600
   */
  openDelay?: number;
  /**
   * Milliseconds the pointer is away from both the trigger and the popover before it closes
   * (default 300): time to move from one to the other. `Infinity`: only Escape, a press outside
   * or the app closes it.
   *
   * @default 300
   */
  closeDelay?: number;
  onOpen?: () => void;
  onClose?: () => void;
  /** The user tried to close it (Escape, a press outside), in press mode; it never fires in
   * `openOnHover` mode, where moving away and `onOpenChange` report the close. */
  onCancel?: () => void;
};

/**
 * The panel. Every prop of `nsh/base`'s Popover passes through but the ones the root owns;
 * `popoverSurface` is the surface of the `PopIn` it comes in with, and `class` and `style` go
 * over it (shadcn's `className` on the content). `testID` names that painted surface. Defaults:
 * placement `bottom`. `closeOnEscape`,
 * `closeOnPressOutside` and `onCancel` are press-mode props: in `openOnHover` mode they are not
 * passed to the base control.
 */
export type PopoverContentProps = Omit<
  BasePopoverProps,
  | "trigger"
  | "open"
  | "defaultOpen"
  | "onOpenChange"
  | "onOpen"
  | "onClose"
  | "onCancel"
  | "children"
> & {
  /** A line or two: 12 points of padding and 4 between rows. */
  compact?: boolean;
  /** The panel's width; unset, as wide as its content. */
  width?: number;
  /** Classes of the panel's surface, over `popoverSurface`. */
  class?: string;
  /** Tailwind classes toggled on the panel's surface. */
  classList?: Record<string, boolean | null | undefined>;
  /** The panel's surface, over `popoverSurface` (`{ padding: 0 }` for content that brings its own). */
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
};

/**
 * What opens the popover: a button drawn by the trigger (a string is its label, `size="icon"` a
 * square one), or any other single element as the trigger itself (its press, focus, hover and
 * open state land on it, no view in between). An element child keeps its own look and press, so
 * the button props (`variant`, `size`, `icon`, `busy`, `disabled`, `expanded`) do not reach it;
 * `class`, `classList`, `style`, `testID` and the accessibility props stay on it as given.
 */
export type PopoverTriggerProps = Omit<ButtonProps, "children" | "size"> & {
  /** `icon`: a square `Button`, its width the default button's height, from `icon` (or an
   * element child) and named by `accessibilityLabel` or a string child; `sm` … `lg`: a `Button`,
   * its string child the label. Default `default`.
   * @default "default"
   */
  size?: ButtonSize | "icon";
  /** A string is the button's label (or, at `size="icon"`, its name); any other single element
   * is the trigger itself. */
  children?: string | JSX.Element;
};

/** The header block of a panel (not an `nsh/base` part): the app's layout and type. */
export type PopoverHeaderProps = Omit<ViewProps, "children"> & {
  children?: JSX.Element;
};

/** A panel's title: a string is text, anything else is drawn as given (so the text props do not reach it). */
export type PopoverTitleProps = Omit<TextProps, "children"> & {
  children?: string | JSX.Element;
};

/** A panel's quieter text under the title: as `PopoverTitle`. */
export type PopoverDescriptionProps = PopoverTitleProps;

/** The root of a popover's parts. */
export function Popover(props: PopoverProps) {
  const state = createOpenState<OpenChangeReason>(props);
  const trigger = createSlot<JSX.Element>();
  // The trigger registers whether it is disabled; the content reads it when it would open.
  const disabledTrigger = { read: () => false };
  return (
    <PopoverContext.Provider
      value={{
        ...state,
        trigger,
        disabled: () => disabledTrigger.read(),
        setDisabled: (read) => {
          disabledTrigger.read = read;
        },
        // Read when the content is placed: a mode or a delay the app changes follows without a
        // new root.
        openOnHover: () => Boolean(props.openOnHover),
        openDelay: () => props.openDelay,
        closeDelay: () => props.closeDelay,
        get onOpen() {
          return props.onOpen;
        },
        get onClose() {
          return props.onClose;
        },
        get onCancel() {
          return props.onCancel;
        },
      }}
    >
      {props.children}
    </PopoverContext.Provider>
  );
}

/** Opens the popover: a button the trigger draws, or the element itself for any other element. */
export function PopoverTrigger(props: PopoverTriggerProps) {
  const ctx = usePopover();
  ctx.setDisabled(() => Boolean(props.disabled));
  // The trigger is an element, as an app hands one to `nsh/base` (`trigger={<View …>}`, the shape
  // upstream's demos use): built here, and placed by the popover without building it again on
  // every layout. A single element is the trigger itself — `nsh/base` hands its press, focus and
  // open state to that element, and its own look, test id and name stay — so no view goes between
  // them. Which host the trigger is follows its props: the `If`s below pick the square button, the
  // button of a string child, or the element, so a `size` or an `icon` that arrives later draws
  // the other host. Everything else is a JSX attribute or the spread's getter, read where the
  // button draws it, so it too follows. Only the child's kind is read once, and a child's kind
  // never changes (one that does arrives as a function, drawn as given).
  const kids = props.children;
  // `size` is the trigger's (it adds `"icon"`); the buttons below narrow it to a button's.
  const button = props as Omit<PopoverTriggerProps, "size"> & { size?: ButtonSize };
  ctx.trigger.set(
    <If
      when={props.size === "icon"}
      else={
        <If when={typeof kids === "string" || props.icon != null} else={kids ?? <View />}>
          <Button {...button} variant={props.variant ?? "secondary"} expanded={ctx.open()} />
        </If>
      }
    >
      <Button
        {...button}
        variant={props.variant ?? "secondary"}
        size="default"
        accessibilityLabel={
          props.accessibilityLabel ?? (typeof kids === "string" ? kids : undefined)
        }
        expanded={Boolean(props.selected) || ctx.open()}
        style={[{ width: controlHeight.md, paddingHorizontal: 0 }, props.style ?? null]}
      />
    </If>,
  );
  return null;
}

/** The panel, over `popoverSurface`. */
export function PopoverContent(props: PopoverContentProps) {
  const ctx = usePopover();
  const [, rest] = split(props, [
    "children",
    "compact",
    "width",
    "class",
    "classList",
    "style",
    "placement",
    "align",
    "offset",
    "margin",
    "closeOnEscape",
    "closeOnPressOutside",
    "testID",
  ]);
  const placement = () => props.placement ?? "bottom";
  const panel = () => (
    <PopIn
      side={placement()}
      testID={props.testID}
      class={joinClass(undefined, props.class)}
      classList={props.classList}
      style={[popoverSurface({ compact: props.compact, width: props.width }), props.style ?? null]}
    >
      {/* children-lint: the panel's contents, built when it opens, not before. */}
      {props.children}
    </PopIn>
  );
  // One panel builder, two bases: the pointer opens the hover one, a press opens the other.
  return (
    <If
      when={ctx.openOnHover()}
      else={
        <BasePopover
          {...rest}
          open={ctx.disabled() ? false : ctx.open()}
          trigger={ctx.trigger.get() ?? <View />}
          placement={placement()}
          align={props.align}
          offset={props.offset}
          margin={props.margin}
          closeOnEscape={props.closeOnEscape}
          closeOnPressOutside={props.closeOnPressOutside}
          onOpenChange={({ open, reason }) => {
            if (ctx.disabled()) return;
            ctx.setOpen(open, reason);
          }}
          onOpen={ctx.onOpen}
          onClose={ctx.onClose}
          onCancel={ctx.onCancel}
        >
          {panel}
        </BasePopover>
      }
    >
      <BaseHoverCard
        {...rest}
        open={ctx.disabled() ? false : ctx.open()}
        trigger={ctx.trigger.get() ?? <View />}
        placement={placement()}
        openDelay={ctx.openDelay()}
        closeDelay={ctx.closeDelay()}
        align={props.align}
        offset={props.offset}
        margin={props.margin}
        onOpenChange={({ open, reason }) => {
          if (ctx.disabled()) return;
          ctx.setOpen(open, reason);
        }}
        onOpen={ctx.onOpen}
        onClose={ctx.onClose}
      >
        {panel}
      </BaseHoverCard>
    </If>
  );
}

/** The block around a panel's title and its description. */
export function PopoverHeader(props: PopoverHeaderProps) {
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <View
      {...rest}
      class={joinClass(undefined, props.class)}
      classList={props.classList}
      style={props.style}
    >
      {props.children}
    </View>
  );
}

/** A panel's title; a string child is `Text` (give it the app's type with `style`). */
export function PopoverTitle(props: PopoverTitleProps) {
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <AsText
      {...rest}
      class={joinClass(undefined, props.class)}
      classList={props.classList}
      style={props.style}
    >
      {props.children}
    </AsText>
  );
}

/** A panel's text under the title; as `PopoverTitle`. */
export function PopoverDescription(props: PopoverDescriptionProps) {
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <AsText
      {...rest}
      class={joinClass(undefined, props.class)}
      classList={props.classList}
      style={props.style}
    >
      {props.children}
    </AsText>
  );
}

// Private helpers

type PopoverContextValue = OpenState & {
  trigger: Slot<JSX.Element>;
  /** The trigger is disabled: the popover stays closed. Reads the trigger's latest value. */
  disabled: () => boolean;
  setDisabled: (read: () => boolean) => void;
  /** Whether the pointer opens it, and how long it rests before and after. */
  openOnHover: () => boolean;
  openDelay: () => number | undefined;
  closeDelay: () => number | undefined;
  onOpen?: () => void;
  onClose?: () => void;
  onCancel?: () => void;
};

const PopoverContext = context<PopoverContextValue | null>(null);

function usePopover() {
  const ctx = PopoverContext();
  if (!ctx) throw new Error("Popover parts must be used within <Popover>");
  return ctx;
}
