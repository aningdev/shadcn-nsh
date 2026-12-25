/** The reactive NSH mock the theme's runtime tests share. */
import { mock } from "bun:test";

import type { AppTheme, NshThemeFile } from "../spec";
import { nshGallery } from "../themes";

type Listener = () => void;
let currentFlush: Listener | null = null;

export function makeSignal<T>(initial: T) {
  let value = initial;
  const listeners = new Set<Listener>();
  const getter = (() => {
    if (currentFlush) listeners.add(currentFlush);
    return value;
  }) as (() => T) & { set(next: T): void };
  getter.set = (next: T) => {
    if (Object.is(value, next)) return;
    value = next;
    for (const fn of Array.from(listeners)) fn();
  };
  return getter;
}

function makeComputed<T>(fn: () => T): () => T {
  let dirty = true;
  let cached: T;
  const markDirty = () => {
    dirty = true;
  };
  return () => {
    if (dirty) {
      const prev = currentFlush;
      currentFlush = markDirty;
      try {
        cached = fn();
        dirty = false;
      } finally {
        currentFlush = prev;
      }
    }
    return cached;
  };
}

function runEffect(fn: () => void | (() => void)): void {
  let cleanup: void | (() => void);
  const run = () => {
    if (typeof cleanup === "function") cleanup();
    const prev = currentFlush;
    currentFlush = run;
    try {
      cleanup = fn();
    } finally {
      currentFlush = prev;
    }
  };
  run();
}

export const signals = {
  colorScheme: makeSignal<"light" | "dark">("light"),
  reduceMotion: makeSignal(false),
  pixelRatio: makeSignal(2),
  shaders: makeSignal(true),
  accentColor: makeSignal<string | null>(null),
};

export const platformMock = {
  os: "macos",
  desktop: true,
  idiom: "desktop",
  version: "26.0",
};

let activeThemeFile: NshThemeFile = nshGallery.theme;
/** The theme file the runtime reads its tokens from (NSH's setTheme). */
export const themeFile = () => activeThemeFile;
/** How many times each token was read. */
export const tokenCalls = new Map<string, number>();

const parseNumeric = (name: string, raw: unknown) => {
  if (typeof raw !== "string") return raw;
  if (name.startsWith("radius")) return Number.parseFloat(raw);
  if (/^-?(?:\d+\.?\d*|\.\d+)(?:px)?$/.test(raw)) return Number.parseFloat(raw);
  return raw;
};

/** Install the `nsh` mock before importing any `../runtime/*` module. */
export async function installNshMock(options: { desktop: boolean; idiom: string }): Promise<void> {
  platformMock.desktop = options.desktop;
  platformMock.idiom = options.idiom;
  await mock.module("nsh", () => ({
    platform: platformMock,
    colorScheme: () => signals.colorScheme(),
    reduceMotion: () => signals.reduceMotion(),
    pixelRatio: () => signals.pixelRatio(),
    shadersAvailable: () => signals.shaders(),
    accentColor: () => signals.accentColor(),
    horizontalSizeClass: () => "regular",
    context: (initial: unknown) => () => initial,
    untracked: (fn: () => unknown) => fn(),
    split: (props: Record<string, unknown>, keys: string[]) => [
      Object.fromEntries(keys.map((key) => [key, props[key]])),
      Object.fromEntries(Object.entries(props).filter(([key]) => !keys.includes(key))),
    ],
    View: () => null,
    Text: () => null,
    createMotion: () => ({}),
    signal: <T>(initial: T) => makeSignal(initial),
    computed: <T>(fn: () => T) => makeComputed(fn),
    effect: (fn: () => void | (() => void)) => runEffect(fn),
    setTheme: (theme: NshThemeFile | null) => {
      activeThemeFile = theme ?? nshGallery.theme;
    },
    token: (name: string) => {
      tokenCalls.set(name, (tokenCalls.get(name) ?? 0) + 1);
      if (name in activeThemeFile.cssVars.theme) {
        return parseNumeric(name, activeThemeFile.cssVars.theme[name]);
      }
      return activeThemeFile.cssVars[signals.colorScheme()][name];
    },
    createAnimatedValue: (initial = 0) => {
      let val = initial;
      return {
        get value() {
          return val;
        },
        set(next: number) {
          val = next;
        },
        timing(to: number) {
          val = to;
          return Promise.resolve({ finished: true });
        },
        spring(to: number) {
          val = to;
          return Promise.resolve({ finished: true });
        },
      };
    },
    Easing: {
      linear: (t: number) => t,
      out: (f: (t: number) => number) => f,
      in: (f: (t: number) => number) => f,
      inOut: (f: (t: number) => number) => f,
      cubic: (t: number) => t,
      bezier: () => (t: number) => t,
    },
  }));
}

/** A theme whose compiled tokens differ from its spec, for override tests. */
export function themeWithVars(base: AppTheme, vars: Record<string, string | undefined>): AppTheme {
  const themeVars = { ...base.theme.cssVars.theme } as Record<string, string>;
  for (const [key, value] of Object.entries(vars)) {
    if (value === undefined) delete themeVars[key];
    else themeVars[key] = value;
  }
  return {
    ...base,
    theme: { ...base.theme, cssVars: { ...base.theme.cssVars, theme: themeVars } },
  };
}
