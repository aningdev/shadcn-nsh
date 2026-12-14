// One row open at a time among the swipe rows of a list: the shared open-row slot and the context
// that hands it to the rows.

import type { JSX } from "nsh";
import { context, signal } from "nsh";

/** What rows of one list share: which row is open. */
export interface SwipeGroupValue {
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
export function useSwipeGroup(): SwipeGroupValue | null {
  return SwipeGroupContext();
}

/** Provide a swipe group to the rows under a list. */
export function SwipeGroupProvider(props: { group: SwipeGroupValue; children?: JSX.Element }) {
  return (
    <SwipeGroupContext.Provider value={props.group}>{props.children}</SwipeGroupContext.Provider>
  );
}
