// The selection model shared by controls that choose one key or several: choose, toggle, Shift
// ranges from an anchor, and select all, on its own without a view.

import { expect, test } from "bun:test";

import {
  allToggled,
  createSelection,
  isSameKeys,
  keysBetween,
  rangeSelection,
  type SelectionValue,
  toggledKeys,
} from "../lib/selection";

/** A selection the test holds, with the keys it is allowed to select. */
function held(initial: SelectionValue, options: { multiple?: boolean; disabled?: string[] } = {}) {
  let value = initial;
  const changes: Array<{ value: SelectionValue; reason: string }> = [];
  const selection = createSelection({
    value: () => value,
    multiple: () => options.multiple ?? false,
    order: () => ["a", "b", "c", "d", "e"],
    selectable: (key) => !options.disabled?.includes(key),
    set: (next, details) => {
      changes.push({ value: next, reason: details.reason ?? "" });
      value = next;
      return true;
    },
  });
  return {
    selection,
    changes,
    value: () => value,
    setValue: (next: SelectionValue) => (value = next),
  };
}

test("keys between two rows follow list order, either way round", () => {
  expect(keysBetween(["a", "b", "c", "d"], "a", "c")).toEqual(["a", "b", "c"]);
  expect(keysBetween(["a", "b", "c", "d"], "c", "a")).toEqual(["a", "b", "c"]);
  expect(keysBetween(["a", "b"], "d", "a")).toEqual([]);
});

test("a range keeps the anchor's base unless it replaces it, skipping unselectable rows", () => {
  const anchor = { key: "b", base: ["a", "b"] };
  const order = ["a", "b", "c", "d"];
  const selectable = (key: string) => key !== "c";
  expect(rangeSelection(order, anchor, "d", { additive: true, selectable })).toEqual([
    "a",
    "b",
    "d",
  ]);
  expect(rangeSelection(order, anchor, "d", { additive: false, selectable })).toEqual(["b", "d"]);
  expect(rangeSelection(order, anchor, "a", { additive: true, selectable })).toEqual(["a", "b"]);
});

test("toggling keys and select all leave the selection as a set in held order", () => {
  expect(toggledKeys(["a"], "b")).toEqual(["a", "b"]);
  expect(toggledKeys(["a", "b"], "a")).toEqual(["b"]);
  expect(allToggled(["a"], ["a", "b", "c"])).toEqual(["a", "b", "c"]);
  expect(allToggled(["a", "b", "c"], ["a", "b", "c"])).toEqual([]);
  expect(allToggled(["x", "a"], ["a", "b"])).toEqual(["x", "a", "b"]);
  expect(allToggled(["x", "a", "b"], ["a", "b"])).toEqual(["x"]);
  expect(isSameKeys(["a", "b"], ["a", "b"])).toBe(true);
  expect(isSameKeys(["a", "b"], ["b", "a"])).toBe(false);
});

test("a single selection chooses one row and Shift chooses instead of extending", () => {
  const { selection, changes, value } = held("a");
  selection.choose("b", { reason: "itemPress" });
  expect(value()).toBe("b");
  expect(selection.anchor()).toBe("b");
  // Pressing the chosen row again does not report.
  selection.choose("b", { reason: "itemPress" });
  expect(changes).toHaveLength(1);
  selection.toggle("c", { reason: "keyboard" });
  expect(value()).toBe("c");
  selection.toggle("c", { reason: "keyboard" });
  expect(value()).toBeNull();
  selection.extend("d", { reason: "listNavigation", from: "a" });
  expect(value()).toBe("d");
  selection.toggleAll({ reason: "listNavigation" });
  expect(value()).toBe("d");
});

test("a multiple selection toggles, anchors Shift ranges and extends again from the base", () => {
  const { selection, value, changes } = held([], { multiple: true });
  selection.toggle("a", { reason: "itemPress" });
  expect(value()).toEqual(["a"]);
  expect(selection.anchor()).toBe("a");

  // Extend from the anchor `a` to `c`, then again to `d`: the range replaces, the base stays.
  selection.extend("c", { reason: "listNavigation", additive: true });
  expect(value()).toEqual(["a", "b", "c"]);
  selection.extend("d", { reason: "listNavigation", additive: true });
  expect(value()).toEqual(["a", "b", "c", "d"]);
  expect(selection.anchor()).toBe("a");

  // Extend back past the anchor.
  selection.extend("b", { reason: "listNavigation", additive: true });
  expect(value()).toEqual(["a", "b"]);

  // A plain toggle moves the anchor and the base.
  selection.toggle("d", { reason: "itemPress" });
  expect(value()).toEqual(["a", "b", "d"]);
  expect(selection.anchor()).toBe("d");
  selection.extend("a", { reason: "listNavigation", additive: true });
  expect(value()).toEqual(["a", "b", "d", "c"]);
  expect(changes.at(-1)?.reason).toBe("listNavigation");
});

test("Shift from a row without an anchor starts the range there; additive false replaces", () => {
  const { selection, value } = held(["b"], { multiple: true });
  selection.extend("d", { reason: "itemPress", from: "b", additive: true });
  expect(value()).toEqual(["b", "c", "d"]);
  expect(selection.anchor()).toBe("b");
  selection.extend("a", { reason: "listNavigation", additive: false });
  expect(value()).toEqual(["a", "b"]);
});

test("unselectable rows are skipped and never chosen or toggled", () => {
  const { selection, value, changes } = held([], { multiple: true, disabled: ["b"] });
  selection.toggle("b", { reason: "itemPress" });
  expect(value()).toEqual([]);
  expect(changes).toHaveLength(0);
  selection.extend("d", { reason: "listNavigation", from: "a", additive: true });
  expect(value()).toEqual(["a", "c", "d"]);
});

test("select all adds every enabled row, and removes them once they all are selected", () => {
  const { selection, value } = held(["a"], { multiple: true, disabled: ["c"] });
  selection.toggleAll({ reason: "listNavigation" });
  expect(value()).toEqual(["a", "b", "d", "e"]);
  selection.toggleAll({ reason: "listNavigation" });
  expect(value()).toEqual([]);
});

test("a selection changed by the app starts ranges over; its own change keeps the anchor", () => {
  const { selection, setValue } = held(["a", "b"], { multiple: true });
  selection.extend("c", { reason: "listNavigation", additive: true, from: "a" });
  expect(selection.anchor()).toBe("a");
  setValue(["a", "b", "c"]);
  expect(selection.anchor()).toBe("a");
  setValue(["d"]);
  expect(selection.anchor()).toBeNull();
  selection.choose("b", { reason: "itemPress" });
  expect(selection.anchor()).toBe("b");
  setValue([]);
  expect(selection.anchor()).toBeNull();
});

test("a refused change leaves the selection and anchor as they were", () => {
  const value: SelectionValue = ["a"];
  const selection = createSelection({
    value: () => value,
    multiple: () => true,
    order: () => ["a", "b", "c"],
    set: () => false,
  });
  selection.toggle("b", { reason: "itemPress" });
  expect(value).toEqual(["a"]);
  expect(selection.anchor()).toBeNull();
  selection.choose("a", { reason: "itemPress" });
  expect(selection.anchor()).toBe("a");
  selection.extend("c", { reason: "listNavigation", additive: true });
  expect(selection.anchor()).toBe("a");
  expect(selection.keys()).toEqual(["a"]);
});

test("setting and resetting the anchor starts a range somewhere else or nowhere", () => {
  const { selection, value } = held(["a"], { multiple: true });
  selection.setAnchor("c");
  expect(selection.anchor()).toBe("c");
  selection.extend("e", { reason: "listNavigation", additive: true });
  expect(value()).toEqual(["a", "c", "d", "e"]);
  selection.resetAnchor();
  expect(selection.anchor()).toBeNull();
});
