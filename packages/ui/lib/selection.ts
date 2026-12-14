// Single and multiple selection over string keys: choosing, toggling, Shift ranges from an anchor,
// and select all, as a listbox, a tree or a grid selects. The model is pure beyond the `value` and
// `set` callbacks it reads and writes through, so tests drive it without a view.

import type { ChangeReport } from "./state";

/** A value a single or multiple control holds: one key, several, or none. */
export type SelectionValue = string | string[] | null;

/** Where Shift ranges start, and the selection they keep while extending. */
export type RangeAnchor = { key: string; base: readonly string[] };

/** The details a selection change passes on, plus where a Shift range starts when it has no anchor. */
export type SelectionReport<Reason extends string = string> = ChangeReport<Reason> & {
  from?: string | null;
  additive?: boolean;
};

/** What a selection reads and changes. */
export type SelectionOptions<Reason extends string = string> = {
  /** The selection as the app holds it (or as the part holds it while uncontrolled). */
  value: () => SelectionValue;
  /** Ask for a new selection and say whether the change was accepted. */
  set: (value: SelectionValue, details: ChangeReport<Reason>) => boolean;
  /** Every key in list order, for ranges and select all. */
  order: () => readonly string[];
  /** Whether more than one key can be selected. Defaults to `false`. */
  multiple?: () => boolean;
  /** Whether a key can be chosen, toggled, or added to a range. Defaults to every key. */
  selectable?: (key: string) => boolean;
};

/** The keys from `from` to `to` in list order, both included, in either direction. */
export function keysBetween(order: readonly string[], from: string, to: string): string[] {
  const start = order.indexOf(from);
  const end = order.indexOf(to);
  if (start === -1 || end === -1) return [];
  return order.slice(Math.min(start, end), Math.max(start, end) + 1);
}

/**
 * The selection a Shift range makes: the anchor's base unless the range replaces it, plus every
 * selectable key between the anchor and `to`. Extending again replaces the range, not the base.
 */
export function rangeSelection(
  order: readonly string[],
  anchor: RangeAnchor,
  to: string,
  options: { additive: boolean; selectable: (key: string) => boolean },
): string[] {
  const range = keysBetween(order, anchor.key, to).filter(options.selectable);
  const base = options.additive ? anchor.base : [];
  const kept = new Set(base);
  return [...base, ...range.filter((key) => !kept.has(key))];
}

/** The selection with `key` added, or removed when it is there. */
export function toggledKeys(selected: readonly string[], key: string): string[] {
  return selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key];
}

/** Every selectable key selected, or none once they all are, like Ctrl+A pressed twice. */
export function allToggled(selected: readonly string[], selectable: readonly string[]): string[] {
  const current = new Set(selected);
  if (selectable.length && selectable.every((key) => current.has(key))) {
    const removed = new Set(selectable);
    return selected.filter((key) => !removed.has(key));
  }
  return [...selected, ...selectable.filter((key) => !current.has(key))];
}

/** Whether two key lists hold the same keys in the same order. */
export function isSameKeys(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((key, index) => key === b[index]);
}

/** Whether two key lists hold the same keys in any order. */
function sameMembers(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const members = new Set(b);
  return a.every((key) => members.has(key));
}

/** The selection model a control holds: choose, toggle, extend and select all. */
export type SelectionModel<Reason extends string = string> = {
  /** Whether `key` is selected. */
  isSelected: (key: string) => boolean;
  /** The selected keys in their held order. */
  keys: () => string[];
  /** Select only `key`, and start the next range there. */
  choose: (key: string, details: ChangeReport<Reason>) => void;
  /** Add or remove one key, and start the next range there. In single mode, select or clear it. */
  toggle: (key: string, details: ChangeReport<Reason>) => void;
  /** Select the range from the anchor to `key`, or choose `key` in single mode. */
  extend: (key: string, details: SelectionReport<Reason>) => void;
  /** Select every selectable key in list order, or none once they all are. Multiple mode only. */
  toggleAll: (details: ChangeReport<Reason>) => void;
  /** The key ranges start from, or `null`. */
  anchor: () => string | null;
  /** Start the next range at `key` without changing the selection; `null` clears it. */
  setAnchor: (key: string | null) => void;
  /** Start ranges over. */
  resetAnchor: () => void;
};

/**
 * A single or multiple selection model over string keys. `choose` selects one key, `toggle` adds
 * or removes one, `extend` applies a Shift range from the anchor, and `toggleAll` is Ctrl/Cmd+A.
 * Every choice without Shift moves the anchor. A selection changed from outside the model starts
 * ranges over. In single mode `toggleAll` does nothing and `extend` chooses.
 */
export function createSelection<Reason extends string = string>(
  options: SelectionOptions<Reason>,
): SelectionModel<Reason> {
  const multiple = () => options.multiple?.() ?? false;
  const selectable = (key: string) => options.selectable?.(key) ?? true;
  const held = (): string[] => {
    const value = options.value();
    return Array.isArray(value) ? value : value === null ? [] : [value];
  };
  let requested: string[] | null = null;
  let previous = held();
  let anchor: RangeAnchor | null = null;

  // Controlled values may change from outside between actions: compare lazily so a value the
  // model itself asked for keeps its anchor, while a new selection from the app starts over.
  const sync = () => {
    const current = held();
    if (isSameKeys(current, previous)) return;
    const kept = sameMembers(current, previous);
    previous = current;
    if (kept) return;
    const own = requested !== null && sameMembers(requested, current);
    requested = null;
    if (!own || current.length === 0) anchor = null;
  };

  const write = (keys: string[], details: ChangeReport<Reason>): boolean => {
    const value: SelectionValue = multiple() ? keys : (keys[0] ?? null);
    requested = keys;
    const accepted = options.set(value, details);
    if (!accepted) {
      requested = null;
      return false;
    }
    return true;
  };

  const model: SelectionModel<Reason> = {
    isSelected(key) {
      sync();
      return held().includes(key);
    },
    keys() {
      sync();
      return held();
    },
    choose(key, details) {
      sync();
      if (!selectable(key)) return;
      if (!isSameKeys(held(), [key]) && !write([key], details)) return;
      anchor = { key, base: [key] };
    },
    toggle(key, details) {
      sync();
      if (!selectable(key)) return;
      if (!multiple()) {
        if (!held().includes(key)) {
          model.choose(key, details);
          return;
        }
        if (write([], details)) anchor = null;
        return;
      }
      const next = toggledKeys(held(), key);
      if (write(next, details)) anchor = { key, base: next };
    },
    extend(key, details) {
      sync();
      if (!multiple()) {
        const { from: _from, additive: _additive, ...why } = details;
        model.choose(key, why);
        return;
      }
      const order = options.order();
      if (!anchor || !order.includes(anchor.key)) {
        anchor = { key: details.from ?? key, base: held() };
      }
      const next = rangeSelection(order, anchor, key, {
        additive: details.additive ?? true,
        selectable,
      });
      if (isSameKeys(next, held())) return;
      const { from: _from, additive: _additive, ...why } = details;
      if (!write(next, why)) return;
    },
    toggleAll(details) {
      sync();
      if (!multiple()) return;
      const next = allToggled(held(), options.order().filter(selectable));
      if (isSameKeys(next, held())) return;
      write(next, details);
    },
    anchor() {
      sync();
      return anchor?.key ?? null;
    },
    setAnchor(key) {
      sync();
      anchor = key === null ? null : { key, base: [...held()] };
    },
    resetAnchor() {
      anchor = null;
    },
  };
  return model;
}
