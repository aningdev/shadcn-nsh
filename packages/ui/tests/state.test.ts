// The controlled/uncontrolled helpers every control shares: the value the app owns when it gives
// one, the part's own otherwise, and one change shape for both (`onValueChange(next, details)`).

import { expect, mock, test } from "bun:test";

const makeSignal = <T>(initial: T) => {
  let value = initial;
  const read = (() => value) as (() => T) & {
    set: (next: T) => void;
    update: (fn: (current: T) => T) => void;
    peek: () => T;
  };
  read.set = (next: T) => {
    value = next;
  };
  read.update = (fn: (current: T) => T) => {
    value = fn(value);
  };
  read.peek = () => value;
  return read;
};

await mock.module("nsh", () => ({
  signal: (initial: unknown) => makeSignal(initial),
  cleanup: () => {},
}));

const { createControllable, createOpenState } = await import("../lib/state");

test("an uncontrolled value starts at its default and changes on its own", () => {
  const changes: Array<[string, unknown]> = [];
  const state = createControllable<string>({
    defaultValue: "a",
    onValueChange: (value, details) => changes.push([value, details]),
  });

  expect(state.value()).toBe("a");
  state.setValue("b", { reason: "itemPress" });

  expect(state.value()).toBe("b");
  expect(changes).toEqual([["b", { reason: "itemPress", source: "programmatic" }]]);
});

test("a controlled value stays the app's, and every change is reported", () => {
  const changes: string[] = [];
  const state = createControllable<string>({
    value: "a",
    defaultValue: "z",
    onValueChange: (value) => changes.push(value),
  });

  state.setValue("b");
  expect(state.value()).toBe("a");
  expect(changes).toEqual(["b"]);
});

test("a change without details reports a programmatic one", () => {
  const seen: unknown[] = [];
  const state = createControllable<number>({
    defaultValue: 1,
    onValueChange: (_value, details) => seen.push(details),
  });

  state.setValue(2);
  expect(seen).toEqual([{ reason: "programmatic", source: "programmatic" }]);
});

test("details keep the source and the event they were given", () => {
  const seen: unknown[] = [];
  const event = { type: "press" } as unknown as Event;
  const state = createControllable<number>({
    defaultValue: 1,
    onValueChange: (_value, details) => seen.push(details),
  });

  state.setValue(3, { reason: "hover", source: "mouse", event });
  expect(seen).toEqual([{ reason: "hover", source: "mouse", event }]);
});

test("open state is a boolean controllable with open/setOpen", () => {
  const changes: Array<[boolean, unknown]> = [];
  const state = createOpenState({
    onOpenChange: (open, details) => changes.push([open, details]),
  });

  expect(state.open()).toBe(false);
  state.setOpen(true, { reason: "triggerPress", source: "virtual" });

  expect(state.open()).toBe(true);
  expect(changes).toEqual([[true, { reason: "triggerPress", source: "virtual" }]]);
});

test("a controlled open state stays open until the app says otherwise", () => {
  const changes: boolean[] = [];
  const state = createOpenState({
    open: true,
    onOpenChange: (open) => changes.push(open),
  });

  state.setOpen(false, { reason: "escapeKey" });
  expect(state.open()).toBe(true);
  expect(changes).toEqual([false]);
});

test("a default open state starts open", () => {
  const state = createOpenState({ defaultOpen: true });
  expect(state.open()).toBe(true);
});
