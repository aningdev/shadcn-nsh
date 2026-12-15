import { expect, mock, test } from "bun:test";
// The hidden title bar's area in the look recipes: a top sheet, a side sheet beside its window
// controls, a top toast, a dialog's card cap and an image viewer's close button clear the window
// controls. The gallery proves the panels themselves; these prove the geometry.

import type { ViewStyle } from "nsh";

const areaOf = (height: number, left: number, right: number) => ({
  height,
  // physical: the title bar's left and right controls are the window's own physical ends.
  left,
  right,
});

let titleBarArea = areaOf(0, 0, 0);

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
    idiom: "desktop",
    ios: false,
    android: false,
    macos: true,
    windows: false,
    linux: false,
  },
  reduceMotion: () => false,
  fontScale: () => 1,
  shadersAvailable: () => false,
  horizontalSizeClass: () => "regular",
  colorScheme: () => "light",
  windowSize: () => ({ width: 1024, height: 768 }),
  split: (props: Record<string, unknown>, keys: string[]) => [
    Object.fromEntries(keys.map((key) => [key, props[key]])),
    Object.fromEntries(Object.entries(props).filter(([key]) => !keys.includes(key))),
  ],
  effect: () => {},
  cleanup: () => {},
  inputModality: () => null,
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
  token: (value: unknown) => value,
  setTheme: () => {},
  theme: () => "light",
  batch: (fn: () => unknown) => fn(),
  context: (initial: unknown) => () => initial,
  announce: () => {},
  pixelRatio: () => 2,
  safeArea: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  keyboardFrame: () => ({ height: 0 }),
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
await mock.module("react/jsx-dev-runtime", () => ({ jsxDEV: () => null, Fragment: null }));
await mock.module("react/jsx-runtime", () => ({
  jsx: () => null,
  jsxs: () => null,
  Fragment: null,
}));
await mock.module("nsh", () => nsh);
await mock.module("nsh/desktop", () => ({
  titleBar: () => titleBarArea,
  currentWindow: () => ({ titleBar: () => titleBarArea }),
  isAvailable: true,
}));
await mock.module("nsh/mobile", () => ({
  Haptics: { impact: () => {}, selection: () => {}, notification: () => {} },
  isAvailable: () => true,
}));
await mock.module("nsh/base", () => ({
  Scrollbar: Object.assign(() => null, { setTheme: () => {} }),
  ResizablePanel: () => null,
  ResizablePanelGroup: () => null,
  Slider: () => null,
  Toggle: () => null,
  ToggleGroup: () => null,
  Sheet: () => null,
  Dialog: () => null,
  Button: () => null,
  Toast: () => null,
  ToastManager: class {},
  ToastStack: () => null,
}));
await mock.module("nsh/i18n", () => ({ t: (key: string) => key }));

const { sheetPanel } = await import("../sheet");
const { titleBarInset } = await import("../lib/surface");

const withTitleBar = <T>(area: ReturnType<typeof areaOf>, fn: () => T): T => {
  titleBarArea = area;
  try {
    return fn();
  } finally {
    titleBarArea = areaOf(0, 0, 0);
  }
};

const topOf = (style: ViewStyle) => style.paddingTop;

test("a top sheet clears the hidden title bar whenever it has a height", () => {
  const base = sheetPanel("top");
  expect(topOf(base)).toBe("calc(env(safe-area-inset-top) + 16px)");
  const inset = withTitleBar(areaOf(40, 0, 0), () => sheetPanel("top"));
  expect(topOf(inset)).toBe("calc(env(safe-area-inset-top) + 56px)");
});

test("a side sheet clears the hidden title bar only beside its own controls", () => {
  const left = withTitleBar(areaOf(40, 72, 0), () => sheetPanel("left"));
  expect(topOf(left)).toBe("calc(env(safe-area-inset-top) + 56px)");
  const leftClear = withTitleBar(areaOf(40, 0, 120), () => sheetPanel("left"));
  expect(topOf(leftClear)).toBe("calc(env(safe-area-inset-top) + 16px)");
  const right = withTitleBar(areaOf(40, 0, 120), () => sheetPanel("right"));
  expect(topOf(right)).toBe("calc(env(safe-area-inset-top) + 56px)");
  const rightClear = withTitleBar(areaOf(40, 72, 0), () => sheetPanel("right"));
  expect(topOf(rightClear)).toBe("calc(env(safe-area-inset-top) + 16px)");
});

test("a bottom sheet's cap stays below the hidden title bar", () => {
  const base = sheetPanel("bottom");
  expect(topOf(base)).toBe(8);
  expect(base.maxHeight).toBe(768 - 0 - 24);
  const inset = withTitleBar(areaOf(40, 0, 0), () => sheetPanel("bottom"));
  expect(inset.maxHeight).toBe(768 - 40 - 24);
});

test("the top and bottom edges clear the bar's height, the sides only their controls", () => {
  expect(withTitleBar(areaOf(40, 72, 120), () => titleBarInset("top"))).toBe(40);
  expect(withTitleBar(areaOf(40, 72, 120), () => titleBarInset("bottom"))).toBe(40);
  expect(withTitleBar(areaOf(40, 72, 0), () => titleBarInset("left"))).toBe(40);
  expect(withTitleBar(areaOf(40, 0, 120), () => titleBarInset("left"))).toBe(0);
  expect(withTitleBar(areaOf(40, 0, 120), () => titleBarInset("right"))).toBe(40);
  expect(withTitleBar(areaOf(40, 72, 0), () => titleBarInset("right"))).toBe(0);
  for (const edge of ["top", "bottom", "left", "right"] as const) {
    expect(titleBarInset(edge)).toBe(0);
  }
});
