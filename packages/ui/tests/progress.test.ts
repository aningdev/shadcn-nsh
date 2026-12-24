// The sweep an indeterminate `Progress` runs without a shared one: its keyframes, that it stops
// when the bar settles or hands over to a shared sweep, and that reduced motion rests it.

import { beforeEach, expect, mock, test } from "bun:test";

import type { ProgressSweep } from "../progress";

type Animated = {
  calls: Array<{ offsets: number[]; options: unknown }>;
  timings: Array<{ to: number; options: unknown }>;
  sets: number[];
  readonly stops: number;
  readonly value: number;
  set: (next: number) => void;
  mul: (other: Animated) => number;
  keyframes: (offsets: number[], options?: unknown) => void;
  timing: (to: number, options?: unknown) => Promise<{ finished: boolean }>;
  spring: (to: number, options?: unknown) => Promise<{ finished: boolean }>;
  stop: () => void;
};

const animated: Animated[] = [];
const effectRuns: Array<() => void> = [];
const cleanups: Array<() => void> = [];
let reduceMotion = false;

const makeAnimatedValue = (initial = 0): Animated => {
  const calls: Array<{ offsets: number[]; options: unknown }> = [];
  const timings: Array<{ to: number; options: unknown }> = [];
  const sets: number[] = [];
  let value = initial;
  let stops = 0;
  const animatedValue: Animated = {
    calls,
    timings,
    sets,
    get stops() {
      return stops;
    },
    get value() {
      return value;
    },
    set(next: number) {
      value = next;
      sets.push(next);
    },
    mul: () => 0,
    keyframes(offsets: number[], options?: unknown) {
      calls.push({ offsets, options });
    },
    timing(to: number, options?: unknown) {
      timings.push({ to, options });
      value = to;
      return Promise.resolve({ finished: true });
    },
    spring(to: number, options?: unknown) {
      timings.push({ to, options });
      value = to;
      return Promise.resolve({ finished: true });
    },
    stop() {
      stops += 1;
    },
  };
  animated.push(animatedValue);
  return animatedValue;
};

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

const context = <T>(_initial: T) => {
  const read = (() => _initial) as (() => T) & { Provider: unknown };
  read.Provider = "ProgressProvider";
  return read;
};

const nsh = {
  platform: {
    desktop: true,
    idiom: "desktop",
    ios: false,
    android: false,
    macos: true,
    windows: false,
    linux: false,
  },
  reduceMotion: () => reduceMotion,
  fontScale: () => 1,
  shadersAvailable: () => false,
  horizontalSizeClass: () => "regular",
  colorScheme: () => "light",
  accentColor: () => null,
  windowSize: () => ({ width: 1024, height: 768 }),
  inputModality: () => null,
  split: (props: Record<string, unknown>, keys: string[]) => [
    Object.fromEntries(keys.map((key) => [key, props[key]])),
    Object.fromEntries(Object.entries(props).filter(([key]) => !keys.includes(key))),
  ],
  effect: (fn: () => void) => {
    effectRuns.push(fn);
    fn();
  },
  cleanup: (fn: () => void) => {
    cleanups.push(fn);
  },
  signal: (value: unknown) => makeSignal(value),
  computed: (fn: unknown) => fn,
  untracked: (fn: () => unknown) => fn(),
  createAnimatedValue: (initial?: number) => makeAnimatedValue(initial),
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
  context,
  announce: () => {},
  locale: () => "en-US",
  localeSettings: () => ({ languages: ["en-US"], hourCycle: "h12" }),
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

(globalThis as Record<string, unknown>).If = () => null;

type Element = { type: unknown; props: Record<string, unknown> };
const makeElement = (type: unknown, props: Record<string, unknown>): Element => ({ type, props });
const jsx = (type: unknown, props: Record<string, unknown>) => makeElement(type, props);

await mock.module("react/jsx-dev-runtime", () => ({ jsxDEV: jsx, Fragment: null }));
await mock.module("react/jsx-runtime", () => ({ jsx, jsxs: jsx, Fragment: null }));
await mock.module("nsh", () => nsh);
await mock.module("nsh/mobile", () => ({
  Haptics: { impact: () => {}, selection: () => {}, notification: () => {} },
  isAvailable: () => true,
}));
await mock.module("nsh/base", () => ({
  Progress: () => null,
  Slider: () => null,
  Toggle: () => null,
  ToggleGroup: () => null,
  Scrollbar: Object.assign(() => null, { setTheme: () => {} }),
  ResizablePanel: () => null,
  ResizablePanelGroup: () => null,
}));
await mock.module("nsh/desktop", () => ({
  titleBar: () => ({ height: 0, left: 0, right: 0 }),
}));
await mock.module("nsh/i18n", () => ({
  t: (key: string) => key,
  availableLocales: () => ["en"],
}));

const { Progress, ProgressStepMark, progressSweep } = await import("../progress");

const rerunEffects = () => {
  for (const fn of effectRuns) fn();
};

const findBaseProgress = (node: unknown): Element => {
  if (Array.isArray(node)) {
    for (const child of node) {
      try {
        return findBaseProgress(child);
      } catch {
        // Try the next child.
      }
    }
  } else if (node && typeof node === "object") {
    const element = node as Element;
    if ("indicatorStyle" in element.props && "onLayout" in element.props) return element;
    if (element.props.children !== undefined) return findBaseProgress(element.props.children);
  }
  throw new Error("No BaseProgress");
};

beforeEach(() => {
  animated.length = 0;
  effectRuns.length = 0;
  cleanups.length = 0;
  reduceMotion = false;
});

test("progressSweep loops its third and stops with its owner", () => {
  const sweep = progressSweep();
  expect(animated).toHaveLength(2);
  const [value, travel] = animated;
  expect(value.calls).toHaveLength(1);
  expect(value.calls[0].offsets).toEqual([0, 1]);
  expect(value.calls[0].options).toMatchObject({
    duration: 800,
    iterations: "infinite",
    frameRate: 60,
    direction: "alternate",
  });
  sweep.onLayout({ bounds: { size: { width: 300 } } });
  expect(travel.sets).toEqual([200]);
  cleanups.forEach((fn) => fn());
  expect(value.stops).toBe(1);
});

test("progressSweep rests in the middle with reduced motion", () => {
  reduceMotion = true;
  progressSweep();
  const [value] = animated;
  expect(value.calls).toHaveLength(0);
  expect(value.sets).toEqual([0.5]);
});

test("a single indeterminate Progress runs its own sweep and stops when it settles", () => {
  let indeterminate = true;
  const held: { external: ReturnType<typeof progressSweep> | undefined } = {
    external: undefined,
  };
  const props = {
    get indeterminate() {
      return indeterminate;
    },
    get sweep() {
      return held.external;
    },
    value: 10,
  };
  Progress(props);
  expect(effectRuns).toHaveLength(1);
  const own = animated[0];
  expect(own.calls).toHaveLength(1);

  indeterminate = false;
  rerunEffects();
  expect(own.stops).toBe(1);
  const callsAfterSettle = own.calls.length;

  indeterminate = true;
  rerunEffects();
  expect(own.calls.length).toBe(callsAfterSettle + 1);

  held.external = progressSweep();
  const ownCallsBeforeShared = own.calls.length;
  rerunEffects();
  expect(own.stops).toBe(2);
  expect(own.calls.length).toBe(ownCallsBeforeShared);

  cleanups.forEach((fn) => fn());
  expect(own.stops).toBe(3);
});

test("a step mark swells toward the shared peak and settles back", async () => {
  let state: "upcoming" | "current" = "upcoming";
  ProgressStepMark({
    get state() {
      return state;
    },
  });
  // follow owns the first animated value; the mark's pop owns the second.
  const pop = animated[1];
  expect(pop.timings).toHaveLength(0);
  state = "current";
  rerunEffects();
  expect(pop.timings[0]).toMatchObject({ to: 1.08, options: { duration: 180 } });
  for (let i = 0; i < 5; i++) await Promise.resolve();
  expect(pop.timings[1]).toMatchObject({ to: 1, options: { duration: 240 } });
});

test("reduced motion changes a step mark without a swell", () => {
  reduceMotion = true;
  let state: "upcoming" | "current" = "upcoming";
  ProgressStepMark({
    get state() {
      return state;
    },
  });
  const pop = animated[1];
  state = "current";
  rerunEffects();
  expect(pop.timings).toHaveLength(0);
  expect(pop.value).toBe(1);
});

test("onLayout reaches both the app and the current sweep", () => {
  const calls: string[] = [];
  const sweep = {
    sweep: makeAnimatedValue(0),
    travel: makeAnimatedValue(0),
    onLayout: () => calls.push("sweep"),
  } as unknown as ProgressSweep;
  const tree = Progress({
    value: 10,
    indeterminate: true,
    sweep,
    onLayout: () => calls.push("app"),
  });
  const base = findBaseProgress(tree);
  (base.props.onLayout as (event: { bounds: { size: { width: number } } }) => void)({
    bounds: { size: { width: 300 } },
  });
  expect(calls).toEqual(["app", "sweep"]);
});
