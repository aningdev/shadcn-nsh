import { expect, mock, test } from "bun:test";

// The number input's terminal frame: an ordinary field stays plain, while an invalid field adds
// the danger border class.

const makeSignal = <T>(initial: T) => {
  let value = initial;
  const read = (() => value) as (() => T) & { set: (next: T) => void; peek: () => T };
  read.set = (next: T) => {
    value = next;
  };
  read.peek = () => value;
  return read;
};

const nsh = {
  platform: {
    desktop: true,
    os: "macos",
    idiom: "terminal",
    ios: false,
    android: false,
    macos: true,
    windows: false,
    linux: false,
  },
  inputModality: () => null,
  reduceMotion: () => false,
  fontScale: () => 1,
  shadersAvailable: () => false,
  horizontalSizeClass: () => "regular",
  colorScheme: () => "light",
  accentColor: () => null,
  windowSize: () => ({ width: 1024, height: 768 }),
  split: (props: Record<string, unknown>, keys: string[]) => [
    Object.fromEntries(keys.map((key) => [key, props[key]])),
    Object.fromEntries(Object.entries(props).filter(([key]) => !keys.includes(key))),
  ],
  effect: () => {},
  cleanup: () => {},
  signal: (value: unknown) => makeSignal(value),
  computed: (fn: unknown) => fn,
  untracked: (fn: () => unknown) => fn(),
  createAnimatedValue: (initial = 0) => {
    let value = initial;
    const set = (next: number) => {
      value = next;
    };
    return {
      set,
      get: () => value,
      spring: async (next: number) => set(next),
      keyframes: () => {},
      stop: () => {},
    };
  },
  createMotion: () => ({}),
  motions: {
    shake: {
      kind: "attention",
      keyframes: {},
      duration: 400,
      easing: "easeOut",
      iterations: 1,
      direction: "normal",
    },
  },
  token: (value: unknown) => value,
  setTheme: () => {},
  theme: () => "light",
  batch: (fn: () => unknown) => fn(),
  context: (initial: unknown) => () => initial,
  announce: () => {},
  pixelRatio: () => 2,
  safeArea: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  Each: "Each",
  Scroll: () => null,
  List: () => null,
  Input: () => null,
  Shader: () => null,
  haptic: () => {},
  share: () => {},
  Path2D: class {
    constructor(_d?: string) {}
  },
  Overlay: () => null,
  ShaderEffect: () => null,
  Clipboard: {},
  ScreenTransition: () => null,
  Text: () => null,
  View: () => null,
  Image: () => null,
  Canvas: () => null,
  Easing: Object.assign((t: number) => t, {
    bezier: () => (t: number) => t,
    cubic: (t: number) => t,
    in: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    out: (fn: unknown) => fn,
  }),
};

type Element = { type: unknown; props: Record<string, unknown> };
const makeElement = (type: unknown, props: Record<string, unknown>): Element => ({ type, props });
await mock.module("react/jsx-dev-runtime", () => ({ jsxDEV: makeElement, Fragment: null }));
await mock.module("react/jsx-runtime", () => ({
  jsx: makeElement,
  jsxs: makeElement,
  Fragment: null,
}));
await mock.module("nsh", () => nsh);
await mock.module("nsh/mobile", () => ({
  Haptics: { impact: () => {}, selection: () => {}, notification: () => {} },
  isAvailable: () => true,
}));
await mock.module("nsh/base", () => ({
  NumberInput: () => null,
  Scrollbar: Object.assign(() => null, { setTheme: () => {} }),
  ResizablePanel: () => null,
  ResizablePanelGroup: () => null,
  Slider: () => null,
  Toggle: () => null,
  ToggleGroup: () => null,
}));
await mock.module("nsh/desktop", () => ({
  titleBar: () => ({
    height: 0,
    left: 0,
    right: 0,
  }),
}));
await mock.module("nsh/i18n", () => ({ t: (key: string) => key }));

(globalThis as Record<string, unknown>).Each = "Each";
const { NumberInput } = await import("../number-input");

function fieldProps(invalid: boolean): { class?: string } {
  const each = NumberInput({ invalid }) as unknown as Element;
  const render = each.props.children as (step: () => string) => Element;
  return render(() => "pair").props as { class?: string };
}

test("a terminal number input shows the danger frame only while invalid", () => {
  const plain = fieldProps(false).class ?? "";
  const invalid = fieldProps(true).class ?? "";
  expect(plain).not.toContain("border");
  expect(invalid).toContain("border-destructive");
  expect(invalid).not.toBe(plain);
});
