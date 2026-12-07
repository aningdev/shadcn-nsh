import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";

import { defineTheme, type NshThemeFile } from "../schema";
import { controlHeights, controlSpacing } from "../terminal-metrics";
import { apple, material, nshGallery, shadcn, solidGlass, winui } from "../themes";

// Minimal reactive NSH mock installed before dynamically importing `../runtime/*`.
type Listener = () => void;
let currentFlush: Listener | null = null;

function makeSignal<T>(initial: T) {
  let value = initial;
  const listeners = new Set<Listener>();
  const getter = (() => {
    if (currentFlush) listeners.add(currentFlush);
    return value;
  }) as (() => T) & { set(next: T): void };
  getter.set = (next: T) => {
    if (Object.is(value, next)) return;
    value = next;
    for (const fn of [...listeners]) fn();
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

const colorSchemeSig = makeSignal<"light" | "dark">("light");
const reduceMotionSig = makeSignal(false);
const pixelRatioSig = makeSignal(2);
const shadersSig = makeSignal(true);
let activeThemeFile: NshThemeFile = nshGallery.theme;
const tokenCalls = new Map<string, number>();

await mock.module("nsh", () => ({
  platform: { os: "macos", desktop: true, idiom: "desktop" },
  colorScheme: () => colorSchemeSig(),
  reduceMotion: () => reduceMotionSig(),
  pixelRatio: () => pixelRatioSig(),
  shadersAvailable: () => shadersSig(),
  signal: <T>(initial: T) => makeSignal(initial),
  computed: <T>(fn: () => T) => makeComputed(fn),
  effect: (fn: () => void | (() => void)) => runEffect(fn),
  setTheme: (theme: NshThemeFile | null) => {
    activeThemeFile = theme ?? nshGallery.theme;
  },
  token: (name: string) => {
    tokenCalls.set(name, (tokenCalls.get(name) ?? 0) + 1);
    const mode = colorSchemeSig();
    if (name in activeThemeFile.cssVars.theme) {
      const raw = activeThemeFile.cssVars.theme[name];
      if (name.startsWith("radius")) return Number.parseFloat(raw ?? "0");
      return raw;
    }
    return activeThemeFile.cssVars[mode][name];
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
    out: (f: (t: number) => number) => f,
    in: (f: (t: number) => number) => f,
    inOut: (f: (t: number) => number) => f,
    cubic: (t: number) => t,
    bezier: () => (t: number) => t,
  },
}));

const stateMod = await import("../runtime/state");
const colorsMod = await import("../runtime/colors");
const surfacesMod = await import("../runtime/surfaces");
const controlsMod = await import("../runtime/controls");
const metricsMod = await import("../runtime/metrics");
const motionMod = await import("../runtime/motion");
const feedbackMod = await import("../runtime/feedback");

const { selectTheme } = stateMod;
const { alpha, colors, readToken, resolveColor, resolveTokenAliases } = colorsMod;
const {
  resolveEdge,
  surface,
  surfaceBody,
  surfaceHasEdgeLine,
  surfaceIsTranslucent,
  surfaceShadow,
} = surfacesMod;
const { control } = controlsMod;
const { snapStroke, stroke } = metricsMod;
const { follow, motion } = motionMod;
const { feedback } = feedbackMod;

describe("theme runtime caching, edge resolution, colors & controls", () => {
  beforeEach(() => {
    colorSchemeSig.set("light");
    reduceMotionSig.set(false);
    pixelRatioSig.set(2);
    selectTheme(null);
    tokenCalls.clear();
  });

  afterEach(() => {
    colorSchemeSig.set("light");
    reduceMotionSig.set(false);
    pixelRatioSig.set(2);
    selectTheme(null);
  });

  test("glass blur comes from the theme: shadcn clears the base's, solid-glass uses liquid-glass under GPU and CSS blur without GPU", () => {
    selectTheme(shadcn);
    expect(surface("glass").style.backdropFilter).toBeUndefined();

    selectTheme(solidGlass);
    colorSchemeSig.set("dark");
    expect(surface("glass").effect?.kind).toBe("liquid-glass");
    expect(surface("glass").style.backgroundColor).toBe("transparent");
    expect(surface("glass").style.backdropFilter).toBeUndefined();
    expect((surface("glass").effect!.uniforms.tint as readonly number[])[3]).toBeLessThan(0.2);

    shadersSig.set(false);
    expect(surface("glass").style.backdropFilter).toBe("blur(4px) saturate(140%)");
    shadersSig.set(true);
  });

  test("a stroke is one device pixel or a whole one: dense screens sharpen it, 1x keeps it visible", () => {
    // The build-time NSH Gallery states a whole point for both strokes.
    expect(stroke.hairline).toBe(1);
    expect(stroke.control).toBe(1);
    pixelRatioSig.set(3);
    expect(stroke.hairline).toBe(1);
    expect(stroke.control).toBe(1);

    // Apple's 0.5-point hairline is the thinnest a screen draws: exactly one device pixel, so it
    // thins on a dense screen and thickens on a 1x one.
    selectTheme(apple);
    expect(stroke.hairline).toBeCloseTo(1 / 3, 10);
    pixelRatioSig.set(2);
    expect(stroke.hairline).toBe(0.5);
    pixelRatioSig.set(1);
    expect(stroke.hairline).toBe(1);

    // A point value rounds to whole device pixels, never below one; a stated 0 stays off.
    expect(snapStroke(0)).toBe(0);
    expect(snapStroke(1.4)).toBe(1);
    expect(snapStroke(1.6)).toBe(2);
    expect(snapStroke(3)).toBe(3);
    pixelRatioSig.set(2);
    expect(snapStroke(0.5)).toBe(0.5);
    expect(snapStroke(1.4)).toBe(1.5);
    expect(snapStroke(1.6)).toBe(1.5);
  });

  test("feedback.hoverClass names the theme's hover fill for class-only nodes", () => {
    selectTheme(shadcn);
    const accent = resolveColor("accent")!;
    expect(feedback.hoverClass).toBe(`hover:bg-[color:${accent.replace(/\s+/g, "_")}]`);

    selectTheme(solidGlass);
    expect(feedback.hoverClass).toBe("hover:bg-[color:oklch(0.3_0.02_265_/_0.1)]");

    selectTheme(material);
    expect(feedback.hoverClass).toContain("hover:bg-[color:color-mix(");
    expect(feedback.hoverClass).toContain("8%");
  });

  test("surface, surfaceBody, surfaceShadow, surfaceHasEdgeLine and surfaceIsTranslucent hit cache and invalidate on theme/mode/motion change", () => {
    const c1 = surface("card");
    const c2 = surface("card");
    expect(c1).toBe(c2);

    const b1 = surfaceBody("card");
    const b2 = surfaceBody("card");
    expect(b1).toBe(b2);

    const s1 = surfaceShadow("raised");
    const s2 = surfaceShadow("raised");
    expect(s1).toBe(s2);

    expect(surfaceHasEdgeLine("raised")).toBe(false);
    expect(surfaceIsTranslucent("glass")).toBe(false);

    // Theme with edge lines (winui) and translucent glass (apple)
    selectTheme(winui);
    expect(surface("card")).not.toBe(c1);
    expect(surfaceBody("card")).not.toBe(b1);
    expect(surfaceHasEdgeLine("raised")).toBe(true);
    expect(surfaceHasEdgeLine("raised")).toBe(true);
    expect(surfaceShadow("raised")).toBe("none");
    expect(surfaceShadow("raised")).toBe("none");

    // Tier 4: apple's glass is native `glassEffect` on macOS, so no shader runs.
    selectTheme(apple);
    expect(surfaceIsTranslucent("glass")).toBe(true);
    expect(surfaceIsTranslucent("card")).toBe(false);
    expect(surface("glass").effect).toBeNull();
    expect(surface("glass").style.glassEffect).toBe("clear");

    // Tier 1: winui's acrylic uses a `sample: "none"` noise shader alongside host `backdropFilter`.
    selectTheme(winui);
    expect(surface("glass").effect?.kind).toBe("fluent-acrylic");
    expect(surface("glass").style.backdropFilter).toContain("blur(");
    // Tier 1: liquid-glass samples the backdrop in WGSL, so host `backgroundColor` is transparent and no `backdropFilter` is emitted.
    const liquidGlassTheme = defineTheme({
      extends: nshGallery.spec,
      id: "test-liquid-glass",
      label: "Test Liquid Glass",
      surfaces: {
        glass: {
          backdropFilter: null,
          material: { kind: "liquid-glass", variant: "regular" },
        },
      },
    });
    selectTheme(liquidGlassTheme);
    expect(surface("glass").effect?.kind).toBe("liquid-glass");
    expect(surface("glass").style.backgroundColor).toBe("transparent");
    expect(surface("glass").style.backdropFilter).toBeUndefined();
    selectTheme(winui);
    // Tier 3: no GPU, so a CSS blur over a fill at the material's fallback opacity.
    shadersSig.set(false);
    expect(surface("glass").effect).toBeNull();
    expect(surface("glass").style.backdropFilter).toContain("blur(");
    expect(String(surface("glass").style.backgroundColor)).toMatch(/^rgba\(/);
    shadersSig.set(true);
    selectTheme(apple);

    // Appearance change invalidates memo tables
    const appleLightCard = surface("card");
    const appleLightShadow = surfaceShadow("raised");
    colorSchemeSig.set("dark");
    expect(surface("card")).not.toBe(appleLightCard);
    expect(surfaceShadow("raised")).not.toBe(appleLightShadow);

    // Reduced motion change invalidates memo tables; a glass shader stays but holds still (tier 2)
    selectTheme(winui);
    const lit = surface("glass");
    reduceMotionSig.set(true);
    expect(surface("glass")).not.toBe(lit);
    expect(surface("glass").effect?.kind).toBe("fluent-acrylic");
    expect(motion.transition("opacity", "fast")).toEqual({ transitionProperty: "none" });

    // Surface with shadow: undefined caches the undefined result via Map.has
    const unshadowed = {
      ...nshGallery,
      id: "unshadowed",
      spec: {
        ...nshGallery.spec,
        surfaces: {
          ...nshGallery.spec.surfaces,
          card: { background: "card" as const },
        },
      },
    };
    selectTheme(unshadowed);
    tokenCalls.clear();
    expect(surfaceShadow("card")).toBeUndefined();
    const afterFirstRead = tokenCalls.get("card") ?? 0;
    expect(afterFirstRead).toBe(1);
    expect(surfaceShadow("card")).toBeUndefined();
    expect(tokenCalls.get("card")).toBe(afterFirstRead);
  });

  test("resolveEdge with border: null returns transparent rather than falling back to colors.border", () => {
    const borderless = defineTheme({
      id: "borderless-probe",
      label: "Borderless Probe",
      extends: nshGallery.spec,
      surfaces: {
        raised: { border: null, light: { border: null }, dark: { border: null } },
        card: {
          border: null,
          light: { border: null },
          dark: { border: null },
          borderBottom: "line",
        },
      },
      controls: {
        button: {
          outline: { edge: { surface: "raised" } },
          secondary: { edge: { surface: "raised" } },
        },
      },
    });

    selectTheme(borderless);
    expect(resolveEdge({ surface: "raised" })).toEqual({ borderColor: "transparent" });
    expect(resolveEdge({ surface: "card" })).toEqual({
      borderColor: "transparent",
      borderBottomColor: colors.line,
    });

    const btn = control("button");
    expect(btn.outlineEdge).toBe("transparent");
    expect(btn.outline.edge.borderColor).toBe("transparent");
    expect(btn.secondary.style.borderColor).toBe("transparent");
  });

  test("relativeAlpha handles oklch(...) tokens via alpha() and routes alias/color reads through readToken cache", () => {
    selectTheme(shadcn);
    tokenCalls.clear();

    const primaryVal = readToken("primary") as string;
    expect(primaryVal.startsWith("oklch(")).toBe(true);
    expect(tokenCalls.get("primary")).toBe(1);

    // Relative alpha on an oklch() token produces color-mix(...) instead of broken hex slicing
    expect(resolveColor("oklch(from {primary} l c h / 0.25)")).toBe(alpha(primaryVal, 0.25));
    expect(resolveColor("oklch(from {primary} l c h / 1.5)")).toBe(alpha(primaryVal, 1));
    expect(
      resolveTokenAliases("linear-gradient(180deg, oklch(from {primary} l c h / 0.4), {primary})"),
    ).toBe(`linear-gradient(180deg, ${alpha(primaryVal, 0.4)}, ${primaryVal})`);

    // Repeated direct token colors hit m.tokens without extra NSH token() calls
    expect(resolveColor("primary")).toBe(primaryVal);
    expect(resolveColor({ color: "primary", alpha: 0.5 })).toBe(alpha(primaryVal, 0.5));
    expect(colors.primary).toBe(primaryVal);
    expect(tokenCalls.get("primary")).toBe(1);

    // var(--name) alias also routes through readToken cache
    expect(resolveTokenAliases("var(--primary)")).toBe(primaryVal);
    expect(tokenCalls.get("primary")).toBe(1);
  });

  test("control('switch').knobStyle(true/false) returns precomputed stable references per epoch", () => {
    const sw = control("switch");
    const off1 = sw.knobStyle(false);
    const off2 = sw.knobStyle(false);
    const on1 = sw.knobStyle(true);
    const on2 = sw.knobStyle(true);

    expect(off1).toBe(off2);
    expect(on1).toBe(on2);
    expect(off1.backgroundImage).toContain("linear-gradient");
    expect(on1.backgroundImage).toBe("none");

    // Theme with checkedBackground/checkedBorder returns distinct precomputed off/on styles
    selectTheme(winui);
    const winSw = control("switch");
    expect(winSw.knobStyle(false)).toBe(winSw.knobStyle(false));
    expect(winSw.knobStyle(true)).toBe(winSw.knobStyle(true));
    expect(winSw.knobStyle(false)).not.toBe(off1);
    expect(winSw.knobStyle(false).backgroundColor).not.toBe(winSw.knobStyle(true).backgroundColor);
  });

  test("follow() evaluates target() only once before entering effect()", () => {
    const count = makeSignal(1);
    let reads = 0;
    const anim = follow(() => {
      reads += 1;
      return count();
    }, motion.fast);

    // 1 initial read before effect() + 1 read inside initial effect() run = 2 total (not 3)
    expect(reads).toBe(2);
    expect(anim.value).toBe(1);

    count.set(5);
    expect(reads).toBe(3);
    expect(anim.value).toBe(5);
  });

  test("terminal metrics return stable frozen cached objects", () => {
    const h1 = controlHeights(true, { sm: 24, md: 32, lg: 40 }, 16);
    const h2 = controlHeights(true, { sm: 20, md: 28, lg: 36 }, 16);
    expect(h1).toBe(h2);
    expect(h1).toEqual({ sm: 16, md: 16, lg: 16 });
    expect(Object.isFrozen(h1)).toBe(true);

    const s1 = controlSpacing(true, { padding: 10, gap: 6 }, 8);
    const s2 = controlSpacing(true, { padding: 12, gap: 4 }, 8);
    expect(s1).toBe(s2);
    expect(s1).toEqual({ padding: 8, gap: 8 });
    expect(Object.isFrozen(s1)).toBe(true);
  });
});
