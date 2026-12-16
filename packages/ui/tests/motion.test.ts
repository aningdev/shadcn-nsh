// The motion recipes the components read, asserted where they live: a rejected field's shake, and
// how it counts and clears itself. The gallery proves what a user sees; these prove the recipe.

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

const effectRuns: Array<() => void> = [];
let reduceMotion = false;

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
  split: (props: Record<string, unknown>, keys: string[]) => [
    Object.fromEntries(keys.map((key) => [key, props[key]])),
    Object.fromEntries(Object.entries(props).filter(([key]) => !keys.includes(key))),
  ],
  effect: (fn: () => void) => {
    fn();
    effectRuns.push(fn);
  },
  cleanup: () => {},
  inputModality: () => null,
  signal: (value: unknown) => makeSignal(value),
  computed: (fn: unknown) => fn,
  untracked: (fn: () => unknown) => fn(),
  createAnimatedValue: () => ({ set: () => {}, get: () => 0, keyframes: () => {}, stop: () => {} }),
  createMotion: () => ({ play: () => Promise.resolve() }),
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
await mock.module("nsh/mobile", () => ({
  Haptics: { impact: () => {}, selection: () => {}, notification: () => {} },
  isAvailable: () => true,
}));
await mock.module("nsh/base", () => ({}));
await mock.module("nsh/i18n", () => ({ t: (key: string) => key }));

const { createRejectShake } = await import("../lib/motion");

/** Run what an effect would rerun when its sources change. */
const rerun = () => {
  for (const fn of effectRuns) fn();
};

test("a rejected field shakes once per rejection and clears when the shake is done", async () => {
  let rejections = 0;
  const shake = createRejectShake(() => rejections);
  // The first read is the starting point, not a rejection.
  expect(shake.plays()).toBe(0);
  expect(shake.playing()).toBe(false);
  rejections = 1;
  rerun();
  expect(shake.plays()).toBe(1);
  expect(shake.playing()).toBe(true);
  // A frame that reads the same rejection again does not play a second shake.
  rerun();
  expect(shake.plays()).toBe(1);
  await Promise.resolve();
  await Promise.resolve();
  expect(shake.playing()).toBe(false);
  rejections = 2;
  rerun();
  expect(shake.plays()).toBe(2);
});

test("less motion leaves a rejected field where it is", () => {
  reduceMotion = true;
  let rejections = 10;
  const shake = createRejectShake(() => rejections);
  rejections = 11;
  rerun();
  expect(shake.plays()).toBe(0);
  expect(shake.playing()).toBe(false);
  reduceMotion = false;
});
