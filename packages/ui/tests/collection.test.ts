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
    for (const listener of Array.from(listeners)) listener();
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
  inputModality: () => null,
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
  expect([...active].toSorted()).toEqual([
    "end",
    "enter",
    "home",
    "left",
    "pagedown",
    "pageup",
    "right",
    "shift+end",
    "shift+enter",
    "shift+home",
    "shift+left",
    "shift+pagedown",
    "shift+pageup",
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

test("Page Up and Page Down move ten rows and stop at the ends", () => {
  const extended: Array<[string, string | null]> = [];
  const collection = createCollection({
    multiple: () => true,
    onExtend: (value, details) => extended.push([value, details.from]),
  });
  for (const value of "abcdefghijklmno") collection.items.register(row(value));
  collection.focusIn();
  collection.highlight("a");
  activeBindings.pagedown!();
  expect(collection.highlighted()).toBe("k");
  activeBindings.pagedown!();
  expect(collection.highlighted()).toBe("o");
  activeBindings.pageup!();
  expect(collection.highlighted()).toBe("e");
  activeBindings.pageup!();
  expect(collection.highlighted()).toBe("a");
  activeBindings["shift+pagedown"]!();
  expect(collection.highlighted()).toBe("k");
  expect(extended).toEqual([["k", "a"]]);
});

test("arrows wrap by default, loop false stops at the ends, and ranges never wrap", () => {
  const collection = createCollection();
  collection.items.register(row("a"));
  collection.items.register(row("b"));
  collection.items.register(row("c"));
  collection.focusIn();
  collection.highlight("c");
  activeBindings.down!();
  expect(collection.highlighted()).toBe("a");
  activeBindings.up!();
  expect(collection.highlighted()).toBe("c");
  const stopped = createCollection({ loop: () => false });
  stopped.items.register(row("a"));
  stopped.items.register(row("b"));
  stopped.focusIn();
  stopped.highlight("a");
  activeBindings.up!();
  expect(stopped.highlighted()).toBe("a");
  const ranged = createCollection({ multiple: () => true });
  ranged.items.register(row("a"));
  ranged.items.register(row("b"));
  ranged.focusIn();
  ranged.highlight("b");
  activeBindings["shift+down"]!();
  expect(ranged.highlighted()).toBe("b");
});

test("typeahead matches labels case-insensitively, skips disabled rows and resets after a pause", async () => {
  const navigated: string[] = [];
  const collection = createCollection({
    activation: () => "automatic",
    onNavigate: (value) => navigated.push(value),
  });
  collection.items.register({ value: "alpha", title: "Apple", disabled: false });
  collection.items.register({ value: "beta", title: "Banana", disabled: false });
  collection.items.register({ value: "blue", title: "Blueberry", disabled: true });
  collection.items.register({ value: "cherry", title: "Cherry", disabled: false });
  collection.focusIn();
  expect(collection.typeahead("b")).toBe(true);
  expect(collection.highlighted()).toBe("beta");
  expect(navigated).toEqual(["beta"]);
  collection.typeahead("e");
  expect(collection.highlighted()).toBe("beta");
  collection.typeahead("c");
  expect(collection.highlighted()).toBe("beta");
  await new Promise((resolve) => setTimeout(resolve, 550));
  collection.typeahead("c");
  expect(collection.highlighted()).toBe("cherry");
  expect(navigated).toEqual(["beta", "cherry"]);
});
