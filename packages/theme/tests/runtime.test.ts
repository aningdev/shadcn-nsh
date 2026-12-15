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
/** The `theme.json` the runtime reads its tokens from (`setTheme`, mocked below). */
let activeThemeFile: NshThemeFile = nshGallery.theme;
const tokenCalls = new Map<string, number>();

const platformMock = { os: "macos", desktop: true, idiom: "desktop", version: "26.0" };

await mock.module("nsh", () => ({
  platform: platformMock,
  colorScheme: () => colorSchemeSig(),
  reduceMotion: () => reduceMotionSig(),
  pixelRatio: () => pixelRatioSig(),
  shadersAvailable: () => shadersSig(),
  signal: <T>(initial: T) => makeSignal(initial),
  computed: <T>(fn: () => T) => makeComputed(fn),
  effect: (fn: () => void | (() => void)) => runEffect(fn),
  setTheme: (theme: NshThemeFile | null) => {
    // A test may hand the runtime a file of its own (one written before the paired foregrounds).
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

const { backdropAvailable, selectTheme } = stateMod;
const { alpha, colors, pairedInk, readToken, resolveColor, resolveTokenAliases, tints } = colorsMod;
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

/** The backdrop blur a surface draws: on its style, or on its own layer when the blur is exact. */
const blurOf = (look: ReturnType<typeof surface>): string | undefined =>
  (look.style.backdropFilter ?? look.backdrop?.backdropFilter) as string | undefined;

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
    // The optics run over the host's CSS channels: the backdrop blur and fill stay on the view.
    expect(surface("glass").effect?.kind).toBe("optics");
    expect(blurOf(surface("glass"))).toContain("blur(");
    expect(surface("glass").style.backgroundColor).not.toBe("transparent");
    expect((surface("glass").effect!.uniforms.tint as readonly number[])[3]).toBeLessThan(0.2);

    shadersSig.set(false);
    expect(surface("glass").effect).toBeNull();
    expect(blurOf(surface("glass"))).toContain("blur(");
    shadersSig.set(true);
  });

  const materialTheme = (
    material: Parameters<typeof defineTheme>[0]["surfaces"] extends infer S ? S : never,
  ) =>
    defineTheme({
      extends: nshGallery.spec,
      id: "test-material-channels",
      label: "Test Material Channels",
      surfaces: material,
    });

  test("optics runs over the host's CSS channels and takes the sheen's place while it runs", () => {
    const sheened = materialTheme({
      glass: {
        backdropFilter: null,
        material: {
          preset: "liquid-glass/regular",
          sheen: [{ y: 1, blur: 0, color: "border" }],
        },
      },
    });
    selectTheme(sheened);
    const live = surface("glass");
    expect(live.effect?.kind).toBe("optics");
    expect(blurOf(live)).toContain("blur(");
    expect(String(live.style.backgroundColor)).toMatch(/^rgba\(/);
    const insets = (s: unknown) => (JSON.stringify(s ?? "").match(/inset/g) ?? []).length;
    const liveInsets = insets(live.style.boxShadow);

    // Without the GPU the optics are gone and the sheen is drawn again.
    shadersSig.set(false);
    const calm = surface("glass");
    expect(calm.effect).toBeNull();
    expect(insets(calm.style.boxShadow)).toBe(liveInsets + 1);
    shadersSig.set(true);
  });

  test("optics runs only on a solid translucent fill: a gradient fill draws no refraction", () => {
    selectTheme(
      materialTheme({
        glass: {
          backdropFilter: null,
          material: {
            preset: "liquid-glass/regular",
            fill: [{ type: "linear", stops: [{ color: "primary" }, { color: "transparent" }] }],
          },
        },
      }),
    );
    expect(surface("glass").effect).toBeNull();
    expect(surface("glass").style.backgroundImage).toContain("linear-gradient(");
  });

  test("mica is the plain role fill: no gradient wash, no shader, no backdrop blur", () => {
    selectTheme(materialTheme({ chrome: { backdropFilter: null, material: "fluent-mica/base" } }));
    const chrome = surface("chrome");
    expect(chrome.style.backgroundImage).toBeUndefined();
    expect(chrome.style.backdropFilter).toBeUndefined();
    expect(chrome.effect).toBeNull();
  });

  test("a system preset hands the view to the platform, keeps its fill, and falls back opaque on Android", () => {
    const alphaOf = (css: unknown) => Number(/,\s*([\d.]+)\)$/.exec(String(css))![1]);
    const system = () =>
      materialTheme({
        overlay: {
          background: { color: "background", alpha: 0.3 },
          material: "system/menu",
        },
      });
    try {
      platformMock.os = "macos";
      platformMock.version = "26.0";
      selectTheme(materialTheme({ overlay: { background: { color: "background", alpha: 0.3 } } }));
      const plainFill = surface("overlay").style.backgroundColor;
      selectTheme(null);
      selectTheme(system());
      const menu = surface("overlay");
      expect(menu.material?.nativeOn).toEqual(["ios", "macos", "windows"]);
      expect(menu.platformProps.ios).toEqual({ backdropMaterial: "regular" });
      expect(menu.platformProps.macos?.backdrop.material).toBe("menu");
      expect(menu.platformProps.windows).toEqual({ backdrop: { material: "blur" } });
      expect(menu.platformProps.android).toEqual({ elevation: 3 });
      // Native: the layer's own translucent fill stays, the platform draws the material.
      expect(menu.style.backgroundColor).toBe(plainFill);
      expect(menu.style.glassEffect).toBeUndefined();

      platformMock.os = "android";
      platformMock.version = "33";
      selectTheme(null);
      selectTheme(system());
      const android = surface("overlay");
      expect(android.platformProps.android).toEqual({ elevation: 3 });
      // Android takes the elevation and the opaque fallback, not a CSS blur standing in.
      expect(android.style.backdropFilter).toBeUndefined();
      expect(alphaOf(android.style.backgroundColor)).toBe(1);

      // The web draws a translucent system menu as a CSS blur and tint, not an opaque fallback.
      platformMock.os = "web";
      selectTheme(null);
      selectTheme(system());
      const web = surface("overlay");
      expect(blurOf(web)).toContain("blur(");
      expect(alphaOf(web.style.backgroundColor)).toBeLessThan(1);

      // Other presets keep their CSS stand-in on Android.
      platformMock.os = "android";
      selectTheme(null);
      selectTheme(
        materialTheme({
          overlay: { background: { color: "background", alpha: 0.3 }, material: "frosted" },
        }),
      );
      expect(blurOf(surface("overlay"))).toContain("blur(");

      platformMock.os = "macos";
      platformMock.version = "15.6";
      selectTheme(null);
      selectTheme(
        materialTheme({
          glass: { background: { color: "popover", alpha: 0.6 }, material: "system/glass" },
        }),
      );
      const old = surface("glass");
      expect(old.style.glassEffect).toBeUndefined();
      expect(old.platformProps.macos?.backdrop.material).toBe("popover");
      platformMock.version = "26.0";
      selectTheme(null);
      selectTheme(
        materialTheme({
          glass: { background: { color: "popover", alpha: 0.6 }, material: "system/glass" },
        }),
      );
      expect(surface("glass").style.glassEffect).toBe("regular");
      expect(surface("glass").platformProps.macos).toBeUndefined();

      // iOS takes the glass on 26+ and the UIKit material before it.
      platformMock.os = "ios";
      platformMock.version = "26.0";
      selectTheme(null);
      selectTheme(
        materialTheme({
          glass: { background: { color: "popover", alpha: 0.6 }, material: "system/glass" },
        }),
      );
      expect(surface("glass").style.glassEffect).toBe("regular");
      expect(surface("glass").platformProps.ios).toBeUndefined();
      platformMock.version = "18.6";
      selectTheme(null);
      selectTheme(
        materialTheme({
          glass: { background: { color: "popover", alpha: 0.6 }, material: "system/glass" },
        }),
      );
      expect(surface("glass").style.glassEffect).toBeUndefined();
      expect(surface("glass").platformProps.ios).toEqual({ backdropMaterial: "regular" });
    } finally {
      platformMock.os = "macos";
      platformMock.version = "26.0";
    }
  });

  test("backdropAvailable splits the fallbacks: a blurring OS keeps its CSS blur, Android and unknown OSes raise the fill", () => {
    for (const os of ["ios", "macos", "windows", "linux", "web"])
      expect(backdropAvailable(os)).toBe(true);
    for (const os of ["plan9", ""]) expect(backdropAvailable(os)).toBe(false);
    // Android blurs from API 31 (Android 12); below it, or headless ("0"), the fill is raised.
    for (const api of ["31", "37"]) expect(backdropAvailable("android", api)).toBe(true);
    for (const api of ["30", "0", ""]) expect(backdropAvailable("android", api)).toBe(false);

    selectTheme(
      materialTheme({
        overlay: {
          backdropFilter: null,
          background: { color: "background", alpha: 0.3 },
          material: { preset: "fluent-acrylic/regular", fallbackOpacity: 0.9, tintAlpha: 0.3 },
        },
      }),
    );
    const alphaOf = (css: unknown) => Number(/,\s*([\d.]+)\)$/.exec(String(css))![1]);
    try {
      // No GPU, blur available: the CSS preset at its tint alpha.
      shadersSig.set(false);
      const blurred = surface("overlay");
      expect(blurred.style.backdropFilter).toContain("blur(");
      expect(alphaOf(blurred.style.backgroundColor)).toBeLessThan(0.5);

      // No GPU, cannot blur: no filter, the fill at the fallback opacity.
      platformMock.os = "android";
      selectTheme(null);
      selectTheme(
        materialTheme({
          overlay: {
            backdropFilter: null,
            background: { color: "background", alpha: 0.3 },
            material: { preset: "fluent-acrylic/regular", fallbackOpacity: 0.9, tintAlpha: 0.3 },
          },
        }),
      );
      const flat = surface("overlay");
      expect(flat.style.backdropFilter).toBeUndefined();
      expect(alphaOf(flat.style.backgroundColor)).toBeGreaterThanOrEqual(0.9);
      // The GPU path on such an OS still has no filter; the grain shader runs over the raised fill.
      shadersSig.set(true);
      expect(surface("overlay").style.backdropFilter).toBeUndefined();
    } finally {
      platformMock.os = "macos";
      shadersSig.set(true);
    }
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

    // Tier 4: apple's glass is the system glass on macOS, so no shader runs.
    selectTheme(apple);
    expect(surfaceIsTranslucent("glass")).toBe(true);
    expect(surfaceIsTranslucent("card")).toBe(false);
    expect(surface("glass").effect).toBeNull();
    expect(surface("glass").style.glassEffect).toBe("regular");

    // Tier 1: winui's acrylic runs the grain shader alongside the host `backdropFilter`.
    selectTheme(winui);
    expect(surface("glass").effect?.kind).toBe("grain");
    expect(surface("glass").style.backdropFilter).toContain("blur(");
    // Tier 1: optics refract the backdrop in WGSL over the host's own blur and fill.
    const liquidGlassTheme = defineTheme({
      extends: nshGallery.spec,
      id: "test-liquid-glass",
      label: "Test Liquid Glass",
      surfaces: {
        glass: {
          backdropFilter: null,
          material: "liquid-glass/regular",
        },
      },
    });
    selectTheme(liquidGlassTheme);
    expect(surface("glass").effect?.kind).toBe("optics");
    expect(blurOf(surface("glass"))).toContain("blur(");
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
    expect(surface("glass").effect?.kind).toBe("grain");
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

  test("control('switch').thumbStyle(true/false) returns precomputed stable references per epoch", () => {
    const sw = control("switch");
    const off1 = sw.thumbStyle(false);
    const off2 = sw.thumbStyle(false);
    const on1 = sw.thumbStyle(true);
    const on2 = sw.thumbStyle(true);

    expect(off1).toBe(off2);
    expect(on1).toBe(on2);
    expect(off1.backgroundImage).toContain("linear-gradient");
    expect(on1.backgroundImage).toBe("none");

    // A theme with `thumb.checked.face` / `.edge` returns distinct precomputed off/on styles
    selectTheme(winui);
    const winSw = control("switch");
    expect(winSw.thumbStyle(false)).toBe(winSw.thumbStyle(false));
    expect(winSw.thumbStyle(true)).toBe(winSw.thumbStyle(true));
    expect(winSw.thumbStyle(false)).not.toBe(off1);
    expect(winSw.thumbStyle(false).backgroundColor).not.toBe(
      winSw.thumbStyle(true).backgroundColor,
    );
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

  test("a decorative material paints its fill, edge, sheen and ink over the role", () => {
    const smoked = surface("card", { material: "smoked" });
    expect(smoked.style.backgroundColor).toMatch(/^rgba\(20, 20, 20, 0\.4/);
    expect(smoked.style.borderColor).toBe("#FFFFFF24");
    expect(smoked.style.borderWidth).toBe(stroke.hairline);
    expect(smoked.ink).toBe("#F5F5F5");
    // The role keeps its own shadow; the material only replaces what it states. An exact blur is
    // masked, and a mask clips what its view draws, the outer shadow too, so the blur and the mask
    // are a layer of their own (`backdrop`) and the surface itself keeps the shadow.
    expect(surface("card").style.boxShadow).toBeDefined();
    expect(String(smoked.style.boxShadow)).toContain(String(surface("card").style.boxShadow));
    expect(smoked.style.backdropFilter).toBeUndefined();
    expect(smoked.style.maskImage).toBeUndefined();
    expect(smoked.backdrop).toEqual({
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: "none",
      backdropFilter: "blur(16px) saturate(120%)",
      maskImage: "linear-gradient(black, black)",
    });
    // A role with no exact blur has no backdrop layer.
    expect(surface("card").backdrop).toBeUndefined();
    expect(surface("card", { material: "smoked" })).toBe(smoked);

    const clear = surface("card", { material: "clear" });
    expect(clear.style.boxShadow).toContain("inset 0 1px 0 #FFFFFF");
    expect(clear.ink).toBe(surface("card").ink);
  });

  test("a following preset has a value per mode; a fixed one ignores the mode", () => {
    const light = surface("card", { material: "frosted" }).style.backgroundColor;
    const lightSmoked = surface("card", { material: "smoked" }).style.backgroundColor;
    colorSchemeSig.set("dark");
    const dark = surface("card", { material: "frosted" }).style.backgroundColor;
    expect(light).not.toBe(dark);
    expect(surface("card", { material: "smoked" }).style.backgroundColor).toBe(lightSmoked);
  });

  test("gradient presets paint backgroundImage, repeating layers included", () => {
    const pearl = surface("card", { material: "pearl" });
    expect(pearl.style.backgroundImage).toContain("linear-gradient(140deg, #FFFFFFA6");
    expect(pearl.style.backgroundImage).toContain("#ECE8F459 45%");
    expect(pearl.ink).toBe("#1A1A1A");
    // tintAlpha 0: the gradient is the whole fill, the role's background does not tint it.
    expect(pearl.style.backgroundColor).toMatch(/, 0\)$/);

    const aluminium = surface("card", { material: "aluminium" });
    expect(aluminium.style.backgroundImage).toContain(
      "repeating-linear-gradient(90deg, #FFFFFF14 0 1px, transparent 1px 3px)",
    );
    expect(aluminium.style.backgroundImage).toContain("linear-gradient(180deg, #D9D9D6");
    // An opaque metal draws no blur.
    expect(aluminium.style.backdropFilter).toBeUndefined();
  });

  test("where the OS cannot blur a decorative fill is raised to its fallbackOpacity", () => {
    platformMock.os = "android";
    try {
      selectTheme(null);
      const frosted = surface("card", { material: "frosted" });
      expect(frosted.style.backdropFilter).toBeUndefined();
      expect(frosted.style.backgroundColor).toMatch(/, 0\.7\)$/);
    } finally {
      platformMock.os = "macos";
    }
  });
});

/**
 * The paired foregrounds: every face names the ink its content takes, and a component reads it where
 * it draws (`surface(role).ink`, `control("list").highlightInk`, `control("button").secondary.ink`)
 * instead of putting the text's ink on a fill that belongs to another pair.
 */
describe("paired foregrounds", () => {
  beforeEach(() => {
    colorSchemeSig.set("light");
    selectTheme(null);
  });

  afterEach(() => {
    colorSchemeSig.set("light");
    selectTheme(null);
  });

  test("a face carries the ink its theme names for it, and a role that names none the text's", () => {
    /** A role's ink as the theme draws it. */
    const ink = (role: string) => resolveColor(role) ?? "";
    for (const theme of [null, shadcn, apple, winui, material, solidGlass] as const) {
      selectTheme(theme);
      const name = theme?.id ?? "nsh-gallery";
      expect({ name, card: colors.cardForeground }).toEqual({
        name,
        card: activeThemeFile.cssVars.light["card-foreground"],
      });
      expect({ name, popover: colors.popoverForeground }).toEqual({
        name,
        popover: activeThemeFile.cssVars.light["popover-foreground"],
      });
      // The card and the overlay name their pair; the roles that name none keep the text's.
      expect({ name, ink: surface("card").ink }).toEqual({ name, ink: ink(colors.cardForeground) });
      expect({ name, ink: surfaceBody("card").ink }).toEqual({
        name,
        ink: ink(colors.cardForeground),
      });
      expect({ name, ink: surface("overlay").ink }).toEqual({
        name,
        ink: ink(colors.popoverForeground),
      });
      expect({ name, ink: surface("raised").ink }).toEqual({ name, ink: ink(colors.foreground) });
      expect({ name, ink: surface("modal").ink }).toEqual({ name, ink: ink(colors.foreground) });
    }
  });

  test("a material's own ink still wins over the role's pair", () => {
    selectTheme(solidGlass);
    expect(surface("card", { material: "smoked" }).ink).toBe("#F5F5F5");
    expect(surface("card").ink).toBe(resolveColor(colors.cardForeground) ?? "");
  });

  test("an app theme.json written before the pairs falls back to the text ink", () => {
    const file = nshGallery.theme;
    const pairKeys = [
      "card-foreground",
      "popover-foreground",
      "secondary-foreground",
      "accent-foreground",
    ];
    const strip = (vars: Record<string, string>) =>
      Object.fromEntries(Object.entries(vars).filter(([key]) => !pairKeys.includes(key)));
    selectTheme({
      id: "no-pairs",
      label: "No pairs",
      spec: nshGallery.spec,
      theme: {
        ...file,
        cssVars: {
          theme: file.cssVars.theme,
          light: strip(file.cssVars.light),
          dark: strip(file.cssVars.dark),
        },
      },
    });
    expect(colors.cardForeground).toBe(colors.foreground);
    expect(colors.accentForeground).toBe(colors.foreground);
    expect(surface("card").ink).toBe(colors.foreground);
    expect(surface("overlay").ink).toBe(colors.foreground);
  });

  test("the ink of a fill is its pair, and only while the fill is that colour", () => {
    selectTheme(null);
    expect(pairedInk(colors.accent, "accent")).toBe(colors.accentForeground);
    expect(pairedInk(colors.secondary, "secondary")).toBe(colors.secondaryForeground);
    // A tint of a colour is not the colour: its text keeps the text's ink.
    expect(pairedInk(tints.primary, "accent")).toBeUndefined();
    expect(pairedInk(undefined, "accent")).toBeUndefined();
    // Two tokens that paint the same fill pair the same ink: a theme aliases `muted` to `secondary`.
    expect(pairedInk(colors.secondary, "accent")).toBeUndefined();
    selectTheme(shadcn);
    expect(resolveColor(colors.muted)).toBe(resolveColor(colors.secondary));
    expect(pairedInk(colors.muted, "secondary")).toBe(colors.secondaryForeground);
    selectTheme(nshGallery);
    expect(pairedInk(colors.muted, "secondary")).toBeUndefined();
  });

  test("a list's highlight and selected fills name the ink of their fills", () => {
    // A fill that is `accent` states its pair; a tint or a wash of another colour does not.
    selectTheme(shadcn);
    expect(control("list").highlightInk).toBe(colors.accentForeground);
    expect(control("list").selectedInk).toBe(colors.foreground);
    selectTheme(material);
    expect(control("list").highlightInk).toBe(colors.foreground);
    expect(control("list").selectedInk).toBe(colors.foreground);
    for (const theme of [null, apple, winui, solidGlass] as const) {
      selectTheme(theme);
      const highlightInk = theme?.id === "winui" ? colors.foreground : colors.accentForeground;
      expect({ theme: theme?.id ?? "nsh-gallery", ink: control("list").highlightInk }).toEqual({
        theme: theme?.id ?? "nsh-gallery",
        ink: highlightInk,
      });
      expect({ theme: theme?.id ?? "nsh-gallery", ink: control("list").selectedInk }).toEqual({
        theme: theme?.id ?? "nsh-gallery",
        ink: colors.foreground,
      });
    }
  });

  test("list selected differs from transient highlight in every theme and appearance", () => {
    for (const theme of [null, shadcn, apple, material, winui, solidGlass] as const) {
      selectTheme(theme);
      for (const mode of ["light", "dark"] as const) {
        colorSchemeSig.set(mode);
        expect({
          theme: theme?.id ?? "nsh-gallery",
          mode,
          same: control("list").fillClass === control("list").selectedFillClass,
        }).toEqual({ theme: theme?.id ?? "nsh-gallery", mode, same: false });
      }
    }
  });

  test("a secondary button's content takes its face's ink", () => {
    // NSH Gallery lifts the face as the raised surface; Material and Solid Glass fill with `secondary`.
    selectTheme(null);
    expect(control("button").secondary.face?.kind).toBe("surface");
    expect(control("button").secondary.ink).toBe(surface("raised").ink);
    for (const theme of [material, solidGlass] as const) {
      selectTheme(theme);
      expect({ theme: theme.id, ink: control("button").secondary.ink }).toEqual({
        theme: theme.id,
        ink: colors.secondaryForeground,
      });
    }
  });
});

/**
 * Every theme's resolved controls and surfaces, light and dark, held as a snapshot: the contract's
 * restructuring moves values between paths, and what a component reads must not move with them.
 * A change here is a change of look; update the snapshot only for one meant.
 */
describe("resolved looks stay put", () => {
  const themes = { nshGallery, shadcn, apple, winui, material, solidGlass };
  const controlNames = [
    "button",
    "badge",
    "field",
    "choice",
    "dot",
    "switch",
    "track",
    "slider",
    "progress",
    "spinner",
    "popup",
    "list",
    "tabs",
    "toolbar",
    "well",
  ] as const;
  const surfaceRoles = [
    "card",
    "chrome",
    "raised",
    "inset",
    "overlay",
    "modal",
    "hint",
    "glass",
    "primary",
  ] as const;
  const ARGS: unknown[][] = [[], [true], [false], ["sm"], ["default"], ["lg"]];

  /** A plain copy of a resolved value: a function is recorded by what it returns for the usual arguments. */
  function plain(value: unknown, depth = 0): unknown {
    if (depth > 8) return "…";
    if (typeof value === "function") {
      const out: Record<string, unknown> = {};
      for (const args of ARGS) {
        try {
          out[JSON.stringify(args)] = plain(
            (value as (...a: unknown[]) => unknown)(...args),
            depth + 1,
          );
        } catch {
          // An argument the function does not take.
        }
      }
      return { fn: out };
    }
    // A shader's source is recorded by its length and a hash: a change still shows, its text does not.
    if (typeof value === "string" && value.includes("\n")) {
      let hash = 0;
      for (let i = 0; i < value.length; i++) hash = (hash * 31 + value.charCodeAt(i)) | 0;
      return `source(${value.length}, ${hash})`;
    }
    if (Array.isArray(value)) return value.map((v) => plain(v, depth + 1));
    if (value && typeof value === "object") {
      const out: Record<string, unknown> = {};
      for (const key of Object.keys(value).sort())
        out[key] = plain((value as Record<string, unknown>)[key], depth + 1);
      return out;
    }
    return value;
  }

  for (const [name, theme] of Object.entries(themes)) {
    for (const mode of ["light", "dark"] as const) {
      test(`${name} ${mode}`, () => {
        colorSchemeSig.set(mode);
        selectTheme(theme);
        const controls = Object.fromEntries(controlNames.map((c) => [c, plain(control(c))]));
        const surfaces = Object.fromEntries(surfaceRoles.map((r) => [r, plain(surface(r))]));
        expect({ controls, surfaces }).toMatchSnapshot();
      });
    }
  }
});
