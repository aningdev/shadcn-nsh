// A message: one row of a conversation — its avatar, who sent it, the turn itself, and what is
// under it.

import type { JSX, TextStyle, ViewProps, ViewStyle } from "nsh";
import { platform, signal, split, token, View } from "nsh";

import { colors, font } from "../theme";
import { Avatar, type AvatarProps } from "./avatar";
import type { BubbleVariant } from "./bubble";
import { joinClass, lookClasses } from "./lib/look";
import { MessageContext, type MessageAlign, type MessageState } from "./lib/message";
import { density } from "./lib/sizes";
import { AsText } from "./lib/utils";

export type { MessageAlign };

/** A group of messages from one sender. Every `nsh` view prop passes through. */
export type MessageGroupProps = ViewProps;

/**
 * A message's props. Every `nsh` view prop passes through; `style` goes over the look's.
 * `align="end"` mirrors the row for what you sent.
 */
export type MessageProps = ViewProps & {
  /** Default `start`.
   * @default "start"
   */
  align?: MessageAlign;
};

/**
 * A message's avatar, 32 points round (36 on a touch screen). With no `children` it is this
 * library's `Avatar`: `name` gives initials and a hue, `src` a picture. With `children` it is the
 * round muted slot, and `name` / `src` are not used.
 */
export type MessageAvatarProps = Omit<AvatarProps, "children"> & {
  /** What the slot holds: an icon, an `Avatar`. When set, `name` and `src` are not used. */
  children?: JSX.Element;
};

/** What a message holds: a header, the turn (`Bubble`), and a footer. */
export type MessageContentProps = ViewProps;

/** Who sent it: a name, a status, a time. A string is drawn in the look's type; anything else is
 * drawn as given. */
export type MessageHeaderProps = Omit<ViewProps, "children"> & {
  /** The line: a sender's name. */
  children?: string | JSX.Element;
};

/** What is under the turn: a delivery status, or actions. A string is drawn in the look's type;
 * anything else (a row of buttons) is drawn as given. */
export type MessageFooterProps = Omit<ViewProps, "children"> & {
  /** The line or the actions. */
  children?: string | JSX.Element;
};

/** What a turn can do, under it. Every `nsh` view prop passes through. */
export type MessageActionsProps = Omit<ViewProps, "children"> & {
  /** Default: the message's side. Which side the row sits on. */
  align?: MessageAlign;
  /** The actions: `IconButton`s, `Toggle`s, a menu. */
  children?: JSX.Element;
};

/**
 * One message of a conversation, after shadcn/ui's: the row that holds an avatar, who sent it,
 * the turn, and what is under it. What the turn looks like is `Bubble`'s; this owns the layout.
 * `align="end"` mirrors the row for what you sent.
 */
export function Message(props: MessageProps) {
  const align = () => props.align ?? "start";
  const [, rest] = split(props, ["align", "children", "class", "classList", "style"]);
  // What the turn in this message is filled with, as the `Bubble` itself reports it, and how much
  // room the footer takes under it: the avatar lines up with the turn, not with the footer.
  const turn = signal<BubbleVariant | null>(null);
  const footer = signal(0);
  return (
    <MessageContext.Provider value={{ align, turn, footer }}>
      <View
        {...rest}
        class={props.class}
        classList={props.classList}
        style={[messageLook.row(align()), props.style ?? null]}
      >
        {props.children}
      </View>
    </MessageContext.Provider>
  );
}

/** Messages from one sender, one under another, 8 points apart. */
export function MessageGroup(props: MessageGroupProps) {
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[messageLook.group, props.style ?? null]}
    >
      {props.children}
    </View>
  );
}

/** The sender's avatar, at the turn's bottom — level with the turn even when a footer sits under
 * it. Compose the conversation itself in `Bubble`. */
export function MessageAvatar(props: MessageAvatarProps) {
  // What the footer takes under the turn, and the gap over it: the avatar hangs level with the
  // turn, not with the bottom of the pane it sits in. A margin, not a transform, so the box the row
  // lays out is where the round mark is drawn.
  const message = MessageContext();
  const lift = (): ViewStyle => {
    const room = message?.footer() ?? 0;
    return room > 0 ? { marginBottom: room + contentGap } : {};
  };
  // Read once, where the avatar is drawn: with children the slot is a view around them and the
  // avatar's own props go unused — so a mark never also draws initials.
  const kids = props.children;
  if (kids != null) {
    const [, rest] = split(props, [
      "accessibilityLabel",
      "children",
      "fallback",
      "fallbackClass",
      "fallbackDelay",
      "fallbackStyle",
      "imageClass",
      "imageStyle",
      "name",
      "onStatusChange",
      "src",
      "class",
      "classList",
      "style",
    ]);
    const slot = () => lookClasses(messageLook.avatarSlot);
    return (
      <View
        {...rest}
        class={joinClass(slot().class, props.class)}
        classList={props.classList}
        // Avatar takes `null` to clear the label; a view takes a string or nothing.
        accessibilityLabel={props.accessibilityLabel ?? undefined}
        style={[slot().rest, lift(), props.style ?? null]}
      >
        {kids}
      </View>
    );
  }
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  const box = () => lookClasses(messageLook.avatar);
  return (
    <Avatar
      {...rest}
      class={joinClass(box().class, props.class)}
      classList={props.classList}
      style={[box().rest, lift(), props.style ?? null]}
    />
  );
}

/** The column a message holds: its header, its turn and its footer, on the message's side. */
export function MessageContent(props: MessageContentProps) {
  const align = (): MessageAlign => MessageContext()?.align() ?? "start";
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[messageLook.content(align()), props.style ?? null]}
    >
      {props.children}
    </View>
  );
}

/** Who sent the message, above the turn, at the start of the row. */
export function MessageHeader(props: MessageHeaderProps) {
  const message = MessageContext();
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  const text = () => lookClasses(messageLook.headerText);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      // Who sent it and when: metadata, out of the turn's selection.
      style={[messageLook.header(framed(message)), messageLook.chrome, props.style ?? null]}
    >
      <AsText class={text().class} style={text().rest}>
        {props.children}
      </AsText>
    </View>
  );
}

/** What is under the turn: a delivery status, actions, an error and a retry. A string child is a
 * line in the look's type; anything else — a `MessageActions` row — is drawn as given. It reports
 * its height to the `Message`, whose avatar lines up with the turn above it rather than with this,
 * and each row inside it keeps its own room from the turn's edge. */
export function MessageFooter(props: MessageFooterProps) {
  const message = MessageContext();
  const align = (): MessageAlign => message?.align() ?? "start";
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  const text = () => lookClasses(messageLook.footerText);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      // A delivery status or a row of actions: chrome, out of the turn's selection.
      style={[
        messageLook.footer(align(), framed(message)),
        messageLook.chrome,
        props.style ?? null,
      ]}
      onLayout={(event) => {
        message?.footer.set(event.bounds.size.height);
        props.onLayout?.(event);
      }}
    >
      <AsText class={text().class} style={text().rest}>
        {props.children}
      </AsText>
    </View>
  );
}

/** What a turn can do, under it, on the message's side: copy, rate, retry, a menu. Put it inside
 * `MessageFooter`, so the avatar still lines up with the turn: a row of `IconButton`s or `Toggle`s,
 * its buttons' own room putting their glyphs where the turn's text starts — so nothing has to be
 * nudged with a negative margin. */
export function MessageActions(props: MessageActionsProps) {
  const message = MessageContext();
  const align = () => props.align ?? message?.align() ?? "start";
  const [, rest] = split(props, ["align", "children", "class", "classList", "style"]);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      // Actions on a turn: chrome, out of its selection.
      style={[messageLook.actions(align()), messageLook.chrome, props.style ?? null]}
    >
      {props.children}
    </View>
  );
}

/** Whether the turn in this message has a frame: a `ghost` turn has none, so the header and footer
 * sit on the page rather than 12 points in from nothing. */
function framed(message: MessageState | null): boolean {
  return (message?.turn() ?? "default") !== "ghost";
}

// Private helpers & looks

/** The side of a message's avatar: 32 points with a pointer, 36 on a touch screen.
 *
 * density: shadcn/ui's `size-8` (32) with a pointer, NSH Gallery's 36 on touch; no
 * `metrics.height` step is 32/36. */
const avatarSide = platform.desktop ? 32 : 36;

/** The round place an avatar takes: muted, at the bottom of the row. Read where it is drawn, so
 * the fill follows the theme. */
function avatarBox(): ViewStyle {
  return {
    width: avatarSide,
    height: avatarSide,
    borderRadius: avatarSide / 2,
    backgroundColor: token("muted"),
    alignSelf: "flex-end",
    flexShrink: 0,
  };
}

/** The gap between a message's avatar and its content: 8 points. */
const gap = 8;

/** The room a message's header and footer keep from the turn's edge, and their gap. */
const noteInset = 12;
const noteGap = 6;

/** The space between a message's parts, and between the rows of its footer (a note and the actions
 * under it). */
const contentGap = 10;
const footerGap = 2;

/** The room a button keeps around its glyph: the pull a row of actions takes, so the glyphs stand
 * where the turn's text starts. */
const glyphRoom = 8;

/** A header: one line of words, at the start of the row. A `ghost` turn has no frame, so a note
 * over it sits on the page, flush with the text. */
const noteRow = (align: MessageAlign, framed: boolean): ViewStyle => ({
  flexDirection: "row",
  alignItems: "center",
  alignSelf: "stretch",
  justifyContent: align === "end" ? "flex-end" : "flex-start",
  gap: noteGap,
  paddingHorizontal: framed ? noteInset : 0,
  minWidth: 0,
});

/** The small, medium, muted type of a header or a footer. */
const noteType = (): TextStyle => ({
  fontSize: density.note,
  fontWeight: font.weight("label"),
  color: colors.mutedForeground,
});

/** A message's parts as the styles they wear: spread each one onto the part that matches its name. */
interface MessageLook {
  /** A group of messages from one sender (`MessageGroup`): a column 8 points apart. */
  readonly group: ViewStyle;
  /** The row (`Message`): its avatar and its content 8 points apart, on `align`'s side of the
   * column. */
  row(align: MessageAlign): ViewStyle;
  /** The avatar's box (`MessageAvatar` without children): a round 32-point identity (36 on a
   * touch screen), at the bottom of the row, beside the turn rather than its header. */
  readonly avatar: ViewStyle;
  /** The same box when `MessageAvatar` holds children: its content centered and clipped to the
   * circle. */
  readonly avatarSlot: ViewStyle;
  /** The content's column (`MessageContent`): what the message holds, 10 points apart, on the
   * message's side. */
  content(align: MessageAlign): ViewStyle;
  /** Who sent it (`MessageHeader`): small and medium in the muted ink, 12 points in from the turn's
   * edge (none of it over a `ghost` turn, which has no frame), always at the start of the row. */
  header(framed: boolean): ViewStyle;
  /** Its type. */
  readonly headerText: TextStyle;
  /** What is under the turn (`MessageFooter`): a column 2 points apart on the message's side, a
   * note and the actions under it, each row 12 points in from the turn's edge (none of it over a
   * `ghost` turn, which has no frame). */
  footer(align: MessageAlign, framed: boolean): ViewStyle;
  /** What a turn can do (`MessageActions`): a row on the message's side, pulled back by a button's
   * own room so its glyphs stand where the turn's text starts. */
  actions(align: MessageAlign): ViewStyle;
  /** Metadata around a turn — who sent it, when, and what became of it — stays out of the turn's
   * selection: a copy of a message is the message, not its time stamp. */
  readonly chrome: ViewStyle;
  /** Its type. */
  readonly footerText: TextStyle;
}

/**
 * A message's look, after shadcn/ui's: a full-width row, its avatar 32 points round at the bottom
 * and its content a column 10 points apart, mirrored when the message is at the end. The header is
 * small and medium in the muted ink at the start of the row; the footer the same, at the message's
 * side, and it holds actions or a status. With children the avatar is that same circle, its content
 * centered. In a terminal the row is its lines, and the avatar draws its initials in a Cell.
 */
const messageLook: MessageLook = {
  get group(): ViewStyle {
    return { flexDirection: "column", gap: 8, minWidth: 0, width: "100%" };
  },
  row: (align: MessageAlign): ViewStyle => ({
    flexDirection: align === "end" ? "row-reverse" : "row",
    alignItems: "flex-end",
    gap,
    width: "100%",
    minWidth: 0,
  }),
  get avatar(): ViewStyle {
    return avatarBox();
  },
  get avatarSlot(): ViewStyle {
    return {
      ...avatarBox(),
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    };
  },
  content: (align: MessageAlign): ViewStyle => ({
    flexDirection: "column",
    alignItems: align === "end" ? "flex-end" : "flex-start",
    gap: contentGap,
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  }),
  header: (framed: boolean): ViewStyle => noteRow("start", framed),
  get headerText(): TextStyle {
    return noteType();
  },
  footer: (align: MessageAlign, framed: boolean): ViewStyle => ({
    flexDirection: "column",
    alignItems: align === "end" ? "flex-end" : "flex-start",
    alignSelf: "stretch",
    gap: footerGap,
    paddingHorizontal: framed ? noteInset : 0,
    minWidth: 0,
  }),
  actions: (align: MessageAlign): ViewStyle => ({
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    justifyContent: align === "end" ? "flex-end" : "flex-start",
    gap: 2,
    // The buttons' glyphs, not their boxes, stand where the turn's text does.
    marginHorizontal: -glyphRoom,
    minWidth: 0,
  }),
  get footerText(): TextStyle {
    return noteType();
  },
  chrome: { userSelect: "none" },
};
