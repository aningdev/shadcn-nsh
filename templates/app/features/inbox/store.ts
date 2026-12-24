// The inbox's state: one signal the screens read, and the few things they do to it. A feature
// keeps its state here, beside its data and its own components, so a route stays a thin page.
import { computed, signal } from "nsh";

import { type Message, SAMPLE_MESSAGES } from "./data";

/** Every message, archived ones included. */
export const messages = signal<readonly Message[]>(SAMPLE_MESSAGES);

/** The messages in the inbox: those not archived, newest first. */
export const inbox = computed(() => messages().filter((m) => !m.archived));

/** The starred messages still in the inbox. */
export const starred = computed(() => inbox().filter((m) => m.starred));

/** How many messages in the inbox are unread. */
export const unreadCount = computed(() => inbox().filter((m) => m.unread).length);

/** The message of `id`, or `undefined` once it is gone. */
export function messageOf(id: number): Message | undefined {
  return messages().find((m) => m.id === id);
}

/** Changes the message of `id`. */
function update(id: number, change: Partial<Message>) {
  messages.set(messages().map((m) => (m.id === id ? { ...m, ...change } : m)));
}

/** The message was opened: it is read. */
export function markRead(id: number) {
  if (messageOf(id)?.unread) update(id, { unread: false });
}

/** Stars the message, or takes its star away. */
export function toggleStar(id: number) {
  update(id, { starred: !messageOf(id)?.starred });
}

/** Moves the message out of the inbox. */
export function archive(id: number) {
  update(id, { archived: true });
}

/** Deletes the message for good. */
export function remove(id: number) {
  messages.set(messages().filter((m) => m.id !== id));
}

/** Brings every archived message back. */
export function restoreAll() {
  messages.set(messages().map((m) => ({ ...m, archived: false })));
}
