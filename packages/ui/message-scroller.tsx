// A conversation that scrolls and keeps up with it: new turns follow the newest message while the
// reader is at the end, and stay where they are when the reader has scrolled up. The viewport is
// `nsh`'s virtualized `List`, so only the turns near the screen exist, however long it grows.

import type {
  JSX,
  KeyboardDismissMode,
  ListContentStyle,
  ListProps,
  ListRef,
  ScrollEvent,
  ScrollingHostProps,
  ViewProps,
  ViewStyle,
} from "nsh";
import { cleanup, context, effect, List, signal, split, View } from "nsh";
import { t } from "nsh/i18n";

import { CAPSULE_RADIUS, follow, motion } from "../theme";
import {
  Button,
  buttonGlyph,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
} from "./button";
import { ArrowDown, ArrowUp, Icon } from "./lib/icons";
import { joinClass, lookClasses, stateProps } from "./lib/look";

/** Which way a scroller's button sends the viewport: `end`, the newest message; `start`, the
 * oldest. */
export type MessageScrollerDirection = "start" | "end";

/** Where a scroller opens: at `end`, the newest message (and it follows new ones), or at `start`,
 * the oldest (and it stays there until a button or the reader sends it). */
export type MessageScrollerPosition = "start" | "end";

/** Where a message sits in the viewport after a jump: its top at the top (`start`), its middle in
 * the middle (`center`), or its bottom at the bottom (`end`). */
export type MessageScrollerScrollAlign = "start" | "center" | "end";

/** How a scroller moves: where a message goes, and whether the move animates. */
export interface MessageScrollerScrollOptions {
  /** Default `start`. */
  align?: MessageScrollerScrollAlign;
  /** Default `true`. */
  animated?: boolean;
}

/**
 * What a scroller's ref gives: its commands, and where it stands. The object is made once per
 * `MessageScroller`, so a control outside it holds it in a signal and moves the viewport with the
 * same `scrollToMessage`, `scrollToStart` and `scrollToEnd` its own parts use. `atStart` and
 * `atEnd` read live: read them in a binding to follow the reader.
 */
export interface MessageScrollerRef {
  /** Scrolls the row with `messageId` into the viewport; `false` when no row has that id yet (a
   * target the list has not made, such as the answer still streaming in), whose jump happens once
   * one does. */
  scrollToMessage(messageId: string, options?: MessageScrollerScrollOptions): boolean;
  /** Scrolls to the oldest content. */
  scrollToStart(options?: MessageScrollerScrollOptions): void;
  /** Scrolls to the newest content (and, once there, follows what comes next). */
  scrollToEnd(options?: MessageScrollerScrollOptions): void;
  /** The viewport is at the start (live when read in a binding). */
  readonly atStart: boolean;
  /** The viewport is at the end (live when read in a binding). */
  readonly atEnd: boolean;
}

/** A message scroller's props. Every `nsh` view prop passes through; `ref` is the scroller's. */
export type MessageScrollerProps = Omit<ViewProps, "ref"> & {
  /** Where the viewport opens. Default `end`.
   * @default "end"
   */
  defaultScrollPosition?: MessageScrollerPosition;
  /** Whether the viewport follows a turn that arrives while the reader is at the end (`true`), or
   * stays where it is and lets the reader come back to it (`false`). Either way `scrollToEnd`
   * moves it.
   * @default true
   */
  autoScroll?: boolean;
  /** How much of the turn above a jump's target stays in view, in points: the reader sees where
   * the answer sits in the conversation. Default `0`, the target's top at the viewport's top.
   * @default 0
   */
  scrollPreviousItemPeek?: number;
  /** The fade at the viewport's scrolling edges when there are more turns beyond them: one length
   * for both ends, or one per end. Default `0`, no fade. A `MessageScrollerViewport` can set its
   * own instead.
   * @default 0
   */
  fadingEdgeLength?: ScrollingHostProps["fadingEdgeLength"];
  /** Called with the scroller's commands and edges once it is made: what a control outside the
   * scroller — a list of turns, a menu, a search result — moves it with. */
  ref?: (scroller: MessageScrollerRef) => void;
};

/**
 * The viewport's props: a list's, less the direction and the state the scroller keeps itself.
 * `each` and `children` are the turns and the row that renders one; `keyExtractor` names each
 * turn, so a row keeps its cell as others come and go and a jump finds it.
 */
export type MessageScrollerViewportProps<T> = Omit<
  ListProps<T>,
  | "each"
  | "children"
  | "ref"
  | "inverted"
  | "horizontal"
  | "numColumns"
  | "viewport"
  | "stickyHeaderIndices"
  | "initialScrollIndex"
  | "initialScrollAtEnd"
  | "maintainVisibleContentPosition"
  | "onScroll"
  | "accessibilityLiveRegion"
> & {
  /** The turns, in reading order (the oldest first). */
  each: readonly T[];
  /** Renders one row. Called once per recycled cell; `item` and `index` change when the cell is
   * reused for another turn. */
  children: (item: () => T, index: () => number) => JSX.Element;
  /** Called on every scroll, after the scroller has read it. */
  onScroll?: (e: ScrollEvent) => void;
  /** Whether a drag on the turns puts the software keyboard away: `interactive` (the default here,
   * where the composer's field is a thumb's reach below the list: the keyboard goes with the drag
   * and comes back as the drag is undone), `on-drag`, or `none`. `nsh`'s own default is `none`.
   * @default "interactive"
   */
  keyboardDismissMode?: KeyboardDismissMode;
  /** Whether a turn that arrives is read out: `polite` (the default: the reader hears it when they
   * stop typing), `assertive`, or `none`. A turn that arrives while the reader is reading is read
   * to them where they are, not as a scroll.
   * @default "polite"
   */
  accessibilityLiveRegion?: "none" | "polite" | "assertive";
  /** The fade at the scrolling edges when there are more turns beyond them: one length for both
   * ends, or one per end. Default `0`, no fade; the `MessageScroller`'s value stands when unset.
   * @default 0
   */
  fadingEdgeLength?: ScrollingHostProps["fadingEdgeLength"];
  /** Called once with the list that holds the turns: its own commands, beside the scroller's. */
  ref?: (view: ListRef) => void;
};

/** A turn's props: a view's, with the id a jump names it by. */
export type MessageScrollerItemProps = ViewProps & {
  /** The id `scrollToMessage` names this turn with. A function when the row is recycled, reading
   * the turn (`() => item().id`); without it, the row's `keyExtractor` key is its id. */
  messageId?: string | (() => string);
};

/** The button's props: a button's, with the direction it points and what it says. */
export type MessageScrollerButtonProps = Omit<ButtonProps, "children" | "variant" | "size"> & {
  /** @default "secondary" */
  variant?: ButtonVariant;
  /** @default "sm" */
  size?: ButtonSize;
  /** Default `end`: above the newest message, pointing down. `start` goes to the oldest.
   * @default "end"
   */
  direction?: MessageScrollerDirection;
  /** Default: an arrow, and the button's name for screen readers ("Scroll to end").
   * @default undefined
   */
  children?: ButtonProps["children"];
  /**
   * A mark at the button's top-end corner, over the arrow (an arrival dot while a reply is still
   * coming in). The arrow stays; the mark takes no presses.
   */
  indicator?: JSX.Element;
};

/**
 * A conversation that scrolls, after shadcn/ui's message scroller: a frame whose viewport holds the
 * turns, and that keeps itself at the newest one while the reader is there — and where the reader
 * left it when they are not. `defaultScrollPosition` says where it opens, `autoScroll` whether it
 * follows new turns; `MessageScrollerButton` and the ref take the reader back to either end.
 */
export function MessageScroller(props: MessageScrollerProps) {
  const scroller = createScroller(props);
  const [, rest] = split(props, [
    "defaultScrollPosition",
    "autoScroll",
    "scrollPreviousItemPeek",
    "fadingEdgeLength",
    "ref",
    "children",
    "class",
    "classList",
    "style",
  ]);
  return (
    <MessageScrollerContext.Provider value={scroller}>
      <View
        {...rest}
        class={props.class}
        classList={props.classList}
        style={[messageScrollerLook.root, props.style ?? null]}
      >
        {props.children}
      </View>
    </MessageScrollerContext.Provider>
  );
}

/**
 * The room the turns scroll in: a virtualized list that opens where the scroller says and follows
 * its end while the reader is there — what lets a new message arrive without stealing a reader's
 * place once they have scrolled up. Only the rows near the screen exist, so a conversation of a
 * thousand turns costs what one of twenty does. A turn that arrives is read out (`polite`).
 */
export function MessageScrollerViewport<T>(props: MessageScrollerViewportProps<T>) {
  const scroller = MessageScrollerContext();
  const node = signal<ListRef | undefined>(undefined);
  cleanup(() => {
    const view = node();
    if (view) scroller?.detachViewport(view);
  });
  const keyOf = (item: T, index: number) => props.keyExtractor?.(item, index) ?? defaultKey(item);
  // Read once: the list calls it per cell, and each call reads the row again.
  const row = props.children;
  scroller?.setIndexer((messageId) => {
    const items = props.each;
    for (let i = 0; i < items.length; i++) {
      if (keyOf(items[i]!, i) === messageId) return i;
    }
    return -1;
  });
  const [, rest] = split(props, [
    "onScroll",
    "onViewableItemsChange",
    "children",
    "class",
    "classList",
    "style",
    "contentStyle",
    "ref",
    "accessibilityLiveRegion",
    "fadingEdgeLength",
  ]);
  return (
    <List
      {...rest}
      each={props.each}
      keyExtractor={props.keyExtractor}
      ref={(view) => {
        node.set(view);
        scroller?.attachViewport(view);
        scroller?.expose();
        if (typeof props.ref === "function") props.ref(view);
      }}
      role="group"
      accessibilityLiveRegion={props.accessibilityLiveRegion ?? "polite"}
      fadingEdgeLength={props.fadingEdgeLength ?? scroller?.fadingEdgeLength() ?? 0}
      class={props.class}
      classList={props.classList}
      initialScrollAtEnd={scroller ? scroller.position() !== "start" : true}
      maintainVisibleContentPosition={
        scroller?.autoScroll() ? { autoscrollToBottomThreshold: edge } : undefined
      }
      // A drag on the turns puts the composer's keyboard away, the way a chat's list does: the
      // reader scrolling back through the conversation is reading, not writing.
      keyboardDismissMode={props.keyboardDismissMode ?? "interactive"}
      onScroll={(e: ScrollEvent) => {
        scroller?.settle(e);
        props.onScroll?.(e);
      }}
      onViewableItemsChange={(info) => {
        scroller?.seeViewable(info.viewableItems.length, props.each.length);
        props.onViewableItemsChange?.(info);
      }}
      style={[messageScrollerLook.viewport, props.style ?? null]}
      contentStyle={{ ...messageScrollerLook.content, ...props.contentStyle }}
    >
      {(item, index) => (
        <MessageScrollerRowContext.Provider value={index}>
          {row(item, index)}
        </MessageScrollerRowContext.Provider>
      )}
    </List>
  );
}

/**
 * One turn of the conversation: the box a row's content sits in, sized by what is in it, and the
 * id `scrollToMessage` names it by (`messageId`). The id is what a jump targets: it is this part,
 * not the list's key, that a saved turn is addressed by.
 */
export function MessageScrollerItem(props: MessageScrollerItemProps) {
  const scroller = MessageScrollerContext();
  const index = MessageScrollerRowContext();
  // Registered rather than read once: a cell is reused for another turn, and the id and the row
  // follow it (`() => item().id` in the app's row).
  effect(() => {
    const id = named(props.messageId);
    if (!scroller || id === null) return;
    return scroller.registerItem(id, index?.() ?? -1);
  });
  const [, rest] = split(props, ["messageId", "children", "class", "classList", "style"]);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[messageScrollerLook.item, props.style ?? null]}
    >
      {props.children}
    </View>
  );
}

/**
 * A button that takes the reader back to an end of the conversation, floating 16 points above the
 * newest turn (or below the oldest). It shows only while there is somewhere to go that way — out of
 * the keyboard's reach until the reader is away from that end — and says "Scroll to end" or "Scroll
 * to start" to screen readers.
 */
export function MessageScrollerButton(props: MessageScrollerButtonProps) {
  const scroller = MessageScrollerContext();
  const direction = (): MessageScrollerDirection => props.direction ?? "end";
  const away = () =>
    direction() === "end" ? !(scroller?.atEnd ?? true) : !(scroller?.atStart ?? true);
  const slide = follow(() => (away() ? 1 : 0), motion.base);
  const [, rest] = split(props, [
    "direction",
    "children",
    "class",
    "classList",
    "style",
    "onPress",
    "indicator",
    "variant",
    "size",
    "accessibilityLabel",
  ]);
  const variant = () => props.variant ?? "secondary";
  const size = () => props.size ?? "sm";
  const label = () =>
    props.accessibilityLabel ??
    (direction() === "end" ? t("ui.messageScroller.toEnd") : t("ui.messageScroller.toStart"));
  return (
    <View
      {...stateProps({}, { decorative: () => !away() })}
      style={messageScrollerLook.slot(direction())}
    >
      <View style={{ pointerEvents: "box-none", opacity: slide }}>
        <Button
          {...rest}
          variant={variant()}
          size={size()}
          accessibilityLabel={label()}
          // Hidden while there is nowhere to go: no point of the screen, and no Tab stop either.
          focusable={away()}
          class={joinClass(lookClasses(messageScrollerLook.button).class, props.class)}
          classList={props.classList}
          onPress={() => {
            if (direction() === "end") scroller?.scrollToEnd({ animated: true });
            else scroller?.scrollToStart({ animated: true });
            void props.onPress?.();
          }}
          style={[{ pointerEvents: away() ? "auto" : "none" }, props.style ?? null]}
        >
          {props.children ?? (
            <Icon
              icon={direction() === "end" ? ArrowDown : ArrowUp}
              {...buttonGlyph(variant, { size })}
            />
          )}
        </Button>
        <View style={{ position: "absolute", top: 0, end: 0, pointerEvents: "none" }}>
          {props.indicator}
        </View>
      </View>
    </View>
  );
}

// Private helpers & looks

/** How close to an edge still counts as being there: 16 points. */
const edge = 16;

/** How far apart the messages of a conversation sit: 32 points, shadcn/ui's `gap-8`. */
const itemGap = 32;

/** How far a scroller's button sits from the edge it points past: 16 points. */
const buttonInset = 16;

/** A row's key the way the list names it: its `key` or its `id`. A row with neither has no id to
 * jump to, rather than an index that means a different turn after a reorder. */
function defaultKey(item: unknown): string | null {
  if (typeof item === "object" && item !== null) {
    const key = "key" in item ? item.key : "id" in item ? item.id : undefined;
    if (typeof key === "string" || typeof key === "number") return String(key);
  }
  return null;
}

/** An id an item names itself with: the string, or what the function reads from the turn. */
function named(messageId: string | (() => string) | undefined): string | null {
  if (messageId === undefined) return null;
  const id = typeof messageId === "function" ? messageId() : messageId;
  return id === "" ? null : id;
}

/** What a scroller keeps: where the viewport is, the list it sends to the ends, the rows it can
 * jump to, and the jump asked for before its row existed. */
interface Scroller extends MessageScrollerRef {
  /** Where the viewport opens. */
  position(): MessageScrollerPosition;
  /** Whether the viewport follows a turn that arrives while the reader is at the end. */
  autoScroll(): boolean;
  /** The fade at the viewport's edges, from the root's `fadingEdgeLength`. */
  fadingEdgeLength(): ScrollingHostProps["fadingEdgeLength"];
  /** Reads a scroll event: where the viewport is now. */
  settle(e: ScrollEvent): void;
  /** Reads which rows the list has on screen: one where every row is visible holds no scroll, so it
   * lies at both edges, and its buttons stay away. A list at rest reports no scroll at all, so this
   * is the only word on a conversation that fits before the reader moves it. */
  seeViewable(visible: number, total: number): void;
  /** Keeps the list's ref, for the commands that move it. */
  attachViewport(view: ListRef): void;
  /** Hands the scroller to the app's `ref`, once the list that moves it is there; nothing to hand
   * out before that, so a scroller with no viewport says nothing. */
  expose(): void;
  /** Forgets the list's ref if it is still the one given. */
  detachViewport(view: ListRef): void;
  /** Tells the scroller where a row is, by the key `scrollToMessage` names (`-1` when it is not
   * in the list). The viewport sets it from its items, so the rows that are mounted do not
   * matter. */
  setIndexer(indexOf: (messageId: string) => number): void;
  /** Takes the id a `MessageScrollerItem` names, at the row it is drawn in: a jump finds the id a
   * turn says it has, not only one its key spells. `-1` before the row is placed. Returns the
   * undo, for a cell reused for another turn. */
  registerItem(messageId: string, index: number): () => void;
}

/** What the parts of a message scroller wear between them. */
const MessageScrollerContext = context<Scroller | null>(null);

/** Where a row is: `MessageScrollerItem` names its turn by the row's index, which the list moves
 * as a cell is reused. */
const MessageScrollerRowContext = context<(() => number) | null>(null);

/** A scroller's state: one per `MessageScroller`, which is the only root a scroller has. */
function createScroller(props: MessageScrollerProps): Scroller {
  const position = props.defaultScrollPosition ?? "end";
  // Before the list has said anything, nothing is known to scroll: both edges, and no button.
  const fits = signal(true);
  const atEndEdge = signal(position !== "start");
  const atStartEdge = signal(position !== "end");
  const viewport = signal<ListRef | undefined>(undefined);
  // The ids the mounted turns named (`MessageScrollerItem`), over the list's own keys.
  const names = new Map<string, { index: number }>();
  let indexOf: (messageId: string) => number = () => -1;
  // A jump asked for before its row existed: the list has not made the answer yet.
  let waiting: { messageId: string; options?: MessageScrollerScrollOptions } | null = null;
  const rowOf = (messageId: string): number => {
    const row = names.get(messageId);
    if (row && row.index >= 0) return row.index;
    return indexOf(messageId);
  };
  const jump = (messageId: string, options: MessageScrollerScrollOptions | undefined): boolean => {
    const index = rowOf(messageId);
    if (index < 0) return false;
    const align = options?.align ?? "start";
    const viewPosition = align === "start" ? 0 : align === "center" ? 0.5 : 1;
    viewport()?.scrollToIndex({
      index,
      viewPosition,
      // The turn above the target keeps the points the scroller was asked to leave it.
      viewOffset: align === "start" ? (props.scrollPreviousItemPeek ?? 0) : 0,
      animated: options?.animated ?? true,
    });
    return true;
  };
  const flush = () => {
    if (waiting && jump(waiting.messageId, waiting.options)) waiting = null;
  };
  const self: Scroller = {
    fadingEdgeLength() {
      return props.fadingEdgeLength;
    },
    expose() {
      props.ref?.(self);
    },
    scrollToMessage(messageId: string, options?: MessageScrollerScrollOptions): boolean {
      if (jump(messageId, options)) return true;
      waiting = { messageId, options };
      return false;
    },
    scrollToStart: ({ animated = true }: MessageScrollerScrollOptions = {}) => {
      waiting = null;
      viewport()?.scrollToOffset({ offset: 0, animated });
    },
    scrollToEnd: ({ animated = true }: MessageScrollerScrollOptions = {}) => {
      waiting = null;
      viewport()?.scrollToEnd({ animated });
    },
    get atEnd() {
      return fits() || atEndEdge();
    },
    get atStart() {
      return fits() || atStartEdge();
    },
    position: () => position,
    autoScroll: () => props.autoScroll ?? true,
    settle: (e: ScrollEvent) => {
      const bottom = e.contentSize.height - e.offset.y - e.size.height;
      atEndEdge.set(bottom <= edge);
      atStartEdge.set(e.offset.y <= edge);
    },
    seeViewable: (visible: number, total: number) => {
      fits.set(visible >= total);
      flush();
    },
    attachViewport: (view: ListRef) => {
      viewport.set(view);
      flush();
    },
    detachViewport: (view: ListRef) => {
      if (viewport() === view) viewport.set(undefined);
    },
    setIndexer: (next: (messageId: string) => number) => {
      indexOf = next;
      flush();
    },
    registerItem: (messageId: string, index: number) => {
      const name = { index };
      names.set(messageId, name);
      flush();
      return () => {
        if (names.get(messageId) === name) names.delete(messageId);
      };
    },
  };
  return self;
}

/** A message scroller's parts as the styles they wear: spread each one onto the part that matches
 * its name. */
interface MessageScrollerLook {
  /** The frame (`MessageScroller`): a column that fills its parent and clips what is in it. */
  readonly root: ViewStyle;
  /** The viewport (`MessageScrollerViewport`): the room left by the frame, the list's own. */
  readonly viewport: ViewStyle;
  /** The content (`MessageScrollerViewport`): rows 32 points apart. */
  readonly content: ListContentStyle;
  /** A turn (`MessageScrollerItem`): never narrower nor shorter than what is in it. */
  readonly item: ViewStyle;
  /** The room a button floats in (`MessageScrollerButton`): the width of the viewport, 16 points
   * from the edge it points past, its child in the middle. It takes no presses of its own. */
  slot(direction: MessageScrollerDirection): ViewStyle;
  /** The button itself: raised, hidden until there is somewhere to go. */
  readonly button: ViewStyle;
}

/**
 * A conversation's look, after shadcn/ui's message scroller: a frame that fills its parent and
 * clips, a viewport that takes the room left, rows 32 points apart, and a raised button floating
 * 16 points above the newest message (or below the oldest), in the middle of the viewport.
 */
const messageScrollerLook: MessageScrollerLook = {
  get root(): ViewStyle {
    return {
      flexDirection: "column",
      flexGrow: 1,
      flexShrink: 1,
      minHeight: 0,
      width: "100%",
      position: "relative",
      overflow: "hidden",
    };
  },
  get viewport(): ViewStyle {
    return { flexGrow: 1, flexShrink: 1, minHeight: 0, width: "100%" };
  },
  get content(): ListContentStyle {
    return { gap: itemGap };
  },
  get item(): ViewStyle {
    return { minWidth: 0, flexShrink: 0 };
  },
  slot: (direction: MessageScrollerDirection): ViewStyle => ({
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    pointerEvents: "box-none",
    zIndex: 10,
    ...(direction === "end" ? { bottom: buttonInset } : { top: buttonInset }),
  }),
  get button(): ViewStyle {
    return { borderRadius: CAPSULE_RADIUS };
  },
};
