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
  accentColor: () => null,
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
const { titleBarInset } = await import("../lib/surface-look");
const { shape } = await import("../../theme");

const withTitleBar = <T>(area: ReturnType<typeof areaOf>, fn: () => T): T => {
  titleBarArea = area;
  try {
    return fn();
  } finally {
    titleBarArea = areaOf(0, 0, 0);
  }
};

const paddingTopOf = (style: ViewStyle) => style.paddingTop;

test("a top sheet pads below the hidden title bar whenever it has a height", () => {
  const base = sheetPanel("top");
  expect(base.top).toBeUndefined();
  expect(paddingTopOf(base)).toBe("calc(env(safe-area-inset-top) + 16px)");
  const inset = withTitleBar(areaOf(40, 0, 0), () => sheetPanel("top"));
  expect(inset.top).toBeUndefined();
  expect(paddingTopOf(inset)).toBe("calc(env(safe-area-inset-top) + 56px)");
});

test("only a side sheet's own controls move its frame below the hidden title bar", () => {
  for (const [side, area, outerRadius, innerRadius] of [
    ["left", areaOf(40, 72, 0), "borderTopLeftRadius", "borderTopRightRadius"],
    ["right", areaOf(40, 0, 120), "borderTopRightRadius", "borderTopLeftRadius"],
  ] as const) {
    const inset = withTitleBar(area, () => sheetPanel(side));
    expect(inset.top).toBe(40);
    // Content padding returns to normal, and the exposed outer top corner uses `shape.modal`.
    expect(paddingTopOf(inset)).toBe("calc(env(safe-area-inset-top) + 16px)");
    expect(inset[outerRadius]).toBe(shape.modal);
    expect(inset[outerRadius]).toBe(inset[innerRadius]);
  }
  for (const [side, area, outerRadius] of [
    ["left", areaOf(40, 0, 120), "borderTopLeftRadius"],
    ["right", areaOf(40, 72, 0), "borderTopRightRadius"],
  ] as const) {
    const base = withTitleBar(area, () => sheetPanel(side));
    expect(base.top).toBeUndefined();
    expect(base[outerRadius]).toBeUndefined();
    expect(paddingTopOf(base)).toBe("calc(env(safe-area-inset-top) + 16px)");
  }
});

test("a bottom sheet's cap stays below the hidden title bar", () => {
  const base = sheetPanel("bottom");
  expect(base.top).toBeUndefined();
  expect(paddingTopOf(base)).toBe(8);
  expect(base.maxHeight).toBe(768 - 0 - 24);
  const inset = withTitleBar(areaOf(40, 0, 0), () => sheetPanel("bottom"));
  expect(inset.maxHeight).toBe(768 - 40 - 24);
});

test("a sheet pads its content by the safe area on every edge the panel touches", () => {
  for (const side of ["top", "bottom"] as const) {
    const style = sheetPanel(side);
    expect(style.paddingLeft).toBe("calc(env(safe-area-inset-left) + 16px)");
    expect(style.paddingRight).toBe("calc(env(safe-area-inset-right) + 16px)");
  }
  const left = sheetPanel("left");
  expect(left.paddingLeft).toBe("calc(env(safe-area-inset-left) + 20px)");
  expect(left.paddingRight).toBe(20);
  expect(left.paddingTop).toBe("calc(env(safe-area-inset-top) + 16px)");
  expect(left.paddingBottom).toBe("calc(env(safe-area-inset-bottom) + 16px)");
  const right = sheetPanel("right");
  expect(right.paddingLeft).toBe(20);
  expect(right.paddingRight).toBe("calc(env(safe-area-inset-right) + 20px)");
  expect(right.paddingTop).toBe("calc(env(safe-area-inset-top) + 16px)");
  expect(right.paddingBottom).toBe("calc(env(safe-area-inset-bottom) + 16px)");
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
