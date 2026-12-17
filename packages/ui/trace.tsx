// A trace: the steps an agent took, one line each — a reasoning, a tool call, a source — and a line
// that opens onto what it did.

import type { JSX, StyleProp, TextProps, TextStyle, ViewProps, ViewStyle } from "nsh";
import { context, effect, reduceMotion, signal, split, Text, View } from "nsh";
import {
  Button as BaseButton,
  type ButtonProps as BaseButtonProps,
  Collapsible as BaseCollapsible,
  type CollapsibleProps as BaseCollapsibleProps,
  Link as BaseLink,
  type LinkProps as BaseLinkProps,
} from "nsh/base";

import {
  colors,
  controlHeight,
  feedback,
  font,
  iconSize,
  motion,
  rounded,
  shape,
  terminal,
} from "../theme";
import type { DisclosureOpenChangeReason, DisclosureProps } from "./lib/disclosure";
import { disabledFadeClass, pressedClass } from "./lib/feedback";
import { ChevronRight, Icon, type IconSource } from "./lib/icons";
import { joinClass, lookClasses, stateProps } from "./lib/look";
import { cssMotion, loopMotionStyle, motionClass } from "./lib/motion";
import { tabularNumerals } from "./lib/numerals";
import {
  createOpenState,
  createReactiveSlot,
  inputSource,
  type OpenState,
  type Slot,
} from "./lib/state";
import { AsText } from "./lib/utils";
import { Spinner } from "./spinner";

/** A line's state: `running` shows a spinner in the icon slot and pulses its title, `pending` is dimmed, `error` takes the destructive role. */
export type TraceStatus = "running" | "pending" | "error";

/** The column the steps stand in. */
export type TraceProps = ViewProps;

/** One step of a trace: a row of a `TraceIcon`, a `TraceTitle` and a `TraceDescription`. */
export type TraceLineProps = ViewProps & {
  /** `running` shows a spinner in the icon slot and pulses the title, `pending` dims the line, `error` takes the destructive role and says the step failed. Default none: a step that is done.
   * @default "none"
   */
  status?: TraceStatus;
};

/** The step's icon: `icon`, or a glyph of the app's given as children. */
export type TraceIconProps = ViewProps & {
  /** The step's icon (a lucide `IconNode`, such as `Search`, or an image source): sized by the line, tinted by its status, hidden from screen readers (the title says what the step is). */
  icon?: IconSource;
};

/** What a line says it is doing or did. */
export type TraceTitleProps = TextProps;

/** A quieter note after the title: a duration, a count. */
export type TraceDescriptionProps = TextProps;

/** The column of a line and the panel it opens onto (`TraceCollapsible`): it owns whether the
 * panel is open, and reveals it. */
export type TraceCollapsibleProps = DisclosureProps & {
  /** The panel opens and closes with a clipped height that springs, as a `Collapsible`'s (`reveal`),
   * so what follows the line moves with it. Default `true`, and off with reduced motion.
   * @default true
   */
  reveal?: boolean;
  /** The spring the reveal moves on; the theme's by default. Read when it opens. */
  revealSpring?: BaseCollapsibleProps["revealSpring"];
  /** Tailwind classes on the column, after the look. */
  class?: string;
  /** Tailwind classes toggled on the column. */
  classList?: Record<string, boolean | null | undefined>;
  /** Style over the column, after the look's. */
  style?: StyleProp<ViewStyle>;
};

/** What a pressable line adds to a line: the status it shows, the name its press has, and its
 * content. */
export type TraceActProps = {
  /** As on a `TraceLine`: what the step is doing, and what its icon says. */
  status?: TraceStatus;
  /** What pressing it does, for screen readers: the line's text is the step, not the action. */
  accessibilityLabel: string;
  /** The step: a `TraceIcon`, a `TraceTitle`, a `TraceDescription`. */
  children?: JSX.Element;
};

/** A line that runs something when pressed. Every `nsh/base` button prop passes through. */
export type TraceButtonProps = Omit<BaseButtonProps, "children" | "role" | "accessibilityLabel"> &
  TraceActProps;

/** A line that goes somewhere when pressed. Every `nsh/base` link prop passes through. */
export type TraceLinkProps = Omit<BaseLinkProps, "children" | "accessibilityLabel"> & TraceActProps;

/** The row that opens a collapsible line. */
export type TraceCollapsibleTriggerProps = {
  /** A `TraceLine`; the trigger adds the chevron after it. */
  children?: JSX.Element;
  disabled?: boolean;
  /** Tailwind classes on the row, after the line's look. */
  class?: string | null;
  /** Tailwind classes toggled on the row. */
  classList?: Record<string, boolean | null | undefined>;
  style?: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
  activeStyle?: StyleProp<ViewStyle>;
  /** The focus ring: a shadow, which no class can say, so it stays a style. */
  focusVisibleStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string | null;
};

/** What a line opened onto (`TraceCollapsibleContent`). */
export type TraceCollapsibleContentProps = ViewProps & {
  /** A string is drawn as muted text; anything else as given. */
  children?: string | JSX.Element;
};

/**
 * A trace, after shadcn/ui's: a column of lines — `TraceLine`s, or `TraceCollapsible`s for the
 * ones that open onto what they did. Lines are as wide as their content.
 */
export function Trace(props: TraceProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[traceLook.root, props.style ?? null]}
    >
      {props.children}
    </View>
  );
}

/**
 * One step: a `TraceIcon`, a `TraceTitle` and a `TraceDescription`, in a row. The row itself is
 * not pressable: a step that acts is a `TraceButton`, one that goes somewhere a `TraceLink`, and
 * one that opens onto what it did sits in a `TraceCollapsibleTrigger`.
 */
export function TraceLine(props: TraceLineProps) {
  const [, rest] = split(props, ["status", "class", "classList", "style"]);
  const collapsible = TraceCollapsibleContext();
  // The trigger's chevron follows the line's state, wherever it changes.
  effect(() => collapsible?.status.set(props.status));
  return (
    <TraceStatusScope status={props.status}>
      <View
        {...rest}
        {...lineState(props.status)}
        class={lineClass(props.status, props.class)}
        classList={props.classList}
        style={[traceLook.line, props.style ?? null]}
      >
        {props.children}
      </View>
    </TraceStatusScope>
  );
}

/**
 * A step that runs something when pressed: a line whose row is a button (the hand over it, the
 * keyboard's ring on it, Return and Space). Its name for screen readers is `accessibilityLabel`:
 * the step's text says what it is, not what pressing it does.
 */
export function TraceButton(props: TraceButtonProps) {
  const [, rest] = split(props, [
    "status",
    "accessibilityLabel",
    "children",
    "class",
    "classList",
    "style",
    "hoverStyle",
    "activeStyle",
    "focusVisibleStyle",
    "disabledStyle",
  ]);
  return (
    <TraceStatusScope status={props.status}>
      <BaseButton
        {...rest}
        accessibilityLabel={props.accessibilityLabel}
        class={joinClass(
          joinClass(traceLook.actClass(props.status), disabledFadeClass()),
          props.class,
        )}
        classList={props.classList}
        style={[traceLook.line, props.style ?? null]}
        hoverStyle={props.hoverStyle}
        activeStyle={props.activeStyle}
        focusVisibleStyle={[traceLook.focusVisible, props.focusVisibleStyle ?? null]}
        disabledStyle={props.disabledStyle ?? null}
      >
        {props.children}
      </BaseButton>
    </TraceStatusScope>
  );
}

/** A step that goes somewhere when pressed: a `TraceButton` whose `href` opens a page of the app or
 * a site, with the hand over it while it is enabled. */
export function TraceLink(props: TraceLinkProps) {
  const [, rest] = split(props, [
    "status",
    "accessibilityLabel",
    "children",
    "class",
    "classList",
    "style",
    "hoverStyle",
    "activeStyle",
    "focusVisibleStyle",
    "disabledStyle",
  ]);
  return (
    <TraceStatusScope status={props.status}>
      <BaseLink
        {...rest}
        accessibilityLabel={props.accessibilityLabel}
        class={joinClass(
          joinClass(traceLook.actClass(props.status), disabledFadeClass()),
          props.class,
        )}
        classList={props.classList}
        style={[traceLook.line, props.style ?? null]}
        hoverStyle={props.hoverStyle}
        activeStyle={props.activeStyle}
        focusVisibleStyle={[traceLook.focusVisible, props.focusVisibleStyle ?? null]}
        disabledStyle={props.disabledStyle ?? null}
      >
        {props.children}
      </BaseLink>
    </TraceStatusScope>
  );
}

/**
 * The icon slot of a line: `icon` at the theme's middle icon size, tinted by the line's status
 * (`destructive` for `error`), or a glyph of the app's given as children. A decorative slot: what
 * it draws says nothing to screen readers, which the title already says.
 */
export function TraceIcon(props: TraceIconProps) {
  const [, rest] = split(props, ["icon", "children", "class", "classList", "style"]);
  const line = TraceLineContext();
  return (
    <View
      {...rest}
      {...stateProps({}, { decorative: true })}
      class={props.class}
      classList={props.classList}
      style={[traceLook.icon, props.style ?? null]}
    >
      {line.status === "running" ? (
        <Spinner diameter={spinnerSide()} tint={colors.mutedForeground} />
      ) : props.icon ? (
        <Icon icon={props.icon} size={iconSide()} tint={traceLook.iconInk(line.status)} />
      ) : (
        props.children
      )}
    </View>
  );
}

/** What a line says it is doing or did: one line, cut with an ellipsis; it pulses while the line is `running`. */
export function TraceTitle(props: TraceTitleProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  const line = TraceLineContext();
  return (
    <Text
      {...rest}
      class={joinClass(traceLook.titleClass(line.status), props.class)}
      classList={props.classList}
      style={[
        traceLook.title,
        line.status === "running" ? loopMotionStyle("pulse") : null,
        props.style ?? null,
      ]}
    >
      {props.children}
    </Text>
  );
}

/** A quieter note after the title (`3 s`, `4 results`): it keeps its width, and its digits do not jump as they count. */
export function TraceDescription(props: TraceDescriptionProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  return (
    <Text
      {...rest}
      class={joinClass(traceLook.descriptionClass, props.class)}
      classList={props.classList}
      style={[traceLook.description, props.style ?? null]}
    >
      {props.children}
    </Text>
  );
}

/**
 * A line and the panel it opens onto: it owns whether the panel is open (`open` with
 * `onOpenChange`, or `defaultOpen`) and reveals it. Put a `TraceCollapsibleTrigger` holding the
 * line first, and a `TraceCollapsibleContent` after it. The same contract as
 * [`Collapsible`](./collapsible), on a trigger of a line's look.
 */
export function TraceCollapsible(props: TraceCollapsibleProps) {
  const [, rest] = split(props, [
    "open",
    "defaultOpen",
    "onOpenChange",
    "reveal",
    "revealSpring",
    "class",
    "classList",
    "style",
    "children",
  ]);
  const state = createOpenState<DisclosureOpenChangeReason>({
    get open() {
      return props.open;
    },
    defaultOpen: props.defaultOpen,
    onOpenChange: props.onOpenChange,
  });
  const status = signal<TraceStatus | undefined>(undefined);
  const value: TraceCollapsibleState = {
    ...state,
    panel: createReactiveSlot<JSX.Element>(),
    status: Object.assign(() => status(), {
      set: (next: TraceStatus | undefined) => status.set(next),
    }),
  };
  return (
    <TraceCollapsibleContext.Provider value={value}>
      <TraceCollapsibleFrame
        {...rest}
        reveal={props.reveal}
        revealSpring={props.revealSpring}
        class={props.class}
        classList={props.classList}
        style={props.style}
      >
        {props.children}
      </TraceCollapsibleFrame>
    </TraceCollapsibleContext.Provider>
  );
}

/** The row that opens the panel: a pressable line, with a chevron that turns as it opens. */
export function TraceCollapsibleTrigger(props: TraceCollapsibleTriggerProps) {
  const [, rest] = split(props, [
    "children",
    "disabled",
    "class",
    "classList",
    "style",
    "hoverStyle",
    "activeStyle",
    "focusVisibleStyle",
    "accessibilityLabel",
  ]);
  const ctx = useTraceCollapsible();
  // The marker takes the line's status, in a terminal as on a canvas: a failed step's is destructive.
  const chevronInk = () => (ctx.status() === "error" ? colors.destructive : colors.mutedForeground);
  return (
    <View
      {...rest}
      accessible
      role="button"
      disabled={Boolean(props.disabled)}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      {...stateProps(() => ({ expanded: ctx.open(), disabled: Boolean(props.disabled) }))}
      class={joinClass(
        joinClass(traceLook.lineClass, disabledFadeClass()),
        joinClass(traceLook.triggerClass, props.class),
      )}
      classList={props.classList}
      onPress={
        props.disabled
          ? undefined
          : () => ctx.setOpen(!ctx.open(), { reason: "triggerPress", source: inputSource() })
      }
      style={[traceLook.trigger, props.style ?? null]}
      hoverStyle={props.hoverStyle}
      activeStyle={props.activeStyle}
      focusVisibleStyle={[traceLook.focusVisible, props.focusVisibleStyle ?? null]}
    >
      {props.children}
      <View style={[traceLook.icon, traceLook.chevron(ctx.open())]}>
        {terminal ? (
          <Text style={{ color: chevronInk() }}>›</Text>
        ) : (
          <Icon icon={ChevronRight} size={iconSide()} tint={chevronInk()} />
        )}
      </View>
    </View>
  );
}

/** The panel under the line: the root reveals it as it opens and hides it as it closes. A string
 * child is muted text. */
export function TraceCollapsibleContent(props: TraceCollapsibleContentProps) {
  const ctx = useTraceCollapsible();
  const [, rest] = split(props, ["class", "classList", "style", "children"]);
  ctx.panel.set(
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[traceLook.content, props.style ?? null]}
    >
      <AsText class={traceLook.contentTextClass} style={traceLook.contentText}>
        {props.children}
      </AsText>
    </View>,
  );
  return null;
}

// Private helpers & looks

/** The side of the icon slot: the theme's middle icon (shadcn's `size-4`). */
const iconSide = () => iconSize.md;

/** The side of the spinner in the icon slot: the icon step under it, so it clears the box. */
const spinnerSide = () => iconSize.sm;

/** A trace's parts as the styles and classes they wear: spread each one onto the part that matches its name. */
interface TraceLook {
  /** The column (`Trace`). */
  readonly root: ViewStyle;
  /** A line (`TraceLine`): a row as wide as its content, dimmed while `pending`. */
  readonly line: ViewStyle;
  /** A line's class: the `group` its text follows when the pointer is on a pressable line, and the dimming of a queued one. */
  readonly lineClass: string;
  /** The dimming of a line that is queued (`pending`). */
  pendingClass(status: TraceStatus | undefined): string;
  /** A pressable line's hover and keyboard focus. */
  readonly focusVisible: ViewStyle;
  /** The icon's box (`TraceIcon`). */
  readonly icon: ViewStyle;
  /** A title's type (`TraceTitle`). */
  readonly title: TextStyle;
  /** A title's color classes: muted, the text color under the pointer, destructive when it failed, pulsing while it runs. */
  titleClass(status: TraceStatus | undefined): string;
  /** An acting line's classes (`TraceButton`, `TraceLink`): the line's own, the hand over it, and
   * the dip of a press. */
  actClass(status: TraceStatus | undefined): string;
  /** The icon slot's ink by the line's status (`TraceIcon`): the failed step's is destructive. */
  iconInk(status: TraceStatus | undefined): string;
  /** A description's type (`TraceDescription`): numbers do not jump as they count. */
  readonly description: TextStyle;
  /** A description's ink. */
  readonly descriptionClass: string;
  /** The column of a collapsible line and its content (`TraceCollapsible`). */
  readonly collapsible: ViewStyle;
  /** The pressable row of a collapsible line (`TraceCollapsibleTrigger`): its line, then a chevron. */
  readonly trigger: ViewStyle;
  /** The trigger's corner. */
  readonly triggerClass: string;
  /** The chevron's turn: along the row, a quarter turn as it opens. */
  chevron(open: boolean): ViewStyle;
  /** The panel (`TraceCollapsibleContent`): under the line, muted. */
  readonly content: ViewStyle;
  /** The type of a string child of the panel. */
  readonly contentText: TextStyle;
  /** The panel's ink. */
  readonly contentTextClass: string;
}

/**
 * A trace's look, after shadcn/ui's: lines of the theme's `body` type in the muted ink, a gap of
 * 8 points between icon, title and description; a pressable line takes the text color under the
 * pointer and the theme's focus ring with the keyboard on it; `error` is destructive, `pending`
 * at 60 % opacity.
 */
const traceLook: TraceLook = {
  get root(): ViewStyle {
    return { flexDirection: "column", alignItems: "stretch", minWidth: 0, width: "100%" };
  },
  get line(): ViewStyle {
    return {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      columnGap: 8,
      minWidth: 0,
      maxWidth: "100%",
      minHeight: controlHeight.md,
    };
  },
  get lineClass(): string {
    return `group ${motionClass("colors")}`;
  },
  pendingClass: (status) =>
    status === "pending" ? `opacity-[${feedback.passive.valueOpacity}]` : "",
  get focusVisible(): ViewStyle {
    return feedback.focusRing();
  },
  get icon(): ViewStyle {
    return {
      width: terminal ? undefined : iconSide(),
      height: terminal ? undefined : iconSide(),
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
      pointerEvents: "none",
    };
  },
  get title(): TextStyle {
    return {
      flexShrink: 1,
      minWidth: 0,
      fontSize: font.size("body"),
      lineHeight: font.lineHeight("body"),
      fontWeight: font.weight("body"),
      numberOfLines: 1,
    };
  },
  titleClass: (status) =>
    [
      status === "error" ? "text-destructive" : "text-muted-foreground group-hover:text-foreground",
      motionClass("colors"),
    ]
      .filter(Boolean)
      .join(" "),
  actClass: (status) => [lineClass(status), pressedClass()].filter(Boolean).join(" "),
  iconInk: (status) => (status === "error" ? colors.destructive : colors.mutedForeground),
  get description(): TextStyle {
    return {
      flexShrink: 0,
      fontSize: font.size("body"),
      lineHeight: font.lineHeight("body"),
      fontWeight: font.weight("body"),
    };
  },
  get descriptionClass(): string {
    return joinClass("text-muted-foreground", tabularNumerals);
  },
  get collapsible(): ViewStyle {
    return { flexDirection: "column", alignItems: "stretch", minWidth: 0, width: "100%" };
  },
  get trigger(): ViewStyle {
    return {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      columnGap: 8,
      minWidth: 0,
      maxWidth: "100%",
    };
  },
  get triggerClass(): string {
    return lookClasses({ ...rounded(shape.control) }).class;
  },
  chevron: (open) => ({
    transform: [{ rotate: open ? "90deg" : "0deg" }],
    transitionProperty: reduceMotion() ? "none" : "transform",
    ...cssMotion(motion.instant),
  }),
  get content(): ViewStyle {
    return { flexDirection: "column", alignItems: "stretch", minWidth: 0, paddingTop: 4 };
  },
  get contentText(): TextStyle {
    return {
      userSelect: "text",
      fontSize: font.size("body"),
      lineHeight: font.lineHeight("body"),
      fontWeight: font.weight("body"),
    };
  },
  get contentTextClass(): string {
    return "text-muted-foreground";
  },
};

/** What the parts of a line read from it. */
interface TraceLineState {
  readonly status: TraceStatus | undefined;
}

const TraceLineContext = context<TraceLineState>({ status: undefined });

/** What a collapsible line's parts share: the open state, the panel its content registers, and the
 * status its line reports. */
type TraceCollapsibleState = OpenState<DisclosureOpenChangeReason> & {
  panel: Slot<JSX.Element>;
  status: { (): TraceStatus | undefined; set(next: TraceStatus | undefined): void };
};

const TraceCollapsibleContext = context<TraceCollapsibleState | null>(null);

function useTraceCollapsible() {
  const ctx = TraceCollapsibleContext();
  if (!ctx) throw new Error("TraceCollapsible parts must be used within <TraceCollapsible>");
  return ctx;
}

/** A line's status for its parts, read where they draw it. */
function TraceStatusScope(props: { status?: TraceStatus; children: JSX.Element }) {
  return (
    <TraceLineContext.Provider
      value={{
        get status() {
          return props.status;
        },
      }}
    >
      {props.children}
    </TraceLineContext.Provider>
  );
}

/**
 * The region the row and the panel sit in: `nsh/base`'s Collapsible, opened and closed by the root,
 * with the panel `TraceCollapsibleContent` registers placed after the children.
 */
function TraceCollapsibleFrame(
  props: Pick<TraceCollapsibleProps, "class" | "classList" | "style" | "reveal" | "revealSpring"> &
    ViewProps,
) {
  const ctx = useTraceCollapsible();
  const [, rest] = split(props, ["class", "classList", "style", "reveal", "revealSpring"]);
  // motion: nsh/base reveals the panel's height on a spring; height is not a transform.
  return (
    <BaseCollapsible
      {...rest}
      open={ctx.open()}
      reveal={props.reveal ?? true}
      revealSpring={props.revealSpring ?? motion.revealSpring}
      class={props.class}
      classList={props.classList}
      style={[traceLook.collapsible, props.style ?? null]}
      content={ctx.panel.get() ?? <View />}
    >
      {props.children}
    </BaseCollapsible>
  );
}

/** What a line's status says to screen readers: a running step is busy, a failed one invalid. */
function lineState(status: TraceStatus | undefined) {
  return stateProps(() =>
    status === "running" ? { busy: true } : status === "error" ? { invalid: true } : {},
  );
}

/** A line's classes: the `group` its text follows, the colors' ease, and the dimming of a queued
 * step. */
function lineClass(status: TraceStatus | undefined, extra?: string | null) {
  return joinClass(joinClass(traceLook.lineClass, traceLook.pendingClass(status)), extra);
}
