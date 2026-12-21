// The switch's generated thumb feedback classes for the platform themes: WinUI's pointer-rest /
// hover / press sizes and Apple's pressed thumb with its press opacity.

import { expect, mock, test } from "bun:test";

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
  inputModality: () => null,
  localeSettings: () => ({ firstDayOfWeek: 1 }),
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
  context: (initial: unknown) => {
    const read = (() => initial) as (() => unknown) & { Provider: unknown };
    read.Provider = "Provider";
    return read;
  },
  announce: () => {},
  pixelRatio: () => 2,
  safeArea: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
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
  Switch: (props: Record<string, unknown>) => makeElement("BaseSwitch", props),
  Scrollbar: Object.assign(() => null, { setTheme: () => {} }),
  ResizablePanel: () => null,
  ResizablePanelGroup: () => null,
  Slider: () => null,
  Toggle: () => null,
  ToggleGroup: () => null,
}));
await mock.module("nsh/desktop", () => ({
  titleBar: () => ({ height: 0, left: 0, right: 0 }),
}));
await mock.module("nsh/i18n", () => ({ t: (key: string) => key }));

const { Switch } = await import("../switch");
const { selectTheme } = await import("../../../packages/theme");
const apple = (await import("../../../packages/theme/themes/apple/index")).default;
const winui = (await import("../../../packages/theme/themes/winui/index")).default;

const findSwitchProps = (node: unknown): Record<string, unknown> => {
  if (Array.isArray(node)) {
    for (const child of node) {
      try {
        return findSwitchProps(child);
      } catch {
        // Try the next child.
      }
    }
  } else if (node && typeof node === "object") {
    const element = node as Element;
    if (
      element.type === "BaseSwitch" ||
      ("thumb" in element.props && "trackClass" in element.props)
    ) {
      return element.props;
    }
    if (element.props.children !== undefined) return findSwitchProps(element.props.children);
  }
  throw new Error("No BaseSwitch element");
};

const text = (value: unknown): string => (typeof value === "string" ? value : "");

const switchProps = (): {
  thumbClass: string;
  withThumbClass: string;
  withThumbOpacityClass: string;
  thumb: Element;
} => {
  const props = findSwitchProps(Switch({ accessibilityLabel: "Test" }));
  const thumb = props.thumb as Element;
  const face = thumb.props.children as Element;
  return {
    thumbClass: text(props.thumbClass),
    withThumbClass: text(thumb.props.class),
    withThumbOpacityClass: text(face.props.class),
    thumb,
  };
};

test("WinUI's switch thumb scales 12 -> 14 hover and 17 x 14 press in its classes", () => {
  selectTheme(winui);
  try {
    const { withThumbClass, withThumbOpacityClass } = switchProps();
    expect(withThumbClass).toContain("group-hover:scale-x-[1.1667]");
    expect(withThumbClass).toContain("group-active:scale-x-[1.4167]");
    expect(withThumbOpacityClass).toContain("group-hover:scale-y-[1.1667]");
    expect(withThumbOpacityClass).toContain("group-active:scale-y-[1.1667]");
    expect(withThumbOpacityClass).not.toContain("group-active:opacity-");
  } finally {
    selectTheme(null);
  }
});

test("Apple's switch thumb scales 31 x 20 -> 41 x 27 and turns half clear on press", () => {
  selectTheme(apple);
  try {
    const { withThumbClass, withThumbOpacityClass } = switchProps();
    expect(withThumbClass).toContain("group-active:scale-x-[1.3226]");
    expect(withThumbOpacityClass).toContain("group-active:scale-y-[1.35]");
    expect(withThumbOpacityClass).toContain("group-active:opacity-[0.5]");
    expect(withThumbClass).not.toContain("group-hover:");
  } finally {
    selectTheme(null);
  }
});
