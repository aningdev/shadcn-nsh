import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";

import { resolveMaterialPreset } from "../material-resolve";
import { parseOklchValue } from "../relative-color";
import { defineTheme, type NshThemeFile } from "../schema";
import { controlHeights, controlSpacing } from "../terminal-metrics";
import { apple, material, nshGallery, shadcn, winui } from "../themes";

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
const accentColorSig = makeSignal<string | null>(null);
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
  accentColor: () => accentColorSig(),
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
const layersMod = await import("../runtime/layers");
const surfacesMod = await import("../runtime/surfaces");
const controlsMod = await import("../runtime/controls");
const metricsMod = await import("../runtime/metrics");
const motionMod = await import("../runtime/motion");
const feedbackMod = await import("../runtime/feedback");

const { selectTheme } = stateMod;
const {
  alpha,
  colors,
  identityColor,
  pairedInk,
  readToken,
  resolveColor,
  resolveTokenAliases,
  tints,
} = colorsMod;
const { LAYERS } = layersMod;
const {
  fillStyle,
  layerSurface,
  layerSurfaceBody,
  materialMode,
  resolveEdge,
  resolveFill,
  controlFace,
  controlFaceHasEdgeLine,
  controlFaceShadow,
  surface,
  surfaceBody,
  surfaceIsTranslucent,
  surfaceShadow,
  windowContentSurface,
} = surfacesMod;
const { control } = controlsMod;
const { snapStroke, stroke } = metricsMod;
const { follow, motion } = motionMod;
const { feedback } = feedbackMod;

/** The backdrop blur a surface draws: its plain `backdropFilter`. */
const blurOf = (look: ReturnType<typeof surface>): string | undefined =>
  look.style.backdropFilter as string | undefined;

describe("theme runtime caching, edge resolution, colors & controls", () => {
  beforeEach(() => {
    colorSchemeSig.set("light");
    reduceMotionSig.set(false);
    pixelRatioSig.set(2);
    accentColorSig.set(null);
    selectTheme(null);
    tokenCalls.clear();
    platformMock.os = "macos";
    platformMock.version = "26.0";
  });

  afterEach(() => {
    colorSchemeSig.set("light");
    reduceMotionSig.set(false);
    pixelRatioSig.set(2);
    accentColorSig.set(null);
    selectTheme(null);
  });

  test("material draws glass, native, CSS or opaque by platform, host and role", () => {
    const alphaOf = (css: unknown) => {
      const text = String(css);
      if (!text.endsWith(")")) return 1;
      if (text.includes("/")) return Number(text.slice(text.lastIndexOf("/") + 1, -1));
      if (text.includes(",")) return Number(text.slice(text.lastIndexOf(",") + 1, -1));
      return 1;
    };
    const materialTheme = (opts: { glass?: boolean } = {}) =>
      defineTheme({
        extends: nshGallery.spec,
        id: "test-material-channels",
        label: "Test Material Channels",
        surfaces: {
          chrome: {
            material: { ...(opts.glass ? { glass: "regular" as const } : {}), blur: "regular" },
          },
          overlay: {
            material: { ...(opts.glass ? { glass: "regular" as const } : {}), blur: "regular" },
          },
          modal: { material: { blur: "thick" } },
          hint: { material: { blur: "regular" } },
          glass: { material: { glass: "regular", blur: "regular" } },
        },
      });
    try {
      platformMock.os = "macos";
      platformMock.version = "26.0";
      selectTheme(materialTheme());
      const menu = layerSurface("toast");
      expect(menu.material).toEqual({ blur: "regular" });
      expect(menu.materialMode).toBe("native");
      expect(menu.platformProps.macos?.backdrop).toEqual({
        material: "popover",
        blending: "withinWindow",
      });
      expect(menu.style.backdropFilter).toBeUndefined();
      expect(menu.style.glassEffect).toBeUndefined();
      // The standalone style keeps the layer's opaque fill; the material style leaves the fill to
      // the system material when the theme has no tint.
      expect(typeof menu.style.backgroundColor).toBe("string");
      expect(menu.materialStyle.backgroundColor).toBeUndefined();

      // macOS chrome (sidebar/title bar) blends behind the window.
      expect(layerSurface("chrome").platformProps.macos?.backdrop).toEqual({
        material: "sidebar",
        blending: "behindWindow",
      });
      expect(typeof layerSurface("chrome").style.backgroundColor).toBe("string");
      expect(layerSurface("chrome").materialStyle.backgroundColor).toBeUndefined();

      // A popup host carries the platform popup material (macOS behindWindow).
      const popup = layerSurface("popover");
      expect(popup.materialMode).toBe("native");
      expect(popup.platformProps.macos?.backdrop).toEqual({
        material: "menu",
        blending: "behindWindow",
        state: "active",
      });
      // Nested material is opaque too.
      const nested = layerSurface("chrome", { nested: true });
      expect(nested.materialMode).toBe("opaque");
      expect(layerSurface("dock").style.glassEffect).toBe("regular");
      expect(layerSurface("dock").platformProps.macos).toBeUndefined();

      // Before macOS 26 the glass role wears the system backdrop material.
      platformMock.version = "15.6";
      selectTheme(null);
      selectTheme(materialTheme());
      expect(layerSurface("dock").style.glassEffect).toBeUndefined();
      expect(layerSurface("dock").platformProps.macos?.backdrop.material).toBe("hudWindow");

      // iOS: glass on 26+, UIKit material before; glassEffect only on chrome/glass roles.
      platformMock.os = "ios";
      platformMock.version = "26.0";
      selectTheme(null);
      selectTheme(materialTheme({ glass: true }));
      expect(layerSurface("dock").style.glassEffect).toBe("regular");
      expect(layerSurface("dock").platformProps.ios).toBeUndefined();
      expect(layerSurface("toast").style.glassEffect).toBeUndefined();
      expect(layerSurface("toast").materialMode).toBe("native");
      platformMock.version = "18.6";
      selectTheme(null);
      selectTheme(materialTheme());
      expect(layerSurface("dock").style.glassEffect).toBeUndefined();
      expect(layerSurface("dock").platformProps.ios).toEqual({ backdropMaterial: "regular" });
      const iosPopup = layerSurface("popover");
      expect(iosPopup.materialMode).toBe("css");
      expect(iosPopup.platformProps.ios).toBeUndefined();
      expect(blurOf(iosPopup)).toContain("blur(");

      // Windows blurs in a non-window-level view, popup takes native blur, others opaque.
      platformMock.os = "windows";
      platformMock.version = "11";
      selectTheme(null);
      selectTheme(materialTheme());
      const winView = layerSurface("toast");
      expect(winView.materialMode).toBe("css");
      expect(blurOf(winView)).toContain("blur(");
      expect(alphaOf(winView.style.backgroundColor)).toBeLessThan(1);
      const winPopup = layerSurface("popover");
      expect(winPopup.materialMode).toBe("native");
      expect(winPopup.platformProps.windows).toEqual({ backdrop: { material: "blur" } });
      // The bare system blur gets the surface's own fill at Acrylic's luminosity opacity.
      colorSchemeSig.set("light");
      expect(alphaOf(layerSurface("popover").materialStyle.backgroundColor)).toBeCloseTo(0.85);
      colorSchemeSig.set("dark");
      expect(alphaOf(layerSurface("popover").materialStyle.backgroundColor)).toBeCloseTo(0.96);
      // window-level chrome has no app content under it, so Windows draws its solid fill.
      colorSchemeSig.set("light");
      const winChromeLight = layerSurface("chrome");
      expect(winChromeLight.materialMode).toBe("opaque");
      expect(winChromeLight.style.backdropFilter).toBeUndefined();
      expect(alphaOf(winChromeLight.style.backgroundColor)).toBe(1);
      colorSchemeSig.set("dark");
      const winChromeDark = layerSurface("chrome");
      expect(winChromeDark.materialMode).toBe("opaque");
      expect(winChromeDark.style.backdropFilter).toBeUndefined();
      expect(alphaOf(winChromeDark.style.backgroundColor)).toBe(1);
      expect(winChromeDark.style.backgroundColor).not.toBe(winChromeLight.style.backgroundColor);
      expect(layerSurface("toast").materialMode).toBe("css");
      expect(blurOf(layerSurface("toast"))).toContain("blur(");
      colorSchemeSig.set("light");

      // A web reading panel is opaque (Safari leaves its backdrop unblurred) and so is Linux (no
      // backdrop filter); Android is opaque below API 33 and draws glass on 33+.
      for (const os of ["web", "linux"]) {
        platformMock.os = os;
        selectTheme(null);
        selectTheme(materialTheme());
        const panel = layerSurface("toast");
        expect(panel.materialMode).toBe("opaque");
        expect(panel.style.backdropFilter).toBeUndefined();
        expect(alphaOf(panel.style.backgroundColor)).toBe(1);
      }
      platformMock.os = "android";
      platformMock.version = "33";
      selectTheme(null);
      selectTheme(materialTheme());
      const flatAndroid = layerSurface("toast");
      expect(flatAndroid.materialMode).toBe("opaque");
      expect(flatAndroid.style.backdropFilter).toBeUndefined();
      expect(alphaOf(flatAndroid.style.backgroundColor)).toBe(1);
      platformMock.os = "linux";
      platformMock.version = "1";
      selectTheme(null);
      selectTheme(materialTheme());
      expect(layerSurface("chrome").materialMode).toBe("opaque");
      platformMock.os = "android";
      platformMock.version = "33";
      selectTheme(null);
      selectTheme(materialTheme({ glass: true }));
      expect(layerSurface("chrome").materialMode).toBe("glass");
      expect(layerSurface("toast").materialMode).toBe("opaque");
      platformMock.version = "32";
      selectTheme(null);
      selectTheme(materialTheme({ glass: true }));
      expect(layerSurface("chrome").materialMode).toBe("opaque");
    } finally {
      platformMock.os = "macos";
      platformMock.version = "26.0";
    }
  });

  test("window mode leaves the chrome fill, shadow, sheen and elevation to the system", () => {
    try {
      stateMod.declareWindowBackdrop("sidebar");
      platformMock.os = "macos";
      platformMock.version = "26.0";
      selectTheme(apple);
      expect(stateMod.windowBackdrop()).toBe("sidebar");
      const chrome = layerSurface("chrome");
      expect(chrome.materialMode).toBe("window");
      expect(chrome.style.backgroundColor).toBeUndefined();
      expect(chrome.materialStyle.backgroundColor).toBeUndefined();
      expect(chrome.style.boxShadow).toBeUndefined();
      expect(chrome.style.borderColor).toBeDefined();
      expect(chrome.platformProps).toEqual({});
      expect(surfacesMod.layerIsTranslucent("chrome")).toBe(true);
      // Popups keep their own ladder rung.
      expect(layerSurface("toast").materialMode).toBe("native");

      // A theme without a window material draws its opaque chrome over the window material.
      selectTheme(shadcn);
      expect(stateMod.windowBackdrop()).toBe("none");
      expect(layerSurface("chrome").materialMode).toBe("opaque");
      expect(layerSurface("chrome").style.backgroundColor).toBeDefined();
      expect(surfacesMod.layerIsTranslucent("chrome")).toBe(false);

      // Windows carries the same rung for WinUI.
      platformMock.os = "windows";
      platformMock.version = "11";
      selectTheme(winui);
      const winChrome = layerSurface("chrome");
      expect(winChrome.materialMode).toBe("window");
      expect(winChrome.style.backgroundColor).toBeUndefined();
      expect(winChrome.style.boxShadow).toBeUndefined();
      expect(winChrome.platformProps).toEqual({});
    } finally {
      stateMod.declareWindowBackdrop("none");
      platformMock.os = "macos";
      platformMock.version = "26.0";
    }
  });

  test("window content surface draws only over a window material that declares one", () => {
    try {
      stateMod.declareWindowBackdrop("window");
      platformMock.os = "windows";
      platformMock.version = "11";
      selectTheme(winui);
      expect(windowContentSurface()).toMatchObject({
        borderTopLeftRadius: 8,
        borderTopWidth: stroke.hairline,
        borderLeftWidth: stroke.hairline,
      });
      expect(typeof windowContentSurface()?.backgroundColor).toBe("string");
      expect(typeof windowContentSurface()?.borderTopColor).toBe("string");
      expect(typeof windowContentSurface()?.borderLeftColor).toBe("string");
      expect(windowContentSurface({ rounded: false })).toEqual({
        backgroundColor: windowContentSurface()?.backgroundColor,
      });

      selectTheme(shadcn);
      expect(windowContentSurface()).toBeNull();

      stateMod.declareWindowBackdrop("sidebar");
      platformMock.os = "macos";
      platformMock.version = "26.0";
      selectTheme(apple);
      expect(layerSurface("chrome").materialMode).toBe("window");
      expect(windowContentSurface()).toBeNull();
    } finally {
      stateMod.declareWindowBackdrop("none");
      platformMock.os = "macos";
      platformMock.version = "26.0";
    }
  });

  test("native tint keeps its own alpha and the css path draws the fallback preset", () => {
    const alphaOf = (css: unknown) => {
      const text = String(css);
      if (!text.endsWith(")")) return 1;
      if (text.includes("/")) return Number(text.slice(text.lastIndexOf("/") + 1, -1));
      if (text.includes(",")) return Number(text.slice(text.lastIndexOf(",") + 1, -1));
      return 1;
    };
    const themed = defineTheme({
      extends: nshGallery.spec,
      id: "test-native-tint-fallback",
      label: "Test Native Tint Fallback",
      surfaces: {
        overlay: { material: { blur: "regular", tint: { color: "primary", alpha: 0.25 } } },
        modal: { material: { blur: "thick" } },
        glass: { material: { glass: "regular", blur: "regular" } },
      },
    });
    selectTheme(themed);
    platformMock.os = "macos";
    platformMock.version = "26.0";
    const overlay = layerSurface("toast");
    expect(overlay.materialMode).toBe("native");
    expect(alphaOf(overlay.materialStyle.backgroundColor)).toBeCloseTo(0.25, 2);
    expect(typeof overlay.style.backgroundColor).toBe("string");

    platformMock.os = "windows";
    platformMock.version = "11";
    selectTheme(null);
    selectTheme(themed);
    const cssOverlay = layerSurface("toast");
    expect(cssOverlay.materialMode).toBe("css");
    expect(cssOverlay.style.backdropFilter).toBe("blur(24px) saturate(140%)");
    // Frosted's 35% fill is raised to the smallest alpha that passes readability.
    expect(alphaOf(cssOverlay.style.backgroundColor)).toBeGreaterThanOrEqual(0.35);
    expect(cssOverlay.style.borderColor).toBeDefined();
    const winModal = layerSurface("modal");
    expect(winModal.materialMode).toBe("css");
    expect(winModal.style.backdropFilter).toBe("blur(48px)");
    expect(alphaOf(winModal.style.backgroundColor)).toBeGreaterThanOrEqual(0.55);

    platformMock.os = "macos";
    platformMock.version = "26.0";
  });

  test("CSS fallback follows the derived preset and drives the iOS backdrop radius", () => {
    const themed = defineTheme({
      extends: nshGallery.spec,
      id: "test-derived-fallback",
      label: "Test Derived Fallback",
      surfaces: {
        overlay: { material: { blur: "regular" } },
        modal: { material: { blur: "thick" } },
        glass: { material: { glass: "regular", blur: "regular" } },
      },
    });
    platformMock.os = "windows";
    platformMock.version = "11";
    selectTheme(null);
    selectTheme(themed);
    const cssOverlay = layerSurface("toast");
    expect(cssOverlay.materialMode).toBe("css");
    expect(cssOverlay.style.backdropFilter).toBe("blur(24px) saturate(140%)");
    expect(String(cssOverlay.style.backgroundColor)).toMatch(/^rgba\(/);
    const cssModal = layerSurface("modal");
    expect(cssModal.materialMode).toBe("css");
    expect(cssModal.style.backdropFilter).toBe("blur(48px)");

    // The web keeps the CSS blur for its chrome and dock; its reading panels are opaque.
    platformMock.os = "web";
    platformMock.version = "1";
    selectTheme(null);
    selectTheme(themed);
    expect(layerSurface("toast").materialMode).toBe("opaque");
    expect(layerSurface("modal").materialMode).toBe("opaque");
    const webGlass = layerSurface("dock");
    expect(webGlass.materialMode).toBe("css");
    expect(webGlass.style.backdropFilter).toBe("blur(4px) saturate(180%)");

    platformMock.os = "ios";
    platformMock.version = "26.0";
    selectTheme(null);
    selectTheme(themed);
    const iosModal = layerSurface("modal");
    expect(iosModal.materialMode).toBe("native");
    expect(iosModal.platformProps.ios).toEqual({ backdropMaterial: "thick" });
    expect(iosModal.style.backdropFilter).toBe("blur(48px)");

    platformMock.os = "macos";
    platformMock.version = "26.0";
  });

  test("resolution reads built-in and theme presets and rejects unknown names", () => {
    const base = defineTheme({
      extends: nshGallery.spec,
      id: "test-resolve-materials",
      label: "Test Resolve Materials",
      materials: {
        frosted: {
          light: { fill: "#FFFFFF80", blur: 12, edge: "#FFFFFF99" },
          dark: { fill: "#00000080", blur: 12, edge: "#FFFFFF33" },
        },
      },
      surfaces: { overlay: { material: { blur: "regular" } } },
    });
    const builtIn = resolveMaterialPreset(base, "light", "liquid", "overlay");
    expect(builtIn.recipe.blur).toBe(4);
    expect(builtIn.recipe.saturate).toBe(1.8);
    const replaced = resolveMaterialPreset(base, "dark", "frosted", "overlay");
    expect(replaced.recipe.blur).toBe(12);
    expect(replaced.recipe.fill).toBe("#00000080");
    // A theme replaces the four fallbacks only; a new preset name has nothing to draw it.
    expect(() =>
      defineTheme({
        extends: nshGallery.spec,
        id: "test-extra-preset",
        label: "Test Extra Preset",
        materials: { custom: { fill: "#112233B3", blur: 6 } },
      }),
    ).toThrow('unknown material preset "custom"');
    expect(() => resolveMaterialPreset(base, "light", "missing", "overlay")).toThrow(
      'unknown material preset "missing"',
    );
    // Auto-raise picks the smallest passing alpha: one step lower fails.
    const dim = defineTheme({
      extends: nshGallery.spec,
      id: "test-auto-raise",
      label: "Test Auto Raise",
      materials: { frosted: { fill: "#FFFFFF1A", blur: 8 } },
      surfaces: { overlay: { material: { blur: "regular" } } },
    });
    const raised = resolveMaterialPreset(dim, "light", "frosted", "overlay");
    expect(raised.raised).toBe(true);
    expect(raised.readable).toBe(true);
    expect(raised.foreground).toBeGreaterThanOrEqual(4.5);
    expect(raised.muted).toBeGreaterThanOrEqual(4.5);
    const alpha = raised.fill!.a!;
    expect(alpha).toBeGreaterThan(0.1);
    // A slightly lower starting alpha resolves to the same minimum passing alpha.
    const lowerStart = defineTheme({
      extends: nshGallery.spec,
      id: "test-auto-raise-lower",
      label: "Test Auto Raise Lower",
      materials: { frosted: { fill: `rgba(255, 255, 255, ${alpha - 0.02})`, blur: 8 } },
      surfaces: { overlay: { material: { blur: "regular" } } },
    });
    const raisedAgain = resolveMaterialPreset(lowerStart, "light", "frosted", "overlay");
    expect(raisedAgain.raised).toBe(true);
    expect(raisedAgain.fill!.a!).toBeCloseTo(alpha, 3);
  });

  test("materialMode covers every platform × layer × touch × nested × terminal cell", () => {
    const places = Object.keys(LAYERS) as Array<keyof typeof LAYERS>;
    const versions: Record<string, string> = {
      ios: "26.0",
      macos: "26.0",
      windows: "11",
      android: "33",
      linux: "1",
      web: "1",
    };
    const spec = { glass: "regular" as const, blur: "regular" as const };
    const expected = (
      os: string,
      version: string,
      place: keyof typeof LAYERS,
      touch: boolean,
      nested: boolean,
      terminal: boolean,
    ) => {
      if (nested || terminal) return "opaque";
      const layer = LAYERS[place];
      const host = touch ? layer.host.touch : layer.host.desktop;
      const windowLevel = layer.windowLevel;
      const glassAllowed = place === "chrome" || place === "dock";
      const glassVersion = os === "android" ? Number(version) >= 33 : Number(version) >= 26;
      if (glassAllowed && (os === "ios" || os === "macos" || os === "android") && glassVersion) {
        return "glass";
      }
      if (os === "ios") return host === "popup" ? "css" : "native";
      if (os === "macos") return "native";
      if (os === "windows") {
        if (host === "popup") return "native";
        return host === "view" && !windowLevel ? "css" : "opaque";
      }
      // Linux draws no backdrop filter; a web reading panel cannot count on Safari's blur.
      if (os === "web")
        return ["modal", "popover", "toast", "tooltip"].includes(place) ? "opaque" : "css";
      return "opaque";
    };
    for (const os of ["ios", "macos", "windows", "android", "linux", "web"]) {
      for (const place of places) {
        for (const touch of [false, true]) {
          for (const nested of [false, true]) {
            for (const terminal of [false, true]) {
              for (const version of [versions[os], "25.0", "12"]) {
                expect(materialMode(os, version, place, nested, spec, { touch, terminal })).toBe(
                  expected(os, version, place, touch, nested, terminal),
                );
              }
            }
          }
        }
      }
    }
    // No material spec or no glass key: no glass mode.
    expect(materialMode("ios", "26.0", "base", false, null)).toBe("opaque");
    expect(materialMode("ios", "26.0", "dock", false, { blur: "regular" })).toBe("native");
  });

  test("layer readers follow the run's pointer tier and resolve through the role", () => {
    const { layerHost, layerRole, layerSurface, surface } = surfacesMod;
    expect(layerRole("popover")).toBe("overlay");
    expect(layerRole("sticky")).toBeNull();
    expect(layerHost("popover")).toBe("popup");
    expect(layerHost("toast")).toBe("view");
    expect(layerSurface("popover")).toBe(layerSurface("popover"));
    expect(layerSurface("popover").layer).toBe("popover");
    expect(surface("overlay").layer).toBeUndefined();
    expect(surface("overlay").material).toEqual(layerSurface("toast").material);
    expect(layerSurface("modal", { nested: true })).toBe(layerSurface("modal", { nested: true }));
    expect(layerSurfaceBody("toast")).not.toBe(layerSurface("toast"));
  });

  test("macOS popup carries the behindWindow backdrop for every role", () => {
    platformMock.os = "macos";
    platformMock.version = "15.6";
    selectTheme(null);
    selectTheme(
      defineTheme({
        extends: nshGallery.spec,
        id: "test-popup-material",
        label: "Test Popup Material",
        surfaces: {
          overlay: { material: { blur: "regular" } },
          modal: { material: { blur: "thick" } },
          hint: { material: { blur: "regular" } },
        },
      }),
    );
    expect(layerSurface("popover").platformProps.macos?.backdrop).toEqual({
      material: "menu",
      blending: "behindWindow",
      state: "active",
    });
    expect(layerSurface("modal").platformProps.macos?.backdrop).toEqual({
      material: "sheet",
      blending: "withinWindow",
    });
    expect(layerSurface("tooltip").platformProps.macos?.backdrop).toEqual({
      material: "toolTip",
      blending: "behindWindow",
      state: "active",
    });
    // A panel laid in a view of the window blends within it, not behind the window.
    expect(layerSurface("popover", { host: "view" }).platformProps.macos?.backdrop).toEqual({
      material: "menu",
      blending: "withinWindow",
    });
    expect(layerSurface("tooltip", { host: "view" }).platformProps.macos?.backdrop).toEqual({
      material: "toolTip",
      blending: "withinWindow",
    });
  });

  test("an iOS material always draws: a view through its blur, a base popup box through the CSS fallback", () => {
    platformMock.os = "ios";
    platformMock.desktop = false;
    platformMock.idiom = "phone";
    platformMock.version = "26.0";
    selectTheme(null);
    selectTheme(apple);
    // A view (a Sheet, a Dialog's card) carries the iOS material itself.
    const view = layerSurface("modal");
    expect(view.materialMode).toBe("native");
    expect(view.platformProps.ios).toEqual({ backdropMaterial: "thick" });
    // iOS draws the named material through a backdrop blur: without one the view is clear.
    expect(view.materialStyle.backdropFilter).toContain("blur(");
    expect(layerSurface("toast").materialStyle.backdropFilter).toContain("blur(");
    // A base popup box (a menu's or a select's sheet) takes a style alone: it gets the fill and blur.
    const popup = layerSurface("modal", { host: "popup" });
    expect(popup.materialMode).toBe("css");
    expect(popup.platformProps.ios).toBeUndefined();
    expect(popup.materialStyle.backdropFilter).toContain("blur(");
    expect(popup.materialStyle.backgroundColor).toBeDefined();
    platformMock.os = "macos";
    platformMock.desktop = true;
    platformMock.idiom = "desktop";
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

  test("a system-accent theme follows accentColor without polling and explicit primary wins", () => {
    selectTheme(apple);
    const initial = resolveColor("primary");
    accentColorSig.set("#b91c1c");
    const highlighted = resolveColor("primary")!;
    expect(highlighted).not.toBe(initial);
    expect(highlighted.length).toBeGreaterThan(0);
    // colors and the cache epoch follow the live system colour.
    expect(resolveColor("ring")).toBe(highlighted);

    selectTheme(shadcn);
    accentColorSig.set("#ffd60a");
    expect(resolveColor("primary")).toBe(shadcn.spec.tokens.light.primary);

    const pinned = defineTheme({
      id: "pinned",
      label: "Pinned",
      extends: apple.spec,
      tokens: { light: { primary: "#3b82f6" } },
    });
    selectTheme(pinned);
    accentColorSig.set("#22c55e");
    expect(resolveColor("primary")).toBe("#3b82f6");
  });

  test("feedback.hoverClass names the theme's hover fill for class-only nodes", () => {
    selectTheme(shadcn);
    const accent = resolveColor("accent")!;
    expect(feedback.hoverClass).toBe(`hover:bg-[color:${accent.replace(/\s+/g, "_")}]`);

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

    const s1 = controlFaceShadow("raised");
    const s2 = controlFaceShadow("raised");
    expect(s1).toBe(s2);

    expect(controlFaceHasEdgeLine("raised")).toBe(false);
    expect(surfaceIsTranslucent("glass")).toBe(true);

    // Theme with edge lines (winui) and translucent glass (apple)
    selectTheme(winui);
    expect(surface("card")).not.toBe(c1);
    expect(surfaceBody("card")).not.toBe(b1);
    expect(controlFaceHasEdgeLine("raised")).toBe(true);
    expect(controlFaceHasEdgeLine("raised")).toBe(true);
    expect(controlFaceShadow("raised")).toBe("none");
    expect(controlFaceShadow("raised")).toBe("none");

    // Apple's glass is the system glass on macOS: the platform draws it.
    selectTheme(apple);
    expect(surfaceIsTranslucent("glass")).toBe(true);
    expect(surfaceIsTranslucent("card")).toBe(false);
    expect(layerSurface("dock").style.glassEffect).toBe("regular");

    // On the web every glass role blurs in CSS over its tint.
    platformMock.os = "web";
    selectTheme(winui);
    expect(layerSurface("dock").style.backdropFilter).toContain("blur(");
    expect(String(layerSurface("dock").style.backgroundColor)).toMatch(/^rgba\(/);
    platformMock.os = "macos";
    selectTheme(apple);

    // Appearance change invalidates memo tables
    const appleLightCard = surface("card");
    const appleLightShadow = controlFaceShadow("raised");
    colorSchemeSig.set("dark");
    expect(surface("card")).not.toBe(appleLightCard);
    expect(controlFaceShadow("raised")).not.toBe(appleLightShadow);

    // Reduced motion change invalidates memo tables.
    selectTheme(winui);
    const lit = layerSurface("dock");
    reduceMotionSig.set(true);
    expect(layerSurface("dock")).not.toBe(lit);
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
      controls: {
        face: { raised: { border: null, light: { border: null }, dark: { border: null } } },
        button: {
          outline: { edge: { face: "raised" } },
          secondary: { edge: { face: "raised" } },
        },
      },
      surfaces: {
        card: {
          border: null,
          light: { border: null },
          dark: { border: null },
          borderBottom: "line",
        },
      },
    });

    selectTheme(borderless);
    expect(resolveEdge({ face: "raised" })).toEqual({ borderColor: "transparent" });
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

  test("relative colors resolve to oklch, keep unparseable tokens intact, and follow a patched primary", () => {
    const blueLight = "oklch(0.55 0.18 250)";
    const blueDark = "oklch(0.75 0.14 250)";
    const blueHue = 250;
    const hueDistance = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
    const expressionsIn = (value: string) => {
      const found: string[] = [];
      let index = 0;
      while (index < value.length) {
        const start = value.indexOf("oklch(from {primary}", index);
        if (start === -1) break;
        let depth = 0;
        let end = start;
        for (; end < value.length; end += 1) {
          if (value[end] === "(") depth += 1;
          else if (value[end] === ")") {
            depth -= 1;
            if (depth === 0) {
              found.push(value.slice(start, end + 1));
              end += 1;
              break;
            }
          }
        }
        index = end;
      }
      return found;
    };
    const walk = (value: unknown, out: string[]) => {
      if (typeof value === "string") out.push(...expressionsIn(value));
      else if (Array.isArray(value)) value.forEach((item) => walk(item, out));
      else if (value && typeof value === "object") {
        for (const child of Object.values(value)) walk(child, out);
      }
      return out;
    };

    for (const base of [nshGallery, winui]) {
      const blue = defineTheme({
        extends: base.spec,
        id: `test-blue-${base.id}`,
        label: `Test Blue ${base.id}`,
        tokens: {
          light: { primary: blueLight },
          dark: { primary: blueDark },
        },
      });
      selectTheme(blue);
      const expressions = ["surfaces", "controls", "feedback", "elevation"].flatMap((section) =>
        walk((base.spec as unknown as Record<string, unknown>)[section], []),
      );
      expect(expressions.length, base.id).toBeGreaterThan(0);
      for (const expression of expressions) {
        const resolved = resolveTokenAliases(expression);
        const parsed = parseOklchValue(resolved);
        expect(parsed, `${base.id} ${expression} -> ${resolved}`).toBeDefined();
        expect(hueDistance(parsed!.h, blueHue), `${base.id} ${expression}`).toBeLessThanOrEqual(10);
      }
    }

    const unparseable = defineTheme({
      extends: nshGallery.spec,
      id: "test-relative-unparseable",
      label: "Test Relative Unparseable",
      tokens: {
        light: { primary: "color-mix(in srgb, red 50%, blue)" },
        dark: { primary: "color-mix(in srgb, red 50%, blue)" },
      },
    });
    selectTheme(unparseable);
    const expression = "oklch(from {primary} calc(l - 0.1) c h)";
    expect(resolveColor(expression)).toBe(expression);
    expect(resolveTokenAliases(`linear-gradient(180deg, ${expression}, {primary})`)).toBe(
      `linear-gradient(180deg, ${expression}, color-mix(in srgb, red 50%, blue))`,
    );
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
    for (const theme of [null, shadcn, apple, winui, material] as const) {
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
      expect({ name, ink: layerSurface("toast").ink }).toEqual({
        name,
        ink: ink(colors.popoverForeground),
      });
      expect({ name, ink: controlFace("raised").ink }).toEqual({
        name,
        ink: ink(colors.foreground),
      });
      expect({ name, ink: layerSurface("modal").ink }).toEqual({
        name,
        ink: ink(colors.foreground),
      });
    }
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
    expect(layerSurface("toast").ink).toBe(colors.foreground);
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
    // A fill that is `accent` states its pair; a state layer or another role's fill does not
    // (the gallery's chosen row is its neutral `on` ground, so it takes the text's ink).
    for (const theme of [null, shadcn, apple, material, winui] as const) {
      selectTheme(theme);
      const id = theme?.id ?? "nsh-gallery";
      const accentSelected = id === "shadcn" || id === "apple";
      expect({ id, ink: control("list").highlightInk }).toEqual({ id, ink: colors.foreground });
      expect({ id, ink: control("list").selectedInk }).toEqual({
        id,
        ink: accentSelected ? colors.accentForeground : colors.foreground,
      });
    }
  });

  test("list selected differs from transient highlight in every theme and appearance", () => {
    for (const theme of [null, shadcn, apple, material, winui] as const) {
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

  test("enterSpec and exitSpec honor distance over fromY, side sign and reduceMotion", () => {
    const fromYTheme = defineTheme({
      extends: nshGallery.spec,
      id: "from-y-motion",
      label: "FromY Motion",
      motion: {
        presets: {
          popoverEnter: { ...nshGallery.spec.motion.presets.popoverEnter, fromY: -6 },
          dialogEnter: { ...nshGallery.spec.motion.presets.dialogEnter, fromY: 8 },
        },
      },
    });
    selectTheme(fromYTheme);
    expect(motion.enterSpec("popoverEnter")).toMatchObject({
      keyframes: { translateY: [-6, 0], opacity: [0, 1] },
    });
    expect(motion.enterSpec("popoverEnter", { distance: 20 })).toMatchObject({
      keyframes: { translateY: [-20, 0] },
    });
    expect(motion.enterSpec("popoverEnter", { distance: 20, fromScale: 0.8 })).toMatchObject({
      keyframes: { translateY: [-20, 0], scale: [0.8, 1] },
    });
    expect(motion.enterSpec("dialogEnter", { side: "bottom", distance: 12 })).toMatchObject({
      keyframes: { translateY: [-12, 0] },
    });
    expect(motion.enterSpec("dialogEnter", { side: "left", distance: 12 })).toMatchObject({
      keyframes: { translateX: [12, 0] },
    });
    expect(motion.exitSpec("popoverEnter", { distance: 20 })).toMatchObject({
      duration: motion.instant.duration,
      keyframes: { opacity: [1, 0], translateY: [0, -20] },
    });
    expect(motion.exitSpec("dialogEnter")).toMatchObject({ duration: motion.fast.duration });
    reduceMotionSig.set(true);
    expect(motion.enterSpec("popoverEnter", { distance: 20 })).toEqual({
      duration: 0,
      keyframes: { opacity: [1, 1] },
    });
    reduceMotionSig.set(false);
  });

  test("motion.transition and springCss expose spring physics and timing roles", () => {
    selectTheme(null);
    expect(
      motion.transition("transform", "instant", { stiffness: 420, damping: 38, mass: 1 }),
    ).toEqual({
      transitionProperty: "transform",
      transitionTimingFunction: "spring(420, 38)",
    });
    expect(motion.springCss({ stiffness: 420, damping: 30, mass: 1.5 })).toBe(
      "spring(420, 30, 1.5)",
    );
    const timed = motion.transition("transform", "fast");
    expect(timed.transitionProperty).toBe("transform");
    expect(timed.transitionDuration).toBe(nshGallery.spec.motion.fast.duration);
    reduceMotionSig.set(true);
    expect(motion.transition("transform", "fast")).toEqual({ transitionProperty: "none" });
    reduceMotionSig.set(false);
  });

  test("feedback focus rings, disabled face and destructive press follow the active theme", () => {
    selectTheme(null);
    expect(feedback.focusRing()).toMatchObject({
      borderColor: colors.ring,
      outlineColor: alpha(colors.ring, 0.3),
      outlineOffset: nshGallery.spec.feedback.focus.offset,
    });
    expect(feedback.focusRing().boxShadow).toBeUndefined();
    selectTheme(winui);
    const winuiFocus = winui.spec.feedback.focus;
    expect(feedback.focusRing().boxShadow).toBe(`0 0 0 1px ${resolveColor(winuiFocus.innerColor)}`);
    expect(feedback.focusRing({ inset: true }).outlineOffset).toBe(-winuiFocus.width + 1);
    selectTheme(apple);
    expect(feedback.focusRing()).toMatchObject({
      borderColor: colors.ring,
      outlineColor: alpha(colors.ring, 0.5),
    });
    expect(control("field").hoverEdge).toBe(alpha(colors.foreground, 0.3));
    selectTheme(material);
    expect(feedback.focusRing().outlineColor).toBe(colors.ring);
    expect(feedback.focusRing({ values: { style: "outline", width: 2, offset: 1 } })).toMatchObject(
      {
        outlineWidth: 2,
        outlineColor: colors.ring,
        outlineOffset: 1,
      },
    );
    selectTheme(null);
    const disabled = feedback.disabled;
    expect(disabled.replaceFace).toBe(nshGallery.spec.feedback.disabled.replaceFace);
    expect(disabled.contentOpacity).toBe(nshGallery.spec.feedback.disabled.contentOpacity);
    expect(disabled.style).toBeDefined();
    expect(feedback.press("destructive").activeStyle.backgroundColor).toBe(
      alpha(colors.destructive, nshGallery.spec.feedback.press.destructiveTint),
    );
  });

  test("soft field faces come from every theme, distinct from the default field face, light and dark", () => {
    try {
      for (const theme of [null, shadcn, apple, material, winui] as const) {
        selectTheme(theme);
        for (const mode of ["light", "dark"] as const) {
          colorSchemeSig.set(mode);
          const field = control("field");
          expect(field.softFace, `${theme?.id ?? "nsh-gallery"} ${mode}`).toBeTruthy();
          expect(field.softFace, `${theme?.id ?? "nsh-gallery"} ${mode}`).not.toBe(field.face);
          expect(field.softHoverFace, `${theme?.id ?? "nsh-gallery"} ${mode}`).toBeTruthy();
          expect(field.softHoverFace, `${theme?.id ?? "nsh-gallery"} ${mode}`).not.toBe(
            field.softFace,
          );
        }
      }
    } finally {
      selectTheme(null);
      colorSchemeSig.set("light");
    }
  });

  test("identity colors are stable per key and follow the appearance", () => {
    const alice = identityColor("alice");
    expect(identityColor("alice")).toEqual(alice);
    expect(alice.background).toMatch(/^#[0-9a-f]{6}$/);
    expect(alice.foreground).toMatch(/^#[0-9a-f]{6}$/);
    expect(alice.border).toMatch(/^#[0-9a-f]{6}$/);
    const keys = ["alice", "bob", "carol", "dave", "erin"];
    expect(new Set(keys.map((key) => identityColor(key).background)).size).toBeGreaterThan(1);
    colorSchemeSig.set("dark");
    expect(identityColor("alice")).not.toEqual(alice);
  });

  test("fill recipes resolve gradient, edge, highlight and fall back without a gradient", () => {
    selectTheme(null);
    const fill = resolveFill(nshGallery.spec.controls.fill);
    expect(fill.gradient).not.toBeNull();
    expect(fill.style.backgroundImage).toBe(fill.gradient);
    expect(fill.edge).not.toBeNull();
    expect(fill.style.borderColor).toBe(fill.edge);
    expect(fill.highlight).not.toBeNull();
    expect(fill.style.boxShadow).toBe(fill.highlight);
    expect(fillStyle()).toEqual(fill.style);
    expect(control("fill").style).toEqual(fill.style);

    const fallback = resolveFill({ gradient: null, edge: "none", highlight: "none" });
    expect(fallback.gradient).toBeTruthy();
    expect(fallback.edge).toBeNull();
    expect(fallback.highlight).toBeNull();
    expect(fallback.style.borderWidth).toBe(0);
  });

  test("a secondary button's content takes its face's ink", () => {
    // NSH Gallery lifts the face as the raised surface; Material fills with `secondary`.
    selectTheme(null);
    expect(control("button").secondary.face?.kind).toBe("surface");
    expect(control("button").secondary.ink).toBe(controlFace("raised").ink);
    for (const theme of [material] as const) {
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
  const themes = { nshGallery, shadcn, apple, winui, material };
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
    "fill",
    "scrollbar",
    "splitter",
    "chart",
    "spinner",
    "popup",
    "list",
    "tabs",
    "toolbar",
    "well",
  ] as const;
  const surfaceRoles = ["card", "chrome", "inset", "overlay", "modal", "hint", "glass"] as const;
  const controlFaces = ["primary", "raised"] as const;
  const ARGS: unknown[][] = [[], [true], [false], ["sm"], ["md"], ["lg"]];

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
        const faces = Object.fromEntries(controlFaces.map((f) => [f, plain(controlFace(f))]));
        expect({ controls, surfaces, controlFaces: faces }).toMatchSnapshot();
      });
    }
  }
});

describe("platform spinner, progress sweep and focus", () => {
  test("spinner shape and progress sweep resolve per theme", () => {
    const expected = [
      [null, { shape: "ring", sweep: "single" }],
      [shadcn, { shape: "ring", sweep: "single" }],
      [material, { shape: "ring", sweep: "single" }],
      [apple, { shape: "petals", sweep: "single" }],
      [winui, { shape: "arc", sweep: "dual" }],
    ] as const;
    for (const [theme, values] of expected) {
      selectTheme(theme);
      expect({
        theme: theme?.id ?? "base",
        shape: controlsMod.control("spinner").shape,
        sweep: controlsMod.control("progress").sweep,
      }).toEqual({ theme: theme?.id ?? "base", ...values });
    }
    selectTheme(null);
  });

  test("Apple's focus ring resolves to its halo", () => {
    selectTheme(apple);
    expect(apple.spec.feedback.focus).toMatchObject({
      style: "halo",
      width: 3,
      offset: 0,
      haloOpacity: 0.5,
    });
    const { colors, alpha } = colorsMod;
    expect(feedbackMod.feedback.focusRing()).toMatchObject({
      borderColor: colors.ring,
      outlineStyle: "solid",
      outlineWidth: 3,
      outlineOffset: 0,
      outlineColor: alpha(colors.ring, 0.5),
    });
    selectTheme(null);
  });
});
