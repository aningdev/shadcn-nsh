// An attachment: a file, an image or a link that a message or a composer carries, with what it is
// called, how it is doing, how far along it is, and what can be done to it.

import type { TextProps, TextStyle, ViewProps, ViewStyle } from "nsh";
import { context, Scroll, split, Text, token, View } from "nsh";

import { colors, feedback, font, rounded, shape, tints } from "../theme";
import { Button, type ButtonProps } from "./button";
import { Icon, type IconSource } from "./lib/icons";
import { joinClass, lookClasses } from "./lib/look";
import { loopMotionStyle } from "./lib/motion";
import { density } from "./lib/sizes";
import { cardSurface } from "./lib/surface";
import { Spinner } from "./spinner";

/** How an attachment is doing: `idle`, not sent yet; `uploading` and `processing`, on their way;
 * `done`, there; `error`, failed. */
export type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";

/** How big an attachment is: `default` (40-point media, the body's type), `sm` (32, the note's),
 * `lg` (48, the body's type, one step over). */
export type AttachmentSize = "sm" | "default" | "lg";

/** Which way an attachment runs: `horizontal`, media beside its text (a file in a row);
 * `vertical`, media above it (a picture in a strip). */
export type AttachmentOrientation = "horizontal" | "vertical";

/** An attachment's props. Every `nsh` view prop passes through; `style` goes over the look's. */
export type AttachmentProps = ViewProps & {
  /** Default `done`.
   * @default "done"
   */
  state?: AttachmentState;
  /** Default `default`.
   * @default "default"
   */
  size?: AttachmentSize;
  /** Default `horizontal`.
   * @default "horizontal"
   */
  orientation?: AttachmentOrientation;
  /** How much of it is up, from 0 to 1, while it is `uploading` or `processing` (`0.42`): the
   * media fills with the accent's tint that far up. What is up in words (`Uploading · 42%`) is the
   * description's, so a screen reader hears the figure where it also hears the state. */
  progress?: number;
};

/** A group's props: the view's, but its `ref` is the scroll view's. */
export type AttachmentGroupProps = Omit<ViewProps, "ref">;

/** The media's props: a glyph for it to draw, or a picture of the app's drawn inside it. */
export type AttachmentMediaProps = ViewProps & {
  /** The glyph it draws — a file type's mark, an `Icon`'s node or an image — sized and inked by
   * the media, 16 points across (24 on a vertical attachment), in the muted ink. While the
   * attachment is `uploading` it turns it into a spinner; a picture given as a child is the app's
   * to draw. */
  icon?: IconSource;
};

/** The text's props: a view's. */
export type AttachmentContentProps = ViewProps;

/** The title: a string in the look's type, one line, truncated. */
export type AttachmentTitleProps = Omit<TextProps, "children"> & {
  /** What the file is called. */
  children?: string;
};

/** The description: a string in the look's type, one line, truncated. */
export type AttachmentDescriptionProps = Omit<TextProps, "children"> & {
  /** What it is doing, or what it weighs. */
  children?: string;
};

/** The actions' props: a view's. */
export type AttachmentActionsProps = ViewProps;

/** An action on an attachment: this library's `Button`, ghost and small unless told otherwise. */
export type AttachmentActionProps = ButtonProps;

/** The trigger's props: the frame's own pressable, so `onPress`, `accessibilityLabel` and the
 * view's props. What pressing it does and what it is called are both required: a pressable that
 * does nothing, or that a screen reader reads with no name, is not one a message may carry. */
export type AttachmentTriggerProps = Omit<ViewProps, "children"> & {
  /** What pressing it does, in words: `Open report.pdf`. */
  accessibilityLabel: string;
  /** What pressing it does: open the file, preview it. */
  onPress: NonNullable<ViewProps["onPress"]>;
};

/**
 * A file or a picture carried by a message or a composer, after shadcn/ui's attachment: its media,
 * what it is called, how it is doing, and what can be done to it. `state` says how it is doing,
 * `size` how big it is, `orientation` whether the media sits beside the text or above it, and
 * `progress` how much of it is up while it is on its way.
 */
export function Attachment(props: AttachmentProps) {
  const state = () => props.state ?? "done";
  const size = () => props.size ?? "default";
  const orientation = () => props.orientation ?? "horizontal";
  const progress = () => props.progress ?? null;
  /** What is up, the bar the media draws and a screen reader hears. */
  const value = () => {
    const share = progress();
    return share == null || !busy(state())
      ? undefined
      : { min: 0, max: 100, now: Math.round(shareOf(share) * 100) };
  };
  const [, rest] = split(props, [
    "state",
    "size",
    "orientation",
    "progress",
    "children",
    "class",
    "classList",
    "style",
  ]);
  const look = lookClasses(attachmentLook.root(state(), size(), orientation()));
  return (
    <AttachmentContext.Provider value={{ state, size, orientation, progress }}>
      <View
        {...rest}
        accessibilityValue={props.accessibilityValue ?? value()}
        class={joinClass(
          joinClass(look.class, state() === "idle" ? "border-dashed" : "border-solid"),
          props.class,
        )}
        classList={props.classList}
        style={[look.rest, props.style ?? null]}
      >
        {props.children}
      </View>
    </AttachmentContext.Provider>
  );
}

/**
 * Attachments in a row that scrolls sideways when they do not fit, 12 points apart. A row of
 * files under a message, a strip of pictures in a composer.
 */
export function AttachmentGroup(props: AttachmentGroupProps) {
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <Scroll
      {...rest}
      scrollsToTop={false}
      horizontal
      scrollbar={false}
      class={props.class}
      classList={props.classList}
      style={[attachmentLook.group, props.style ?? null]}
      contentStyle={attachmentLook.groupContent}
    >
      {props.children}
    </Scroll>
  );
}

/** The media of an attachment: the glyph it is given, a spinner while it is uploading, or the
 * picture the app draws into it — a square that fades while the attachment is on its way. */
export function AttachmentMedia(props: AttachmentMediaProps) {
  const attachment = AttachmentContext() ?? unattached;
  const [, rest] = split(props, ["icon", "children", "class", "classList", "style"]);
  const look = () =>
    lookClasses(
      attachmentLook.media(attachment.size(), attachment.orientation(), attachment.state()),
    );
  const glyph = () => mediaGlyph(attachment.size(), attachment.orientation());
  const share = () => attachment.progress();
  return (
    <View
      {...rest}
      class={joinClass(look().class, props.class)}
      classList={props.classList}
      style={[look().rest, props.style ?? null]}
    >
      <If when={props.icon != null && attachment.state() === "uploading"}>
        <Spinner diameter={glyph()} tint={colors.mutedForeground} />
      </If>
      <If when={props.icon != null && attachment.state() !== "uploading"}>
        <Icon icon={props.icon!} size={glyph()} tint={colors.mutedForeground} />
      </If>
      {props.children}
      <If when={(share() ?? null) != null && busy(attachment.state())}>
        <View style={attachmentLook.progress(shareOf(share()!))} />
      </If>
    </View>
  );
}

/** The text of an attachment: its title and its description, in a column that takes the room
 * left. */
export function AttachmentContent(props: AttachmentContentProps) {
  const attachment = AttachmentContext() ?? unattached;
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[attachmentLook.content(attachment.orientation()), props.style ?? null]}
    >
      {props.children}
    </View>
  );
}

/** What the file is called, in one line. It pulses while the attachment is `uploading` or
 * `processing`, so what is happening reads before anything is said. */
export function AttachmentTitle(props: AttachmentTitleProps) {
  const attachment = AttachmentContext() ?? unattached;
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <Text
      {...rest}
      class={joinClass(
        joinClass(attachmentLook.titleClass(attachment.state()), "text-card-foreground"),
        props.class,
      )}
      classList={props.classList}
      style={[
        attachmentLook.title(attachment.size()),
        busy(attachment.state()) ? loopMotionStyle("pulse") : null,
        props.style ?? null,
      ]}
    >
      {props.children}
    </Text>
  );
}

/** What the attachment is doing, or what it weighs, in one line under its title. */
export function AttachmentDescription(props: AttachmentDescriptionProps) {
  const attachment = AttachmentContext() ?? unattached;
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <Text
      {...rest}
      class={joinClass(
        attachment.state() === "error" ? "text-destructive" : "text-muted-foreground",
        props.class,
      )}
      classList={props.classList}
      style={[attachmentLook.description(), props.style ?? null]}
    >
      {props.children}
    </Text>
  );
}

/** The actions on an attachment: a remove, a retry, a preview. They sit beside the text, or in the
 * corner of a vertical attachment. */
export function AttachmentActions(props: AttachmentActionsProps) {
  const attachment = AttachmentContext() ?? unattached;
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[attachmentLook.actions(attachment.orientation()), props.style ?? null]}
    >
      {props.children}
    </View>
  );
}

/** An action on an attachment: ghost and small, an icon or a label. */
export function AttachmentAction(props: AttachmentActionProps) {
  const [, rest] = split(props, ["variant", "size"]);
  return <Button {...rest} variant={props.variant ?? "ghost"} size={props.size ?? "sm"} />;
}

/**
 * A pressable over the whole attachment: press it to open the file. It is one element for screen
 * readers, named by `accessibilityLabel` and given what pressing it does by `onPress` — a trigger
 * with neither is a button that says nothing and does nothing. shadcn/ui's `asChild`, which turns
 * a link of yours into the trigger, has no equivalent here — the trigger is the frame's own
 * pressable.
 */
export function AttachmentTrigger(props: AttachmentTriggerProps) {
  const [, rest] = split(props, ["class", "classList", "style", "hoverStyle", "focusVisibleStyle"]);
  return (
    <View
      {...rest}
      accessible
      role="button"
      accessibilityLabel={props.accessibilityLabel}
      class={joinClass(lookClasses(feedback.hoverStyle(), "hover").class, props.class)}
      classList={props.classList}
      style={[attachmentLook.trigger, props.style ?? null]}
      hoverStyle={[lookClasses(feedback.hoverStyle()).rest ?? null, props.hoverStyle ?? null]}
      focusVisibleStyle={[feedback.focusRing(), props.focusVisibleStyle ?? null]}
    />
  );
}

// Private helpers & looks

/** The gaps and sizes of an attachment, by `size`. Its corners and title size are not here: a theme
 * is read where the frame is drawn (`corners`, `density`), never into a module's constant. */
const sizes = {
  // fixed: a card's least width at the default size, inside what a 320-point window leaves.
  default: { gap: 8, padX: 10, padY: 8, media: 40, glyph: 16, minWidth: 160 },
  sm: { gap: 10, padX: 8, padY: 6, media: 32, glyph: 16, minWidth: 0 },
  // The step over `default` by the `sm` → `default` difference in media and padding (no theme step
  // above the default card). The gap and the least width stay the default's: a least width is not a
  // size step, and a larger card does not sit tighter.
  // fixed: the default's least width, inside what a 320-point window leaves.
  lg: { gap: 8, padX: 12, padY: 10, media: 48, glyph: 16, minWidth: 160 },
} as const;

/** The side of a media's glyph, by size and orientation. */
const mediaGlyph = (size: AttachmentSize, orientation: AttachmentOrientation): number =>
  orientation === "vertical" ? 24 : sizes[size].glyph;

/** How much of a file is up, held between none and all of it. */
const shareOf = (progress: number): number => Math.min(1, Math.max(0, progress));

/** Whether an attachment is on its way: `uploading` or `processing`. */
const busy = (state: AttachmentState): boolean => state === "uploading" || state === "processing";

/** The frame's corners: the container's. Read where the frame is drawn — `radius` is the theme's. */
const corners = (): number => shape.container;

/** The width of a vertical attachment, and of the row that groups attachments. */
const verticalWidth = 120; // fixed: a tile, a third of a phone's row
const groupGap = 12;

/** The axes an `Attachment` hands down to its parts: how it is doing, how big it is, which way it
 * runs, and how much of it is up. Read where used, so a part follows its frame. */
interface AttachmentAxes {
  state: () => AttachmentState;
  size: () => AttachmentSize;
  orientation: () => AttachmentOrientation;
  progress: () => number | null;
}

/** What a part of an attachment is told, or `null` when it is drawn on its own. */
const AttachmentContext = context<AttachmentAxes | null>(null);

/** What a part wears when it is not under an `Attachment`. */
const unattached: AttachmentAxes = {
  state: () => "done",
  size: () => "default",
  orientation: () => "horizontal",
  progress: () => null,
};

/** An attachment's parts as the styles they wear: spread each one onto the part that matches its name. */
interface AttachmentLook {
  /** The group of attachments (`AttachmentGroup`): a row 12 points apart that scrolls sideways. */
  readonly group: ViewStyle;
  /** Its content: the same row, as a scroll view's. */
  readonly groupContent: ViewStyle;
  /** The attachment (`Attachment`): a frame in the card's fill with a hairline edge, the card's
   * corners, as wide as what it holds, 160 points wide at least at `default` and `lg`, and 120
   * when `vertical`. `idle`'s edge is dashed, `error`'s in the danger tone. */
  root(state: AttachmentState, size: AttachmentSize, orientation: AttachmentOrientation): ViewStyle;
  /** Its media (`AttachmentMedia`): the muted fill, a square of 48 / 40 / 32 points — the full width
   * of a vertical attachment, where the glyph is 24. In the danger tone when the attachment failed,
   * and faded while the attachment is on its way, whatever it holds. */
  media(
    size: AttachmentSize,
    orientation: AttachmentOrientation,
    state: AttachmentState,
  ): ViewStyle;
  /** How much of the file is up (`progress`): a bar of the accent's tint filling the media from its
   * bottom edge. */
  progress(share: number): ViewStyle;
  /** The text beside the media (`AttachmentContent`): a column that takes the room left, tight
   * leading, 4 points of side padding when the attachment is vertical. */
  content(orientation: AttachmentOrientation): ViewStyle;
  /** What the attachment is called (`AttachmentTitle`): medium in the page's ink, one line,
   * truncated. */
  title(size: AttachmentSize): TextStyle;
  /** The class the title wears while the attachment is on its way: it pulses, and stands still when
   * the user asks for less motion. */
  titleClass(state: AttachmentState): string;
  /** What it is doing (`AttachmentDescription`): 2 points under the title, the note's size in the
   * muted ink, one line, truncated — in the danger tone on a failure. */
  description(): TextStyle;
  /** What can be done to it (`AttachmentActions`): a row 4 points apart, in the corner when the
   * attachment is vertical. */
  actions(orientation: AttachmentOrientation): ViewStyle;
  /** Its trigger (`AttachmentTrigger`): a pressable over the whole frame, above the media and
   * below the actions. */
  readonly trigger: ViewStyle;
}

/**
 * An attachment's look, after shadcn/ui's: a frame as wide as it holds in the card's fill with a
 * hairline edge — dashed when `idle`, in the danger tone when failed — the card's corners; its
 * media a square of the muted fill 48 / 40 / 32 points across (the full width of a vertical
 * attachment); its text a column that takes the room left, the title medium in one line and the
 * description the note's size under it in the muted ink, 12 / 10 / 8 points in from the frame's
 * edge and 10 / 8 / 6 above and below.
 */
const attachmentLook: AttachmentLook = {
  get group(): ViewStyle {
    return { width: "100%", flexGrow: 0, flexShrink: 0 };
  },
  get groupContent(): ViewStyle {
    return { flexDirection: "row", alignItems: "flex-start", gap: groupGap };
  },
  root: (
    state: AttachmentState,
    size: AttachmentSize,
    orientation: AttachmentOrientation,
  ): ViewStyle => ({
    flexDirection: orientation === "vertical" ? "column" : "row",
    alignItems: orientation === "vertical" ? "stretch" : "center",
    gap: sizes[size].gap,
    width: orientation === "vertical" ? verticalWidth : "fit-content",
    minWidth: sizes[size].minWidth,
    maxWidth: "100%",
    minHeight: 0,
    ...cardSurface({ terminalBox: false }),
    ...rounded(corners()),
    borderStyle: state === "idle" ? "dashed" : "solid",
    ...(state === "error" ? { borderColor: colors.destructive } : null),
    ...(orientation === "horizontal"
      ? { paddingHorizontal: sizes[size].padX, paddingVertical: sizes[size].padY }
      : { padding: sizes[size].gap }),
  }),
  media: (
    size: AttachmentSize,
    orientation: AttachmentOrientation,
    state: AttachmentState,
  ): ViewStyle => ({
    width: orientation === "vertical" ? "100%" : sizes[size].media,
    height: orientation === "vertical" ? undefined : sizes[size].media,
    aspectRatio: orientation === "vertical" ? 1 : undefined,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    ...rounded(corners(), orientation === "vertical" ? sizes[size].gap : sizes[size].padY),
    backgroundColor: state === "error" ? tints.destructive : token("muted"),
    ...(busy(state) ? { opacity: feedback.passive.valueOpacity } : {}),
  }),
  progress: (share: number): ViewStyle => ({
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: `${Math.round(share * 100)}%`,
    backgroundColor: tints.primary,
  }),
  content: (orientation: AttachmentOrientation): ViewStyle => ({
    flexDirection: "column",
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    maxWidth: "100%",
    ...(orientation === "vertical" ? { paddingHorizontal: 4 } : {}),
  }),
  title: (size: AttachmentSize): TextStyle => ({
    fontSize: size === "sm" ? density.note : density.body,
    fontWeight: font.weight("label"),
    numberOfLines: 1,
  }),
  titleClass: (_state: AttachmentState): string => "",
  description: (): TextStyle => ({
    marginTop: 2,
    fontSize: density.note,
    numberOfLines: 1,
  }),
  actions: (orientation: AttachmentOrientation): ViewStyle => ({
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexShrink: 0,
    zIndex: 20,
    ...(orientation === "vertical" ? { position: "absolute", top: 12, end: 12 } : {}),
  }),
  get trigger(): ViewStyle {
    return {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: 10,
      ...rounded(shape.container),
      borderWidth: 0,
      backgroundColor: "transparent",
    };
  },
};
