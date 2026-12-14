// The seam a message and the bubble inside it share: the fill the turn has, so a header or footer
// sits with the turn's own edge (and nothing over a frameless one), and the room the footer takes,
// so the avatar hangs level with the turn rather than with the footer. It lives here, beside the
// other shared parts, because both families read it and neither owns the other.

import { context, type Signal } from "nsh";

/** Which side of the conversation a message sits on: `start` (what came in), `end` (what you send). */
export type MessageAlign = "start" | "end";

/** The fill of the turn in a message, as a `Bubble` wears it (`BubbleVariant`). A `ghost` turn has
 * no frame: its header and footer sit on the page, with no edge to inset from. */
export type MessageTurn =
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
