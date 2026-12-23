// The state a message shares with the bubble inside it.

import { context, type Signal } from "nsh";

/** Which side of the conversation a message sits on: `start` (what came in), `end` (what you send). */
export type MessageAlign = "start" | "end";

/** The fill of the turn in a message, as a `Bubble` wears it (`BubbleVariant`). A `ghost` turn has
 * no frame: its header and footer sit on the page, with no edge to inset from. */
type MessageTurn =
  | "default"
  | "secondary"
  | "muted"
  | "tinted"
  | "outline"
  | "ghost"
  | "destructive";

/** What a message's parts read, and what the bubble in it reports. */
export interface MessageState {
  /** The side of the conversation this message sits on. */
  align: () => MessageAlign;
  /** The fill of the `Bubble` in this message, as the bubble reports it; `null` until it is drawn. */
  readonly turn: Signal<MessageTurn | null>;
  /** How tall the footer is: the avatar lines up with the turn above it. */
  readonly footer: Signal<number>;
}

/** What a message's parts read (private to the family: `Bubble` reports the turn's fill through it,
 * `MessageFooter` its height). */
export const MessageContext = context<MessageState | null>(null);
