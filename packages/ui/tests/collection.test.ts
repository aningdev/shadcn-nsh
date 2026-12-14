// The collection walk shared by controls whose parts register rows: the registry, the highlight
// that only shows while the collection has the focus, and the key bindings the focus turns on.

import { expect, mock, test } from "bun:test";

type Listener = () => void;

/** Signals made in this test file, so the effect mock re-runs when any one of them changes. */
const made: Array<{ listen: (listener: Listener) => () => void }> = [];

const makeSignal = <T>(initial: T) => {
  let value = initial;
  const listeners = new Set<Listener>();
  const read = (() => value) as (() => T) & {
    set: (next: T) => void;
    update: (fn: (current: T) => T) => void;
    peek: () => T;
  };
  read.set = (next: T) => {
    if (Object.is(value, next)) return;
    value = next;
    for (const listener of [...listeners]) listener();
  };
  read.update = (fn: (current: T) => T) => read.set(fn(value));
  read.peek = () => value;
  made.push({
    listen: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  });
  return read;
};

/** The key bindings a test has active, and the effect mock that keeps them so. */
let active = new Set<string>();
let activeBindings: Record<string, () => void> = {};
let effectCleanup: (() => void) | undefined;
let stopListening: (() => void) | undefined;

await mock.module("nsh", () => ({
  signal: (initial: unknown) => makeSignal(initial),
  effect: (fn: () => void | (() => void)) => {
    const run = () => {
      effectCleanup?.();
      effectCleanup = undefined;
      stopListening?.();
      activeBindings = {};
      active = new Set();
      const stops = made.map((signal) => signal.listen(run));
      stopListening = () => {
        for (const stop of stops) stop();
      };
      effectCleanup = fn() as (() => void) | undefined;
    };
    run();
  },
  keymap: {
    bind: (bindings: Record<string, () => void>) => {
      activeBindings = { ...bindings };
      active = new Set(Object.keys(bindings));
      return () => {
        active = new Set();
        activeBindings = {};
      };
    },
  },
  cleanup: () => {},
}));

const { createCollection } = await import("../lib/collection");

const row = (value: string, disabled = false) => ({ value, title: value, disabled });

test("a collection registers rows and highlights the chosen row only while focused", () => {
  const selection = ["c"];
  const collection = createCollection({
    selected: () => selection,
    onActivate: () => {},
  });
  collection.items.register(row("a"));
  collection.items.register(row("b", true));
  collection.items.register(row("c"));
  expect(collection.items.items().map((entry) => entry.value)).toEqual(["a", "b", "c"]);
  expect(collection.highlighted()).toBeNull();
  expect(collection.current()).toBe("c");
  collection.focusIn();
  expect(collection.focused()).toBe(true);
  // Disabled rows are skipped, and the chosen row is where the keys are.
  expect(collection.highlighted()).toBe("c");
  collection.highlight("a");
  expect(collection.highlighted()).toBe("a");
  collection.items.unregister("a");
  expect(collection.highlighted()).toBe("c");
  // A highlighted row disabled or removed falls back to the chosen row.
  collection.highlight("b");
  expect(collection.highlighted()).toBe("c");
  collection.focusOut();
  expect(collection.highlighted()).toBeNull();
});

test("keys are bound only while the collection is focused and enabled", () => {
  const collection = createCollection({ orientation: () => "horizontal" });
  collection.items.register(row("a"));
  collection.items.register(row("b"));
  expect(active.size).toBe(0);
  collection.focusIn();
  expect([...active].sort()).toEqual([
    "end",
    "enter",
    "home",
    "left",
    "right",
    "shift+end",
    "shift+enter",
    "shift+home",
    "shift+left",
    "shift+right",
    "shift+space",
    "space",
  ]);
  expect(activeBindings.left).toBeDefined();
  expect(activeBindings.up).toBeUndefined();
  activeBindings.right!();
  expect(collection.highlighted()).toBe("b");
  collection.focusOut();
  expect(active.size).toBe(0);
});

test("a disabled collection binds no keys and enables them again when it is not", () => {
  const disabled = makeSignal(true);
  const collection = createCollection({ disabled: () => disabled() });
  collection.items.register(row("a"));
  collection.focusIn();
  expect(active.size).toBe(0);
  disabled.set(false);
  expect(active.has("down")).toBe(true);
  disabled.set(true);
  expect(active.size).toBe(0);
});

test("the keys walk, jump, activate, extend in a multiple list and select all", () => {
  const seen: Array<[string, boolean]> = [];
  const extended: Array<[string, string | null]> = [];
  let selectAll = 0;
  const collection = createCollection({
    multiple: () => true,
    selected: () => ["b"],
    onActivate: (value, details) => seen.push([value, details.extend]),
    onExtend: (value, details) => extended.push([value, details.from]),
    onSelectAll: () => selectAll++,
  });
  collection.items.register(row("a"));
  collection.items.register(row("b"));
  collection.items.register(row("c", true));
  collection.items.register(row("d"));
  collection.focusIn();
  expect(active.has("mod+a")).toBe(true);
  collection.highlight("a");
  activeBindings.down!();
  expect(collection.highlighted()).toBe("b");
  activeBindings["shift+down"]!();
  expect(extended).toEqual([["d", "b"]]);
  activeBindings.end!();
  expect(collection.highlighted()).toBe("d");
  activeBindings.home!();
  expect(collection.highlighted()).toBe("a");
  activeBindings.space!();
  expect(seen).toEqual([["a", false]]);
  activeBindings["shift+space"]!();
  expect(seen.at(-1)).toEqual(["a", true]);
  activeBindings.enter!();
  expect(seen.at(-1)).toEqual(["a", false]);
  activeBindings["mod+a"]!();
  expect(selectAll).toBe(1);
  collection.highlight(null);
});

test("a single collection has no select-all and Shift keys do not extend", () => {
  const seen: boolean[] = [];
  const collection = createCollection({
    multiple: () => false,
    onActivate: (_value, details) => seen.push(details.extend),
    onExtend: () => {
      throw new Error("single collections do not extend");
    },
  });
  collection.items.register(row("a"));
  collection.items.register(row("b"));
  collection.focusIn();
  expect(active.has("mod+a")).toBe(false);
  activeBindings["shift+down"]!();
  expect(collection.highlighted()).toBe("b");
  activeBindings["shift+space"]!();
  expect(seen).toEqual([false]);
});
