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

let modality: "keyboard" | "pointer" | null = "keyboard";

await mock.module("nsh", () => ({
  signal: (initial: unknown) => makeSignal(initial),
  cleanup: () => {},
  inputModality: () => modality,
}));

const { baseChange, createControllable, createOpenState, inputSource } =
  await import("../lib/state");

test("the input source follows nsh's modality, programmatic when unknown", () => {
  modality = "keyboard";
  expect(inputSource()).toBe("keyboard");
  modality = "pointer";
  expect(inputSource()).toBe("pointer");
  modality = null;
  expect(inputSource()).toBe("programmatic");
  modality = "keyboard";
});

test("an uncontrolled value starts at its default and changes on its own", () => {
  const changes: Array<[string, unknown]> = [];
  const state = createControllable<string>({
    defaultValue: "a",
    onValueChange: (value, details) => changes.push([value, details]),
  });

  expect(state.value()).toBe("a");
  const applied = state.setValue("b", { reason: "itemPress" });

  expect(applied).toBe(true);
  expect(state.value()).toBe("b");
  expect(changes).toEqual([
    ["b", expect.objectContaining({ reason: "itemPress", source: "programmatic" })],
  ]);
});

test("a controlled value stays the app's, and every change is reported", () => {
  const changes: string[] = [];
  const state = createControllable<string>({
    value: "a",
    defaultValue: "z",
    onValueChange: (value) => changes.push(value),
  });

  const applied = state.setValue("b");
  expect(applied).toBe(false);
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
  expect(seen).toEqual([
    expect.objectContaining({ reason: "programmatic", source: "programmatic" }),
  ]);
});

test("details keep the source and the event they were given", () => {
  const seen: unknown[] = [];
  const event = { type: "press" } as unknown as Event;
  const state = createControllable<number>({
    defaultValue: 1,
    onValueChange: (_value, details) => seen.push(details),
  });

  state.setValue(3, { reason: "hover", source: "mouse", event });
  expect(seen).toEqual([expect.objectContaining({ reason: "hover", source: "mouse", event })]);
});

test("a base change has no reason, no source, and a cancel that stops nothing", () => {
  const details = baseChange();
  expect(details.reason).toBe("none");
  expect("source" in details).toBe(false);
  expect(() => details.cancel()).not.toThrow();
});

test("cancel stops an uncontrolled write", () => {
  const state = createControllable<string>({
    defaultValue: "a",
    onValueChange: (_value, details) => details.cancel(),
  });

  const applied = state.setValue("b", { reason: "itemPress" });

  expect(applied).toBe(false);
  expect(state.value()).toBe("a");
});

test("cancel in controlled mode still reports the requested value", () => {
  const changes: string[] = [];
  const state = createControllable<string>({
    value: "a",
    onValueChange: (value, details) => {
      changes.push(value);
      details.cancel();
    },
  });

  const applied = state.setValue("b", { reason: "itemPress" });

  expect(applied).toBe(false);
  expect(state.value()).toBe("a");
  expect(changes).toEqual(["b"]);
});

test("open state is a boolean controllable with open/setOpen", () => {
  const changes: Array<[boolean, unknown]> = [];
  const state = createOpenState({
    onOpenChange: (open, details) => changes.push([open, details]),
  });

  expect(state.open()).toBe(false);
  const applied = state.setOpen(true, { reason: "triggerPress", source: "virtual" });

  expect(applied).toBe(true);
  expect(state.open()).toBe(true);
  expect(changes).toEqual([
    [true, expect.objectContaining({ reason: "triggerPress", source: "virtual" })],
  ]);
});

test("cancel keeps an open state closed", () => {
  const state = createOpenState({
    onOpenChange: (_open, details) => details.cancel(),
  });

  expect(state.setOpen(true, { reason: "triggerPress" })).toBe(false);
  expect(state.open()).toBe(false);
});

test("a controlled open state stays open until the app says otherwise", () => {
  const changes: boolean[] = [];
  const state = createOpenState({
    open: true,
    onOpenChange: (open) => changes.push(open),
  });

  const applied = state.setOpen(false, { reason: "escapeKey" });
  expect(applied).toBe(false);
  expect(state.open()).toBe(true);
  expect(changes).toEqual([false]);
});

test("a default open state starts open", () => {
  const state = createOpenState({ defaultOpen: true });
  expect(state.open()).toBe(true);
});
