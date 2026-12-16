// A collection's shared walk: the items its parts register, the one row the keys are on, and the
// key bindings (arrows, Home/End, Space/Enter, Shift ranges, Ctrl/Cmd+A) that walk them while the
// collection holds the focus. The rows themselves come from the parts' `ItemRegistry`; a row added,
// disabled or removed later needs no bookkeeping because the current row is resolved each time.

import { effect, keymap, signal } from "nsh";

import { createItemRegistry, type ItemRegistry, type RegisteredItem } from "./state";

/** The way a collection runs, and the arrows that walk it. */
type CollectionOrientation = "vertical" | "horizontal";

/** What the collection's callbacks are told when a key acts on a row. */
export type CollectionKeyDetails = {
  /** The row the highlight was on before the key moved it, if any. */
  from: string | null;
  /** Whether Shift asked to extend the selection, and the collection takes several. */
  extend: boolean;
};

/** What a collection reads and reports back. */
type CollectionOptions = {
  /** The collection is disabled: its keys are off. */
  disabled?: () => boolean;
  /** The rows run in a column (default) or a row. */
  orientation?: () => CollectionOrientation;
  /** Whether several rows may be selected, so Shift extends and Ctrl/Cmd+A selects all. */
  multiple?: () => boolean;
  /** The collection is inside a text field: keep its keys for walking rows and activating, leaving Space, Home, End and text selection to the editor. */
  textField?: () => boolean;
  /** The selected keys, used to start the highlight on a chosen row when none is highlighted. */
  selected?: () => readonly string[];
  /** Whether a key that moves the highlight also chooses the row it lands on (an automatic
   * single-select list); default `"manual"`, where moving only moves the highlight. */
  activation?: () => "automatic" | "manual";
  /** Whether the arrows wrap past the ends. Default `true`; Shift ranges never wrap. */
  loop?: () => boolean;
  /** The visual order of the rows' values while the list is reordered; `undefined` leaves the
   * registration order alone. */
  order?: () => readonly string[] | undefined;
  /** Space or Enter on the current row. `extend` is true for Shift in a multiple collection. */
  onActivate?: (value: string, details: CollectionKeyDetails) => void;
  /** An automatic single-select row was landed on by the keys or typeahead. */
  onNavigate?: (value: string) => void;
  /** A Shift arrow or Home/End moved to `value` to extend a range from `from`. */
  onExtend?: (value: string, details: CollectionKeyDetails) => void;
  /** Ctrl or Command with A. Only bound in a multiple collection. */
  onSelectAll?: () => void;
};

/** A collection's rows, highlight and key walk. */
type Collection<T extends RegisteredItem = RegisteredItem> = {
  /** The registered rows, in the order the app writes them. */
  items: ItemRegistry<T>;
  /** The registered rows in the list's visual order (the order it was given, then registration). */
  ordered: () => T[];
  /** The row the keys are on while the collection holds the focus, else `null`. */
  highlighted: () => string | null;
  /** The row the keys would act on: the highlighted one, else a chosen one, else the first. */
  current: () => string | null;
  /** Whether the collection holds the focus. */
  focused: () => boolean;
  /** The collection's focus entered or left. */
  focusIn: () => void;
  focusOut: () => void;
  /** Move the highlight directly. */
  highlight: (value: string | null) => void;
  /** Move the highlight by `step` rows from the current one. */
  move: (step: number, extend?: boolean) => void;
  /** Move the highlight to the first or last row. */
  jump: (edge: "first" | "last", extend?: boolean) => void;
  /** Append a typed character to the typeahead buffer and move to the matching row. */
  typeahead: (key: string) => boolean;
  /** Clear the typeahead buffer. */
  resetTypeahead: () => void;
};

/**
 * Creates a collection's row registry, highlight and key walk. The keys are bound only while
 * `focusIn` has been called and the collection is enabled, through `keymap.bind(..., {
 * forFocus: true })`: a `forFocus` binding is not scoped to the view that made it, so binding it
 * while focus is outside would let a neighbour list take the arrows.
 */
export function createCollection<T extends RegisteredItem = RegisteredItem>(
  options: CollectionOptions = {},
): Collection<T> {
  const items = createItemRegistry<T>();
  const highlightValue = signal<string | null>(null);
  const within = signal(false);
  const disabled = options.disabled ?? (() => false);
  const orientation = options.orientation ?? (() => "vertical");
  const multiple = options.multiple ?? (() => false);
  const selected = options.selected ?? (() => []);
  const activation = options.activation ?? (() => "manual");
  const loop = options.loop ?? (() => true);
  const TYPEAHEAD_TIMEOUT = 500;
  const PAGE = 10;
  let typed = "";
  let lastKey = "";
  let stepping = false;
  let typedTimer: ReturnType<typeof setTimeout> | undefined;

  const resetTypeahead = () => {
    typed = "";
    lastKey = "";
    stepping = false;
    if (typedTimer !== undefined) {
      clearTimeout(typedTimer);
      typedTimer = undefined;
    }
  };

  /** The registered rows in the list's visual order, then the order app wrote them. */
  const ordered = (): T[] => {
    const list = items.items();
    const order = options.order?.();
    if (!order || order.length === 0) return list;
    const rank = new Map<string, number>();
    order.forEach((key, index) => rank.set(key, index));
    return [...list].sort((a, b) => {
      const ai = rank.get(a.value);
      const bi = rank.get(b.value);
      if (ai === undefined) return bi === undefined ? 0 : 1;
      if (bi === undefined) return -1;
      return ai - bi;
    });
  };
  /** The enabled rows the keys walk, in the visual order. */
  const rows = () => ordered().filter((entry) => !entry.disabled);
  /** Where the keys are: the highlighted row while it is enabled, else chosen, else the first. */
  const current = (): string | null => {
    const list = rows();
    const at = highlightValue();
    if (at !== null && list.some((entry) => entry.value === at)) return at;
    const chosen = selected();
    return list.find((entry) => chosen.includes(entry.value))?.value ?? list[0]?.value ?? null;
  };

  const move = (step: number, extend: boolean) => {
    const list = rows();
    if (list.length === 0) return;
    const from = current();
    const at = list.findIndex((entry) => entry.value === from);
    const wraps = !extend && Math.abs(step) === 1 && loop();
    const index = wraps
      ? (((at + step) % list.length) + list.length) % list.length
      : Math.min(Math.max(at + step, 0), list.length - 1);
    const next = list[index]?.value;
    if (next === undefined) return;
    highlightValue.set(next);
    if (extend) options.onExtend?.(next, { from, extend: true });
    else if (!multiple() && activation() === "automatic") {
      options.onNavigate?.(next);
    }
  };
  const jump = (edge: "first" | "last", extend: boolean) => {
    const list = rows();
    if (list.length === 0) return;
    const from = current();
    const next = list[edge === "first" ? 0 : list.length - 1]!.value;
    highlightValue.set(next);
    if (extend) options.onExtend?.(next, { from, extend: true });
    else if (!multiple() && activation() === "automatic") {
      options.onNavigate?.(next);
    }
  };
  const scan = (list: RegisteredItem[], prefix: string, start: number) => {
    for (let offset = 0; offset < list.length; offset++) {
      const index = (((start + offset) % list.length) + list.length) % list.length;
      const label = (list[index]!.title || list[index]!.value).toLowerCase();
      if (label.startsWith(prefix)) return index;
    }
    return -1;
  };
  const typeahead = (key: string) => {
    if (disabled() || !within()) return false;
    if (key.length !== 1) return false;
    const char = key.toLowerCase();
    if (typed === "" && char === " ") return false;
    if (typedTimer !== undefined) clearTimeout(typedTimer);
    typedTimer = setTimeout(() => {
      resetTypeahead();
    }, TYPEAHEAD_TIMEOUT);
    const step = char === lastKey && (stepping || typed.length === 1);
    lastKey = char;
    typed += char;
    stepping = step;
    const list = rows();
    if (list.length === 0) return true;
    const at = list.findIndex((entry) => entry.value === current());
    let index = step
      ? scan(list, typed, at + 1)
      : scan(list, typed, typed.length === 1 ? at + 1 : Math.max(at, 0));
    if (step && index === -1) index = scan(list, char, at + 1);
    if (index >= 0) {
      const value = list[index]!.value;
      highlightValue.set(value);
      if (!multiple() && activation() === "automatic") options.onNavigate?.(value);
    }
    return true;
  };
  const activate = (shift: boolean) => {
    const value = current();
    if (value === null) return;
    const extend = shift && multiple();
    options.onActivate?.(value, { from: value, extend });
  };

  // Bound while the focus is inside and the collection is enabled; unbound the moment either
  // changes, so a neighbouring list never hears this one's keys.
  effect(() => {
    if (disabled() || !within()) return;
    const many = multiple();
    const textField = options.textField?.() ?? false;
    const bindings: Record<string, () => void> = {
      enter: () => {
        resetTypeahead();
        activate(false);
      },
      "shift+enter": () => {
        resetTypeahead();
        activate(true);
      },
    };
    if (!textField) {
      Object.assign(bindings, {
        home: () => jump("first", false),
        end: () => jump("last", false),
        "shift+home": () => jump("first", many),
        "shift+end": () => jump("last", many),
        space: () => {
          if (typeahead(" ")) return;
          activate(false);
        },
        "shift+space": () => activate(true),
      });
    }
    const vertical = orientation() === "vertical";
    const forward = vertical ? "down" : "right";
    const backward = vertical ? "up" : "left";
    bindings[backward] = () => move(-1, false);
    bindings[forward] = () => move(1, false);
    bindings[`shift+${backward}`] = () => move(-1, many);
    bindings[`shift+${forward}`] = () => move(1, many);
    if (!textField) {
      bindings.pageup = () => move(-PAGE, false);
      bindings.pagedown = () => move(PAGE, false);
      bindings["shift+pageup"] = () => move(-PAGE, many);
      bindings["shift+pagedown"] = () => move(PAGE, many);
    }
    if (many && !textField) bindings["mod+a"] = () => options.onSelectAll?.();
    return keymap.bind(bindings, { forFocus: true });
  });

  const collection: Collection<T> = {
    items,
    ordered,
    highlighted: () => (within() ? current() : null),
    current,
    focused: () => within(),
    focusIn: () => within.set(true),
    focusOut: () => {
      resetTypeahead();
      within.set(false);
    },
    highlight: (value) => highlightValue.set(value),
    move: (step, extend = false) => move(step, extend),
    jump: (edge, extend = false) => jump(edge, extend),
    typeahead,
    resetTypeahead,
  };
  return collection;
}
