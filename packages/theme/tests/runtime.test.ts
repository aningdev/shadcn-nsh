import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";

import { parseCssColorToRgba } from "../effects";
import { materialOf, materials } from "../materials";
import { contrastRatio, over, parseOklchValue } from "../relative-color";
import { defineTheme, type NshThemeFile, resolvePalette, SHARED_TYPE_SCALE } from "../schema";
import { controlHeights, controlSpacing } from "../terminal-metrics";
import { ALL_THEMES, apple, material, nshGallery, shadcn, winui } from "../themes";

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
      // NSH reads px dimensions and unitless numbers as numbers; keep the mock faithful.
      if (typeof raw === "string" && /^-?(?:\d+\.?\d*|\.\d+)(?:px)?$/.test(raw)) {
        return Number.parseFloat(raw);
      }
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

const { materialIntensity, selectTheme, setMaterialIntensity } = stateMod;
const {
  alpha,
  chart,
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
  contentHeaderSurface,
  controlFace,
  fillStyle,
  fullscreenModalSurface,
  materialMode,
  resolveFill,
  resolveSurface,
  windowContentSurface,
} = surfacesMod;
const { control } = controlsMod;
const { controlHeight, font, hitTarget, iconSize, metrics, snapStroke, stroke } = metricsMod;
const { exitRole, follow, motion } = motionMod;
const { feedback, RING_SEPARATOR } = feedbackMod;

/** The backdrop blur a surface draws: `materialStyle.backdropFilter`. */
const blurOf = (look: ReturnType<typeof resolveSurface>): string | undefined =>
  look.materialStyle.backdropFilter as string | undefined;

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
    setMaterialIntensity(0.5);
    selectTheme(null);
  });

  test("material draws glass, native, css or opaque by platform, host and role", () => {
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
          chrome: { material: opts.glass ? "glass-regular" : "acrylic" },
          overlay: { material: opts.glass ? "glass-regular" : "acrylic" },
          modal: { material: "acrylic", intensity: 1 },
          hint: { material: opts.glass ? "glass-regular" : "acrylic" },
          dock: { material: "glass-regular" },
        },
      });
    try {
      platformMock.os = "macos";
      platformMock.version = "26.0";
      selectTheme(materialTheme());
      const menu = resolveSurface({ layer: "toast" });
      expect(menu.material).toMatchObject(materials.acrylic);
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
      expect(resolveSurface({ layer: "chrome" }).platformProps.macos?.backdrop).toEqual({
        material: "sidebar",
        blending: "behindWindow",
      });
      expect(typeof resolveSurface({ layer: "chrome" }).style.backgroundColor).toBe("string");
      expect(resolveSurface({ layer: "chrome" }).materialStyle.backgroundColor).toBeUndefined();

      // A popup host carries the platform popup material (macOS behindWindow).
      const popup = resolveSurface({ layer: "popover" });
      expect(popup.materialMode).toBe("native");
      expect(popup.platformProps.macos?.backdrop).toEqual({
        material: "menu",
        blending: "behindWindow",
        state: "active",
      });
      // Nested material is opaque too.
      const nested = resolveSurface({ layer: "chrome", nested: true });
      expect(nested.materialMode).toBe("opaque");
      expect(resolveSurface({ layer: "dock" }).style.glassEffect).toBe("regular");
      expect(resolveSurface({ layer: "dock" }).platformProps.macos).toBeUndefined();
      // A control's glass answers presses; a surface with no glass is the same either way.
      expect(resolveSurface({ layer: "dock", interactive: true }).style.glassEffect).toBe(
        "regular interactive",
      );
      expect(
        resolveSurface({ layer: "dock", interactive: true, nested: true }).style.glassEffect,
      ).toBeUndefined();
      expect(resolveSurface({ role: "card", interactive: true }).style).toEqual(
        resolveSurface({ role: "card" }).style,
      );

      // Before macOS 26 the glass role wears the system backdrop material.
      platformMock.version = "15.6";
      selectTheme(null);
      selectTheme(materialTheme());
      expect(resolveSurface({ layer: "dock" }).style.glassEffect).toBeUndefined();
      expect(
        resolveSurface({ layer: "dock", interactive: true }).style.glassEffect,
      ).toBeUndefined();
      expect(resolveSurface({ layer: "dock" }).platformProps.macos?.backdrop.material).toBe(
        "hudWindow",
      );

      // iOS: glass on 26+, UIKit material before; glassEffect only on chrome/glass roles.
      platformMock.os = "ios";
      platformMock.version = "26.0";
      selectTheme(null);
      selectTheme(materialTheme({ glass: true }));
      expect(resolveSurface({ layer: "dock" }).style.glassEffect).toBe("regular");
      expect(resolveSurface({ layer: "dock" }).platformProps.ios).toBeUndefined();
      expect(resolveSurface({ layer: "toast" }).style.glassEffect).toBeUndefined();
      expect(resolveSurface({ layer: "toast" }).materialMode).toBe("native");
      platformMock.version = "18.6";
      selectTheme(null);
      selectTheme(materialTheme());
      expect(resolveSurface({ layer: "dock" }).style.glassEffect).toBeUndefined();
      expect(resolveSurface({ layer: "dock" }).platformProps.ios).toEqual({
        backdropMaterial: "regular",
      });
      const iosPopup = resolveSurface({ layer: "popover" });
      expect(iosPopup.materialMode).toBe("opaque");
      expect(iosPopup.platformProps.ios).toBeUndefined();
      expect(blurOf(iosPopup)).toBeUndefined();
      expect(alphaOf(iosPopup.style.backgroundColor)).toBe(1);

      // Windows takes native blur on a popup host; views draw the CSS material fill.
      platformMock.os = "windows";
      platformMock.version = "11";
      selectTheme(null);
      selectTheme(materialTheme());
      const winView = resolveSurface({ layer: "toast" });
      expect(winView.materialMode).toBe("css");
      expect(winView.materialStyle.backdropFilter).toBe("blur(24px) saturate(1.36)");
      colorSchemeSig.set("light");
      expect(alphaOf(resolveSurface({ layer: "toast" }).materialStyle.backgroundColor)).toBeCloseTo(
        0.85,
      );
      colorSchemeSig.set("dark");
      expect(alphaOf(resolveSurface({ layer: "toast" }).materialStyle.backgroundColor)).toBeCloseTo(
        0.96,
      );
      const winPopup = resolveSurface({ layer: "popover" });
      expect(winPopup.materialMode).toBe("native");
      expect(winPopup.platformProps.windows).toEqual({ backdrop: { material: "blur" } });
      // The bare system blur gets the surface's own fill at Acrylic's luminosity opacity.
      colorSchemeSig.set("light");
      expect(
        alphaOf(resolveSurface({ layer: "popover" }).materialStyle.backgroundColor),
      ).toBeCloseTo(0.85);
      colorSchemeSig.set("dark");
      expect(
        alphaOf(resolveSurface({ layer: "popover" }).materialStyle.backgroundColor),
      ).toBeCloseTo(0.96);
      // Chrome follows the same ladder as every other layer: Windows views draw CSS.
      colorSchemeSig.set("light");
      const winChromeLight = resolveSurface({ layer: "chrome" });
      expect(winChromeLight.materialMode).toBe("css");
      expect(winChromeLight.materialStyle.backdropFilter).toBe("blur(24px) saturate(1.36)");
      expect(alphaOf(winChromeLight.materialStyle.backgroundColor)).toBeCloseTo(0.7);
      colorSchemeSig.set("dark");
      const winChromeDark = resolveSurface({ layer: "chrome" });
      expect(winChromeDark.materialMode).toBe("css");
      expect(alphaOf(winChromeDark.materialStyle.backgroundColor)).toBeCloseTo(0.78);
      expect(winChromeDark.materialStyle.backgroundColor).not.toBe(
        winChromeLight.materialStyle.backgroundColor,
      );
      colorSchemeSig.set("light");

      // Web and Linux draw CSS fills (Linux without a backdrop filter); Android draws CSS on API
      // 31+ views, keeps popups and API <= 30 opaque, and draws glass on 33+.
      for (const os of ["web", "linux"]) {
        platformMock.os = os;
        selectTheme(null);
        selectTheme(materialTheme());
        const panel = resolveSurface({ layer: "toast" });
        expect(panel.materialMode).toBe("css");
        expect(panel.materialStyle.backgroundColor).toBeDefined();
        if (os === "web") {
          expect(panel.materialStyle.backdropFilter).toBe("blur(24px) saturate(1.36)");
        } else {
          expect(panel.materialStyle.backdropFilter).toBeUndefined();
        }
        colorSchemeSig.set("light");
        expect(
          alphaOf(resolveSurface({ layer: "toast" }).materialStyle.backgroundColor),
        ).toBeCloseTo(os === "linux" ? 0.92 : 0.85);
        colorSchemeSig.set("dark");
        expect(
          alphaOf(resolveSurface({ layer: "toast" }).materialStyle.backgroundColor),
        ).toBeCloseTo(0.96);
        colorSchemeSig.set("light");
      }
      platformMock.os = "android";
      platformMock.version = "33";
      selectTheme(null);
      selectTheme(materialTheme());
      const androidView = resolveSurface({ layer: "toast" });
      expect(androidView.materialMode).toBe("css");
      expect(androidView.materialStyle.backdropFilter).toBe("blur(24px)");
      expect(resolveSurface({ layer: "popover", host: "popup" }).materialMode).toBe("opaque");
      platformMock.os = "linux";
      platformMock.version = "1";
      selectTheme(null);
      selectTheme(materialTheme());
      expect(resolveSurface({ layer: "chrome" }).materialMode).toBe("css");
      expect(resolveSurface({ layer: "chrome" }).style.backdropFilter).toBeUndefined();
      selectTheme(materialTheme({ glass: true }));
      expect(resolveSurface({ layer: "chrome" }).materialMode).toBe("css");
      platformMock.os = "android";
      platformMock.version = "33";
      selectTheme(null);
      selectTheme(materialTheme({ glass: true }));
      expect(resolveSurface({ layer: "chrome" }).materialMode).toBe("glass");
      expect(resolveSurface({ layer: "toast" }).materialMode).toBe("css");
      platformMock.version = "30";
      selectTheme(null);
      selectTheme(materialTheme({ glass: true }));
      expect(resolveSurface({ layer: "chrome" }).materialMode).toBe("opaque");
      expect(resolveSurface({ layer: "toast" }).materialMode).toBe("opaque");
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
      const chrome = resolveSurface({ layer: "chrome" });
      expect(chrome.materialMode).toBe("window");
      expect(chrome.style.backgroundColor).toBeUndefined();
      expect(chrome.materialStyle.backgroundColor).toBeUndefined();
      expect(chrome.style.boxShadow).toBeUndefined();
      expect(chrome.style.borderColor).toBeDefined();
      expect(chrome.platformProps).toEqual({});
      expect(resolveSurface({ layer: "chrome" }).materialMode !== "opaque").toBe(true);
      // Popups keep their own ladder rung.
      expect(resolveSurface({ layer: "toast" }).materialMode).toBe("native");

      // A theme without a window material draws its opaque chrome over the window material.
      selectTheme(shadcn);
      expect(stateMod.windowBackdrop()).toBe("none");
      expect(resolveSurface({ layer: "chrome" }).materialMode).toBe("opaque");
      expect(resolveSurface({ layer: "chrome" }).style.backgroundColor).toBeDefined();
      expect(resolveSurface({ layer: "chrome" }).materialMode !== "opaque").toBe(false);

      // Windows carries the same rung for WinUI.
      platformMock.os = "windows";
      platformMock.version = "11";
      selectTheme(winui);
      const winChrome = resolveSurface({ layer: "chrome" });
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
      expect(resolveSurface({ layer: "chrome" }).materialMode).toBe("window");
      expect(windowContentSurface()).toBeNull();
    } finally {
      stateMod.declareWindowBackdrop("none");
      platformMock.os = "macos";
      platformMock.version = "26.0";
    }
  });

  test("native material leaves the fill to the system and iOS draws the fixed blur", () => {
    const themed = defineTheme({
      extends: nshGallery.spec,
      id: "test-native-material",
      label: "Test Native Material",
      surfaces: {
        overlay: { material: "acrylic" },
        modal: { material: "acrylic", intensity: 1 },
        dock: { material: "glass-regular" },
      },
    });
    selectTheme(themed);
    platformMock.os = "macos";
    platformMock.version = "26.0";
    const overlay = resolveSurface({ layer: "toast" });
    expect(overlay.materialMode).toBe("native");
    expect(overlay.materialStyle.backgroundColor).toBeUndefined();
    expect(typeof overlay.style.backgroundColor).toBe("string");

    platformMock.os = "ios";
    platformMock.version = "26.0";
    selectTheme(null);
    selectTheme(themed);
    const iosModal = resolveSurface({ layer: "modal" });
    expect(iosModal.materialMode).toBe("native");
    expect(iosModal.platformProps.ios).toEqual({ backdropMaterial: "thick" });
    expect(iosModal.materialStyle.backdropFilter).toBe("blur(30px)");

    platformMock.os = "macos";
    platformMock.version = "26.0";
  });

  test("system glass leaves its fill and highlight to the system", () => {
    platformMock.os = "macos";
    platformMock.version = "26.0";
    selectTheme(
      defineTheme({
        extends: nshGallery.spec,
        id: "test-system-glass",
        label: "Test System Glass",
        surfaces: { dock: { material: "glass-regular" } },
      }),
    );
    const dock = resolveSurface({ layer: "dock" });
    expect(dock.materialMode).toBe("glass");
    expect(dock.style.glassEffect).toBe("regular");
    expect(dock.materialStyle.backgroundColor).toBeUndefined();
    expect(dock.materialStyle.backgroundImage).toBeUndefined();
  });

  test("theme material overrides reach the runtime", () => {
    const themed = defineTheme({
      extends: nshGallery.spec,
      id: "test-resolve-materials",
      label: "Test Resolve Materials",
      materials: {
        acrylic: {
          blur: 30,
          saturate: 1.5,
          opacity: { light: 0.5, dark: 0.6 },
        },
      },
    });
    expect(materialOf(themed, "acrylic")).toMatchObject({
      blur: 30,
      saturate: 1.5,
      opacity: { light: 0.5, dark: 0.6 },
      ios: "regular",
    });
    expect(materials.acrylic).toMatchObject({
      blur: 24,
      saturate: 1.36,
      opacity: { light: 0.7, dark: 0.78 },
    });
  });

  test("material intensity scales glass and acrylic, clamps and survives a theme change", () => {
    const themed = defineTheme({
      extends: nshGallery.spec,
      id: "test-intensity-scope",
      label: "Test Intensity Scope",
      surfaces: {
        dock: { material: "glass-regular" },
        modal: { material: "acrylic" },
      },
    });
    selectTheme(themed);
    expect(materialIntensity()).toBe(0.5);
    const glassAtHalf = resolveSurface({ layer: "dock" }).material;
    const acrylicAtHalf = resolveSurface({ layer: "modal" }).material;
    expect(glassAtHalf).toEqual(materialOf(themed, "glass-regular", 0.5));
    expect(acrylicAtHalf).toEqual(materialOf(themed, "acrylic", 0.5));

    setMaterialIntensity(1);
    expect(materialIntensity()).toBe(1);
    const glassAtOne = resolveSurface({ layer: "dock" }).material;
    const acrylicAtOne = resolveSurface({ layer: "modal" }).material;
    expect(glassAtOne).toEqual(materialOf(themed, "glass-regular", 1));
    expect(acrylicAtOne).toEqual(materialOf(themed, "acrylic", 1));
    expect(glassAtOne!.blur).toBeGreaterThan(glassAtHalf!.blur);
    expect(acrylicAtOne!.blur).toBeGreaterThan(acrylicAtHalf!.blur);
    expect(acrylicAtOne!.opacity.light).toBeGreaterThan(acrylicAtHalf!.opacity.light);

    setMaterialIntensity(4);
    expect(materialIntensity()).toBe(1);
    setMaterialIntensity(-2);
    expect(materialIntensity()).toBe(0);
    expect(resolveSurface({ layer: "dock" }).material).toEqual(
      materialOf(themed, "glass-regular", 0),
    );
    setMaterialIntensity(Number.NaN);
    expect(materialIntensity()).toBe(0.5);
    setMaterialIntensity(1);
    selectTheme(apple);
    expect(materialIntensity()).toBe(1);
    expect(resolveSurface({ layer: "dock" }).material).toEqual(
      materialOf(apple, "glass-regular", 1),
    );
    setMaterialIntensity(0.5);
    expect(materialIntensity()).toBe(0.5);
    expect(resolveSurface({ layer: "dock" }).material).toEqual(glassAtHalf);
  });

  test("a theme's own ink reaches the selected tab and a popup's current row", () => {
    selectTheme(
      defineTheme({
        extends: nshGallery.spec,
        id: "test-inks",
        label: "Test Inks",
        controls: {
          tabs: { indicator: { foreground: "primary-foreground" } },
          list: { option: { ink: "primary-ink" } },
        },
      }),
    );
    expect(control("tabs").indicator.ink).toBe(colors.primaryForeground);
    expect(control("list").option.highlightInk).toBe(colors.primaryInk);
    expect(control("list").option.contentInk).toBe(colors.primaryInk);
    selectTheme(nshGallery);
    expect(control("tabs").indicator.ink).toBe(colors.foreground);
    expect(control("list").option.contentInk).toBeNull();
  });

  test("a surface with material: null draws the opaque Solid fill on every platform", () => {
    const roles = ["chrome", "overlay", "modal", "hint", "dock"] as const;
    const layerOf = {
      chrome: "chrome",
      overlay: "toast",
      modal: "modal",
      hint: "tooltip",
      dock: "dock",
    } as const;
    for (const theme of [apple, material, nshGallery, shadcn, winui]) {
      for (const role of roles) {
        const plain = defineTheme({
          extends: theme.spec,
          id: `${theme.id}-plain-${role}`,
          label: `${theme.label} Plain ${role}`,
          surfaces: { [role]: { material: null } },
        });
        for (const os of ["web", "linux", "macos", "ios", "windows", "android"]) {
          platformMock.os = os;
          platformMock.version =
            os === "android" ? "33" : os === "ios" || os === "macos" ? "26.0" : "11";
          for (const mode of ["light", "dark"] as const) {
            colorSchemeSig.set(mode);
            selectTheme(plain);
            const withoutMaterial = resolveSurface({ layer: layerOf[role], host: "view" });
            expect(withoutMaterial.material, `${theme.id} ${os} ${mode} ${role}`).toBeNull();
            expect(withoutMaterial.materialMode, `${theme.id} ${os} ${mode} ${role}`).toBe(
              "opaque",
            );
            expect(withoutMaterial.platformProps.ios, `${theme.id} ${os} ${role}`).toBeUndefined();
            expect(
              withoutMaterial.platformProps.macos,
              `${theme.id} ${os} ${role}`,
            ).toBeUndefined();
            expect(
              withoutMaterial.platformProps.windows,
              `${theme.id} ${os} ${role}`,
            ).toBeUndefined();
            expect(blurOf(withoutMaterial), `${theme.id} ${os} ${role}`).toBeUndefined();
          }
        }
      }
    }
    selectTheme(null);
    platformMock.os = "macos";
    platformMock.version = "26.0";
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
    const spec = { ...materials["glass-regular"], name: "glass-regular" as const, intensity: 0.5 };
    const expected = (
      os: string,
      version: string,
      place: keyof typeof LAYERS,
      touch: boolean,
      nested: boolean,
      terminal: boolean,
    ) => {
      if (nested || terminal) return "opaque";
      if (spec == null) return "opaque";
      const layer = LAYERS[place];
      const host = touch ? layer.host.touch : layer.host.desktop;
      const glassAllowed = place === "chrome" || place === "dock";
      const major = Number.parseInt(version, 10);
      const glassVersion = os === "android" ? major >= 33 : major >= 26;
      if (
        spec.glass !== undefined &&
        glassAllowed &&
        (os === "ios" || os === "macos" || os === "android") &&
        glassVersion
      ) {
        return "glass";
      }
      if (os === "ios") return host === "popup" ? "opaque" : "native";
      if (os === "macos") return "native";
      if (os === "windows") return host === "popup" ? "native" : "css";
      if (os === "android") return host === "view" && major >= 31 ? "css" : "opaque";
      if (os === "linux" || os === "web") return "css";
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
    expect(
      materialMode("ios", "26.0", "dock", false, {
        ...materials.acrylic,
        name: "acrylic",
        intensity: 0.5,
      }),
    ).toBe("native");
  });

  test("Linux draws the CSS material without blur; web chrome and shadcn Linux follow the ladder", () => {
    platformMock.os = "linux";
    platformMock.version = "1";
    selectTheme(null);
    selectTheme(apple);
    const dock = resolveSurface({ layer: "dock" });
    expect(dock.materialMode).toBe("css");
    expect(dock.style.backdropFilter).toBeUndefined();
    expect(dock.materialStyle.backdropFilter).toBeUndefined();
    expect(typeof dock.style.backgroundColor).toBe("string");
    const popover = resolveSurface({ layer: "popover" });
    expect(popover.materialMode).toBe("css");
    expect(popover.style.backdropFilter).toBeUndefined();
    expect(popover.materialStyle.backdropFilter).toBeUndefined();

    platformMock.os = "web";
    selectTheme(null);
    selectTheme(apple);
    const sidebar = resolveSurface({ layer: "chrome", part: "sidebar" });
    expect(sidebar.materialMode).toBe("css");
    expect(sidebar.materialStyle.backdropFilter).toBeDefined();

    platformMock.os = "linux";
    selectTheme(null);
    selectTheme(shadcn);
    expect(resolveSurface({ layer: "dock" }).materialMode).toBe("opaque");
    expect(resolveSurface({ layer: "popover" }).materialMode).toBe("opaque");
    expect(resolveSurface({ layer: "chrome" }).materialMode).toBe("opaque");

    selectTheme(null);
    platformMock.os = "macos";
    platformMock.version = "26.0";
  });

  test("the CSS rung adds glass highlights only to glass-class materials without their own paint", () => {
    platformMock.os = "linux";
    platformMock.version = "1";
    colorSchemeSig.set("light");
    selectTheme(null);
    selectTheme(apple);
    const dock = resolveSurface({ layer: "dock" });
    expect(dock.materialMode).toBe("css");
    expect(String(dock.style.backgroundImage)).toContain("linear-gradient(135deg");
    expect(String(dock.style.boxShadow)).toContain("inset 0 1px 0 rgba(255, 255, 255, 0.5)");

    for (const layer of ["toast", "modal"] as const) {
      const surface = resolveSurface({ layer });
      expect(surface.material?.name, layer).toBe("acrylic");
      expect(surface.materialMode, layer).toBe("css");
      expect(surface.style.backgroundImage, layer).toBeUndefined();
      expect(JSON.stringify(surface.style.boxShadow ?? ""), layer).not.toContain("inset 0 1px 0");
    }

    colorSchemeSig.set("dark");
    selectTheme(null);
    selectTheme(apple);
    const darkDock = resolveSurface({ layer: "dock" });
    expect(String(darkDock.style.backgroundImage)).toContain("linear-gradient(135deg");
    expect(String(darkDock.style.boxShadow)).toContain("inset 0 1px 0 rgba(255, 255, 255, 0.2)");

    const custom = defineTheme({
      extends: apple.spec,
      id: "test-css-highlight-custom",
      label: "Test CSS Highlight Custom",
      surfaces: {
        dock: {
          light: {
            gradient: "linear-gradient(90deg, rebeccapurple, transparent)",
            sheen: [{ y: 1, blur: 0, color: { color: "foreground", alpha: 0.2 } }],
          },
        },
      },
    });
    colorSchemeSig.set("light");
    selectTheme(null);
    selectTheme(custom);
    const own = resolveSurface({ layer: "dock" });
    expect(own.materialMode).toBe("css");
    expect(own.style.backgroundImage).toBe("linear-gradient(90deg, rebeccapurple, transparent)");
    expect(JSON.stringify(own.style.boxShadow ?? "")).toContain("20%");
    expect(JSON.stringify(own.style.boxShadow ?? "")).not.toContain("rgba(255, 255, 255, 0.5)");

    colorSchemeSig.set("light");
    selectTheme(null);
    platformMock.os = "macos";
    platformMock.version = "26.0";
  });

  test("layer readers follow the run's pointer tier and resolve through the role", () => {
    const { layerHost, layerRole } = surfacesMod;
    expect(layerRole("popover")).toBe("overlay");
    expect(layerRole("sticky")).toBeNull();
    expect(layerHost("popover")).toBe("popup");
    expect(layerHost("toast")).toBe("view");
    expect(resolveSurface({ layer: "popover" })).toBe(resolveSurface({ layer: "popover" }));
    expect(resolveSurface({ layer: "popover" }).request).toEqual({ layer: "popover" });
    expect(resolveSurface({ layer: "toast", host: "view" }).request).toEqual({
      layer: "toast",
      host: "view",
    });
    expect(resolveSurface({ layer: "toast", host: "view" }).material).toEqual(
      resolveSurface({ layer: "toast" }).material,
    );
    expect(resolveSurface({ layer: "modal", nested: true })).toBe(
      resolveSurface({ layer: "modal", nested: true }),
    );
    expect(resolveSurface({ layer: "toast", elevation: false })).not.toBe(
      resolveSurface({ layer: "toast" }),
    );
  });

  test("resolveSurface rejects role/layer mix-ups at the type level", () => {
    const invalidRequests = () => {
      // @ts-expect-error — a request is either an in-flow role or a stacking layer, never both.
      resolveSurface({ role: "card", layer: "toast" });
      // @ts-expect-error — a stacking layer's role is not an in-flow role.
      resolveSurface({ role: "overlay" });
      // @ts-expect-error — a part belongs to its layer: chrome has sidebar/titlebar/header.
      resolveSurface({ layer: "chrome", part: "menu" });
      // @ts-expect-error — popover has menu/popover, not header.
      resolveSurface({ layer: "popover", part: "header" });
      // @ts-expect-error — modal has dialog/fullscreen, not sidebar.
      resolveSurface({ layer: "modal", part: "sidebar" });
      // @ts-expect-error — toast has no parts.
      resolveSurface({ layer: "toast", part: "menu" });
      // @ts-expect-error — a role request has no layer part.
      resolveSurface({ role: "inset", part: "header" });
      // @ts-expect-error — resolveSurface has no material option; the theme names the material.
      resolveSurface({ layer: "popover", material: "acrylic" });
      // @ts-expect-error — an in-flow role has no intensity.
      resolveSurface({ role: "card", intensity: 0.5 });
      // @ts-expect-error — an in-flow role has no host.
      resolveSurface({ role: "card", host: "view" });
    };
    expect(typeof invalidRequests).toBe("function");
  });

  test("resolveSurface overrides intensity, drops elevation and keeps a nested request", () => {
    const themed = defineTheme({
      extends: nshGallery.spec,
      id: "test-surface-intensity",
      label: "Test Surface Intensity",
      surfaces: {
        dock: { material: "glass-regular", intensity: 0.2 },
        overlay: { material: "acrylic" },
      },
    });
    selectTheme(themed);
    const base = resolveSurface({ layer: "dock" });
    expect(base.material).toEqual(materialOf(themed, "glass-regular", 0.2));
    const strong = resolveSurface({ layer: "dock", intensity: 1 });
    expect(strong).not.toBe(base);
    expect(strong.material).toEqual(materialOf(themed, "glass-regular", 1));
    expect(strong.material!.blur).toBeGreaterThan(base.material!.blur);
    expect(resolveSurface({ layer: "dock", intensity: 0.2 }).material).toEqual(base.material);
    expect(resolveSurface({ layer: "dock", intensity: 1 })).toBe(strong);

    const flat = resolveSurface({ role: "card", elevation: false });
    expect(flat.style.boxShadow).toBeUndefined();
    expect(resolveSurface({ role: "card" }).style.boxShadow).toBeDefined();

    const request = { layer: "toast", host: "popup", intensity: 0.25, nested: true } as const;
    const nested = resolveSurface(request);
    expect(nested.request).toEqual(request);
    expect(nested.material?.intensity).toBe(0.25);
    expect(nested).toBe(resolveSurface({ ...request }));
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
          overlay: { material: "acrylic" },
          modal: { material: "acrylic", intensity: 1 },
          hint: { material: "acrylic" },
        },
      }),
    );
    expect(resolveSurface({ layer: "popover" }).platformProps.macos?.backdrop).toEqual({
      material: "menu",
      blending: "behindWindow",
      state: "active",
    });
    expect(resolveSurface({ layer: "modal" }).platformProps.macos?.backdrop).toEqual({
      material: "popover",
      blending: "withinWindow",
    });
    expect(resolveSurface({ layer: "tooltip" }).platformProps.macos?.backdrop).toEqual({
      material: "toolTip",
      blending: "behindWindow",
      state: "active",
    });
    // A panel laid in a view of the window blends within it, not behind the window.
    expect(
      resolveSurface({ layer: "popover", host: "view" }).platformProps.macos?.backdrop,
    ).toEqual({
      material: "menu",
      blending: "withinWindow",
    });
    expect(
      resolveSurface({ layer: "tooltip", host: "view" }).platformProps.macos?.backdrop,
    ).toEqual({
      material: "toolTip",
      blending: "withinWindow",
    });
  });

  test("an iOS material without a tint follows the layer's own light or dark fill", () => {
    platformMock.os = "ios";
    platformMock.desktop = false;
    platformMock.idiom = "phone";
    platformMock.version = "26.0";
    // UIKit's light or dark material is picked from the view's background: none reads as light.
    for (const [mode, dark] of [
      ["dark", true],
      ["light", false],
    ] as const) {
      colorSchemeSig.set(mode);
      selectTheme(null);
      selectTheme(apple);
      for (const layer of ["toast", "modal"] as const) {
        const view = resolveSurface({ layer });
        expect(view.materialMode).toBe("native");
        const [r, g, b, a] = parseCssColorToRgba(String(view.materialStyle.backgroundColor), 1);
        expect(a).toBeGreaterThan(0);
        expect(a).toBeLessThan(0.02);
        expect(0.2126 * r + 0.7152 * g + 0.0722 * b < 0.5).toBe(dark);
      }
    }
    colorSchemeSig.set("light");
  });

  test("an iOS material draws in a view; a base popup box is opaque", () => {
    platformMock.os = "ios";
    platformMock.desktop = false;
    platformMock.idiom = "phone";
    platformMock.version = "26.0";
    selectTheme(null);
    selectTheme(apple);
    // A view (a Sheet, a Dialog's card) carries the iOS material itself.
    const view = resolveSurface({ layer: "modal" });
    expect(view.materialMode).toBe("native");
    expect(view.platformProps.ios).toEqual({ backdropMaterial: "thick" });
    // iOS draws the named material through a backdrop blur: without one the view is clear.
    expect(view.materialStyle.backdropFilter).toBe("blur(30px)");
    expect(resolveSurface({ layer: "toast" }).materialStyle.backdropFilter).toBe("blur(30px)");
    // A base popup box (a menu's or a select's sheet) takes a style alone: it draws its own surface.
    const popup = resolveSurface({ layer: "modal", host: "popup" });
    expect(popup.materialMode).toBe("opaque");
    expect(popup.platformProps.ios).toBeUndefined();
    expect(popup.materialStyle.backdropFilter).toBeUndefined();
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

  test("an accent chosen with the theme wins over what the theme states", () => {
    accentColorSig.set("#b91c1c");
    for (const theme of [apple, shadcn, material, winui, nshGallery]) {
      selectTheme(theme, "#af52de");
      expect(resolveColor("primary")).toBe("#af52de");
      selectTheme(theme, "theme");
      expect(resolveColor("primary")).toBe(resolvePalette(theme.spec.tokens.light).primary);
      selectTheme(theme, "system");
      expect(resolveColor("primary")).toBe("#b91c1c");
    }
    // The build-time theme takes one too, and is itself again without it.
    selectTheme(null, "#af52de");
    expect(resolveColor("primary")).toBe("#af52de");
    selectTheme(null, "theme");
    expect(stateMod.currentTheme()).toBeNull();
    // A colour that does not parse leaves the theme's own primary.
    selectTheme(shadcn, "#nothing");
    expect(resolveColor("primary")).toBe(shadcn.spec.tokens.light.primary);
    accentColorSig.set(null);
  });

  test("feedback.hoverClass names the theme's hover fill for class-only nodes", () => {
    selectTheme(shadcn);
    const accent = resolveColor("accent")!;
    expect(feedback.hoverClass).toBe(`hover:bg-[color:${accent.replaceAll(/\s+/g, "_")}]`);

    selectTheme(material);
    expect(feedback.hoverClass).toContain("hover:bg-[color:color-mix(");
    expect(feedback.hoverClass).toContain("8%");
  });

  test("a control face always states a border color, so a borderless one fills its whole height", () => {
    for (const theme of ALL_THEMES) {
      selectTheme(theme);
      for (const face of ["primary", "raised"] as const) {
        expect(controlFace(face).style.borderColor, `${theme.id} ${face}`).toBeString();
      }
    }
  });

  test("resolveSurface, controlFace, surfaceHasEdgeLine and surfaceBorderBottom hit cache and invalidate on theme/mode/motion change", () => {
    const c1 = resolveSurface({ role: "card" });
    const c2 = resolveSurface({ role: "card" });
    expect(c1).toBe(c2);

    const b1 = resolveSurface({ role: "card", elevation: false });
    const b2 = resolveSurface({ role: "card", elevation: false });
    expect(b1).toBe(b2);

    const s1 = controlFace("raised").style.boxShadow;
    const s2 = controlFace("raised").style.boxShadow;
    expect(s1).toBe(s2);

    expect(resolveSurface({ layer: "dock", host: "view" }).materialMode !== "opaque").toBe(true);

    // Theme with edge lines (winui) and translucent glass (apple)
    selectTheme(winui);
    expect(resolveSurface({ role: "card" })).not.toBe(c1);
    expect(resolveSurface({ role: "card", elevation: false })).not.toBe(b1);
    expect(controlFace("raised").style.boxShadow).toBe("none");
    expect(controlFace("raised").style.boxShadow).toBe("none");

    // Apple's glass is the system glass on macOS: the platform draws it.
    selectTheme(apple);
    expect(resolveSurface({ layer: "dock", host: "view" }).materialMode !== "opaque").toBe(true);
    expect(resolveSurface({ role: "card" }).materialMode !== "opaque").toBe(false);
    expect(resolveSurface({ layer: "dock" }).style.glassEffect).toBe("regular");

    // On the web the system material cannot draw: the role draws its CSS material fill.
    platformMock.os = "web";
    selectTheme(winui);
    expect(resolveSurface({ layer: "dock" }).materialMode).toBe("css");
    expect(resolveSurface({ layer: "dock" }).materialStyle.backdropFilter).toBeDefined();
    expect(resolveSurface({ layer: "dock" }).style.backgroundColor).toBeDefined();
    platformMock.os = "macos";
    selectTheme(apple);

    // Appearance change invalidates memo tables
    const appleLightCard = resolveSurface({ role: "card" });
    const appleLightShadow = controlFace("raised").style.boxShadow;
    colorSchemeSig.set("dark");
    expect(resolveSurface({ role: "card" })).not.toBe(appleLightCard);
    expect(controlFace("raised").style.boxShadow).not.toBe(appleLightShadow);

    // Reduced motion change invalidates memo tables.
    selectTheme(winui);
    const lit = resolveSurface({ layer: "dock" });
    reduceMotionSig.set(true);
    expect(resolveSurface({ layer: "dock" })).not.toBe(lit);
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
    expect(resolveSurface({ role: "card" }).style.boxShadow).toBeUndefined();
    const afterFirstRead = tokenCalls.get("card") ?? 0;
    expect(afterFirstRead).toBe(1);
    expect(resolveSurface({ role: "card" }).style.boxShadow).toBeUndefined();
    expect(tokenCalls.get("card")).toBe(afterFirstRead);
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
 * it draws (`resolveSurface({ role }).ink`, `control("list").highlightInk`, `control("button").secondary.ink`)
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
      expect({ name, ink: resolveSurface({ role: "card" }).ink }).toEqual({
        name,
        ink: ink(colors.cardForeground),
      });
      expect({ name, ink: resolveSurface({ role: "card", elevation: false }).ink }).toEqual({
        name,
        ink: ink(colors.cardForeground),
      });
      expect({ name, ink: resolveSurface({ layer: "toast" }).ink }).toEqual({
        name,
        ink: ink(colors.popoverForeground),
      });
      expect({ name, ink: controlFace("raised").ink }).toEqual({
        name,
        ink: ink(colors.foreground),
      });
      expect({ name, ink: resolveSurface({ layer: "modal" }).ink }).toEqual({
        name,
        ink: ink(colors.foreground),
      });
    }
  });

  test("an app theme.json written before the pairs falls back to the text ink", () => {
    const file = nshGallery.theme;
    const pairKeys = new Set([
      "card-foreground",
      "popover-foreground",
      "secondary-foreground",
      "accent-foreground",
    ]);
    const strip = (vars: Record<string, string>) =>
      Object.fromEntries(Object.entries(vars).filter(([key]) => !pairKeys.has(key)));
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
    expect(resolveSurface({ role: "card" }).ink).toBe(colors.foreground);
    expect(resolveSurface({ layer: "toast" }).ink).toBe(colors.foreground);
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

  test("a list's highlight and selected fills keep foreground ink", () => {
    // Every shipped list fill is a neutral foreground state layer, so its text keeps the
    // foreground ink rather than the accent's pair.
    for (const theme of [null, shadcn, apple, material, winui] as const) {
      selectTheme(theme);
      const id = theme?.id ?? "nsh-gallery";
      expect({ id, ink: control("list").highlightInk }).toEqual({ id, ink: colors.foreground });
      expect({ id, ink: control("list").selectedInk }).toEqual({ id, ink: colors.foreground });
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
          // On a card the two are told apart by eye, not only by value.
          const onCard = (face: string) =>
            over(
              face.replace(
                /^color-mix\(in srgb, oklch\(([^)/]+)(?:\/ ([\d.]+))?\) ([\d.]+)%, transparent\)$/,
                (_, ink: string, alphaText: string | undefined, share: string) =>
                  `oklch(${ink} / ${(Number(alphaText ?? 1) * Number(share)) / 100})`,
              ),
              colors.card,
            );
          expect(
            contrastRatio(onCard(field.softFace), onCard(field.face)),
            `${theme?.id ?? "nsh-gallery"} ${mode}`,
          ).toBeGreaterThan(1.1);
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

  test("in every theme a secondary control stands off its ground, flat or raised, and an outline shows an edge and is drawn differently", () => {
    const luminance = (rgb: readonly number[]) => {
      const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const blend = (paint: string, ground: string) => {
      const [gr, gg, gb] = parseCssColorToRgba(ground, 1);
      const [r, g, b, a] = parseCssColorToRgba(paint, 1);
      return luminance([r * a + gr * (1 - a), g * a + gg * (1 - a), b * a + gb * (1 - a)]);
    };
    const contrast = (one: number, other: number) =>
      (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);
    for (const theme of [nshGallery, apple, material, shadcn, winui]) {
      selectTheme(theme);
      for (const mode of ["light", "dark"] as const) {
        colorSchemeSig.set(mode);
        const { secondary, outline } = control("button");
        const at = `${theme.id} ${mode}`;
        const outlineEdge = outline.edge;
        expect(outline.style.borderColor, at).toBe(outlineEdge);
        expect(outline.style, at).not.toEqual(secondary.style);
        expect(outline.style.backgroundColor, at).not.toBe(secondary.style.backgroundColor);
        // A state layer replaces a fill, so a filled outline states its own hover and press.
        if (outline.style.backgroundColor !== "transparent") {
          expect(outline.hover, at).not.toBeNull();
          expect(outline.press, at).not.toBeNull();
          for (const ground of [colors.background, colors.card]) {
            const [rest, hover, press] = [
              outline.style.backgroundColor as string,
              outline.hover!,
              outline.press!,
            ].map((paint) => blend(paint, ground));
            expect(contrast(hover!, rest!), `${at} outline hover`).toBeGreaterThan(1.05);
            expect(contrast(press!, rest!), `${at} outline press`).toBeGreaterThan(
              contrast(hover!, rest!),
            );
          }
        }
        // NSH Gallery's and WinUI's are the raised face: its edge tells it from the page, not its
        // fill, and the gallery's adds a shadow.
        expect(secondary.raised, at).toBe(theme === nshGallery || theme === winui);
        if (secondary.raised) {
          expect(secondary.style, at).toEqual(controlFace("raised").style);
          if (theme === nshGallery) expect(secondary.style.boxShadow, at).toBeTruthy();
          for (const ground of [colors.background, colors.card]) {
            const edge = blend(secondary.style.borderColor as string, ground);
            expect(contrast(edge, blend(ground, ground)), `${at} edge`).toBeGreaterThan(1.07);
            expect(contrast(blend(outlineEdge, ground), blend(ground, ground)), at).toBeGreaterThan(
              1.2,
            );
          }
          continue;
        }
        expect({
          at,
          border: secondary.style.borderColor,
          shadow: secondary.style.boxShadow,
        }).toEqual({
          at,
          border: "transparent",
          shadow: "none",
        });
        for (const ground of [colors.background, colors.card]) {
          const page = blend(ground, ground);
          const rest = blend(secondary.style.backgroundColor as string, ground);
          expect(contrast(rest, page), at).toBeGreaterThan(1.07);
          expect(contrast(blend(outlineEdge, ground), page), `${at} outline`).toBeGreaterThan(1.2);
          if (secondary.hover === null) continue;
          expect(contrast(blend(secondary.hover, ground), rest), `${at} hover`).toBeGreaterThan(
            1.05,
          );
        }
      }
    }
  });

  test("a secondary control's content takes the pair of its fill, else the text's ink", () => {
    selectTheme(null);
    expect(control("button").secondary.ink).toBe(colors.foreground);
    selectTheme(material);
    expect(control("button").secondary.ink).toBe(colors.secondaryForeground);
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
  const surfaceRoles = ["card", "chrome", "inset", "overlay", "modal", "hint", "dock"] as const;
  const surfaceLayerOf = {
    chrome: "chrome",
    overlay: "toast",
    modal: "modal",
    hint: "tooltip",
    dock: "dock",
  } as const;
  const surfaceOf = (role: (typeof surfaceRoles)[number]) =>
    role === "card" || role === "inset"
      ? resolveSurface({ role })
      : resolveSurface({ layer: surfaceLayerOf[role], host: "view" });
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
      for (const key of Object.keys(value).toSorted())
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
        const surfaces = Object.fromEntries(surfaceRoles.map((r) => [r, plain(surfaceOf(r))]));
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
    const { colors: focusColors, alpha: withAlpha } = colorsMod;
    expect(feedbackMod.feedback.focusRing()).toMatchObject({
      borderColor: focusColors.ring,
      outlineStyle: "solid",
      outlineWidth: 3,
      outlineOffset: 0,
      outlineColor: withAlpha(focusColors.ring, 0.5),
    });
    selectTheme(null);
  });

  test("part defaults match omitted parts and keep macOS material names per layer", () => {
    const originalOs = platformMock.os;
    const originalVersion = platformMock.version;
    try {
      stateMod.declareWindowBackdrop("none");
      for (const theme of ALL_THEMES) {
        for (const scheme of ["light", "dark"] as const) {
          colorSchemeSig.set(scheme);
          for (const [os, version] of [
            ["macos", "26.0"],
            ["ios", "26.0"],
            ["windows", "11"],
            ["web", "1"],
          ] as const) {
            platformMock.os = os;
            platformMock.version = version;
            selectTheme(null);
            selectTheme(theme);
            expect(resolveSurface({ layer: "chrome", part: "sidebar" })).toEqual(
              resolveSurface({ layer: "chrome" }),
            );
            expect(resolveSurface({ layer: "popover", part: "menu" })).toEqual(
              resolveSurface({ layer: "popover" }),
            );
            expect(resolveSurface({ layer: "modal", part: "dialog" })).toEqual(
              resolveSurface({ layer: "modal" }),
            );
          }
        }
      }

      platformMock.os = "macos";
      platformMock.version = "26.0";
      colorSchemeSig.set("light");
      selectTheme(apple);
      const materialOfPart = (layer: "chrome" | "popover" | "modal", part: string) =>
        resolveSurface({ layer, part } as never).platformProps.macos?.backdrop;
      expect(materialOfPart("chrome", "sidebar")).toMatchObject({
        material: "sidebar",
        blending: "behindWindow",
      });
      expect(materialOfPart("chrome", "titlebar")).toMatchObject({ material: "titlebar" });
      const header = resolveSurface({ layer: "chrome", part: "header" });
      const nestedHeader = resolveSurface({ layer: "chrome", part: "header", nested: true });
      const nestedSidebar = resolveSurface({ layer: "chrome", nested: true });
      expect(nestedHeader.request).toMatchObject({ layer: "chrome", part: "header", nested: true });
      expect(nestedSidebar.request).toEqual({ layer: "chrome", nested: true });
      expect(nestedHeader).not.toBe(nestedSidebar);
      expect(header.platformProps.macos?.backdrop).toEqual({
        material: "headerView",
        blending: "withinWindow",
      });
      expect(materialOfPart("popover", "menu")).toMatchObject({ material: "menu" });
      expect(materialOfPart("popover", "popover")).toMatchObject({ material: "popover" });
      expect(materialOfPart("modal", "dialog")).toMatchObject({ material: "popover" });
      expect(materialOfPart("modal", "fullscreen")).toMatchObject({
        material: "fullScreenUI",
      });
    } finally {
      stateMod.declareWindowBackdrop("none");
      platformMock.os = originalOs;
      platformMock.version = originalVersion;
      selectTheme(null);
    }
  });

  test("header never takes window material or system glass", () => {
    const originalOs = platformMock.os;
    const originalVersion = platformMock.version;
    try {
      stateMod.declareWindowBackdrop("sidebar");
      for (const theme of ALL_THEMES) {
        for (const [os, version] of [
          ["macos", "26.0"],
          ["ios", "26.0"],
          ["windows", "11"],
          ["android", "33"],
          ["linux", "1"],
          ["web", "1"],
        ] as const) {
          platformMock.os = os;
          platformMock.version = version;
          selectTheme(null);
          selectTheme(theme);
          const header = resolveSurface({ layer: "chrome", part: "header" });
          expect(header.materialMode).not.toBe("window");
          expect(header.materialMode).not.toBe("glass");
        }
      }
    } finally {
      stateMod.declareWindowBackdrop("none");
      platformMock.os = originalOs;
      platformMock.version = originalVersion;
      selectTheme(null);
    }
  });

  test("only Apple on macOS draws the selection, header and full-screen materials, and no theme loses its selected fill", () => {
    const originalOs = platformMock.os;
    const originalVersion = platformMock.version;
    try {
      for (const theme of ALL_THEMES) {
        for (const platform of ["macos", "ios", "windows", "web"] as const) {
          platformMock.os = platform;
          platformMock.version = platform === "windows" ? "11" : "26.0";
          colorSchemeSig.set("light");
          selectTheme(null);
          selectTheme(theme);
          const list = control("list");
          const selected = theme.id === "apple" && platform === "macos";
          // The fills never change: a table's rows take classes only and still read them.
          expect(list.selectedClass).toContain("selected:bg-");
          expect(list.selected).not.toBe("transparent");
          expect(list.selectedRow).toEqual(
            selected
              ? {
                  class: "",
                  platformProps: {
                    macos: { backdrop: { material: "selection", blending: "withinWindow" } },
                  },
                }
              : { class: list.selectedClass, platformProps: {} },
          );
          expect(contentHeaderSurface() !== null).toBe(selected);
          expect(fullscreenModalSurface() !== null).toBe(selected);
        }
      }
    } finally {
      platformMock.os = originalOs;
      platformMock.version = originalVersion;
      selectTheme(null);
    }
  });
});

describe("theme.json metrics, type, focus and durations", () => {
  const themeWithVars = (vars: Record<string, string | undefined>, theme = nshGallery) => {
    const base = theme.theme;
    const themeVars = { ...base.cssVars.theme } as Record<string, string>;
    for (const [key, value] of Object.entries(vars)) {
      if (value === undefined) delete themeVars[key];
      else themeVars[key] = value;
    }
    return {
      ...theme,
      theme: { ...base, cssVars: { ...base.cssVars, theme: themeVars } },
    };
  };

  test("runtime values match every theme spec (pointer tier)", () => {
    for (const theme of ALL_THEMES) {
      selectTheme(theme);
      const spec = theme.spec;
      expect(metrics.height, theme.id).toEqual(spec.metrics.height.pointer);
      expect(metrics.icon, theme.id).toEqual(spec.metrics.icon.pointer);
      expect(metrics.density, theme.id).toEqual(spec.metrics.density.pointer);
      expect(metrics.control, theme.id).toEqual(spec.metrics.control.pointer);
      expect(metrics.item, theme.id).toEqual(spec.metrics.item.pointer);
      expect(metrics.hit, theme.id).toBe(spec.metrics.hit.pointer);
      expect(hitTarget(), theme.id).toBe(spec.metrics.hit.pointer);
      expect(controlHeight.sm, theme.id).toBe(spec.metrics.height.pointer.sm);
      expect(iconSize.lg, theme.id).toBe(spec.metrics.icon.pointer.lg);
      expect(stroke.hairline, theme.id).toBe(snapStroke(spec.metrics.stroke.hairline));
      expect(stroke.control, theme.id).toBe(snapStroke(spec.metrics.stroke.control));
      for (const role of Object.keys(
        spec.metrics.typography,
      ) as (keyof typeof spec.metrics.typography)[]) {
        expect(font.size(role), `${theme.id} ${role}`).toBe(
          SHARED_TYPE_SCALE[role].fontSize.pointer,
        );
        expect(font.lineHeight(role), `${theme.id} ${role}`).toBe(
          SHARED_TYPE_SCALE[role].lineHeight.pointer,
        );
        expect(font.weight(role), `${theme.id} ${role}`).toBe(
          spec.metrics.typography[role].fontWeight,
        );
        expect(font.letterSpacing(role), `${theme.id} ${role}`).toBe(
          spec.metrics.typography[role].letterSpacing,
        );
      }
      const ring = feedback.focusRing();
      expect(ring.outlineWidth, theme.id).toBe(spec.feedback.focus.width);
      expect(ring.outlineOffset, theme.id).toBe(
        spec.feedback.focus.offset + (spec.feedback.focus.style === "double" ? RING_SEPARATOR : 0),
      );
      for (const role of ["instant", "fast", "base", "slow", "slower"] as const) {
        expect(motion[role].duration, `${theme.id} ${role}`).toBe(spec.motion[role].duration);
      }
      expect(motion.exitSpec("popoverEnter").duration, theme.id).toBe(
        spec.motion[exitRole(spec.motion.presets.popoverEnter.timing)].duration,
      );
      expect(motion.transition("opacity", "base").transitionDuration, theme.id).toBe(
        spec.motion.base.duration,
      );
    }
    selectTheme(null);
  });

  test("token overrides win over the spec for metrics, type, stroke, focus and motion", () => {
    selectTheme(
      themeWithVars({
        "height-md": "40px",
        "height-lg": "52px",
        "icon-md": "24px",
        "density-pad": "20px",
        "control-gap": "14px",
        "item-inset": "10px",
        hit: "48px",
        "stroke-hairline": "2px",
        "stroke-control": "3px",
        "text-body": "18px",
        "text-body--line-height": "26px",
        "text-body--font-weight": "700",
        "text-body--letter-spacing": "1.5px",
        "focus-width": "5px",
        "focus-offset": "4px",
        "duration-fast": "777",
        "duration-instant": "333",
      }),
    );
    expect(controlHeight.md).toBe(40);
    expect(controlHeight.lg).toBe(52);
    expect(iconSize.md).toBe(24);
    expect(metrics.density.pad).toBe(20);
    expect(metrics.control.gap).toBe(14);
    expect(metrics.item.inset).toBe(10);
    expect(metrics.hit).toBe(48);
    expect(hitTarget()).toBe(48);
    expect(stroke.hairline).toBe(snapStroke(2));
    expect(stroke.control).toBe(snapStroke(3));
    expect(font.size("body")).toBe(18);
    expect(font.lineHeight("body")).toBe(26);
    expect(font.weight("body")).toBe(700);
    expect(font.letterSpacing("body")).toBe(1.5);
    const ring = feedback.focusRing();
    expect(ring.outlineWidth).toBe(5);
    expect(ring.outlineOffset).toBe(4);
    expect(motion.fast.duration).toBe(777);
    expect(motion.base.duration).toBe(nshGallery.spec.motion.base.duration);
    expect(motion.transition("opacity", "fast").transitionDuration).toBe(777);
    expect(motion.preset("popoverEnter").timing.duration).toBe(777);
    expect(motion.preset("popoverEnter").exitRole).toBe("instant");
    expect(motion.exitSpec("popoverEnter").duration).toBe(333);

    // A press timing stated by the preset stays spec-authored; a theme without one
    // falls back to motion.instant, which is token-backed.
    const pressTiming = nshGallery.spec.motion.presets.press?.timing?.duration ?? -1;
    expect(pressTiming).toBe(180);
    expect(motion.pressTiming.duration).toBe(pressTiming);
    expect(motion.transition("opacity", "press").transitionDuration).toBe(pressTiming);
    selectTheme(
      themeWithVars(
        {
          "duration-instant": "333",
          "height-md": "40px",
        },
        shadcn,
      ),
    );
    expect(controlHeight.md).toBe(40);
    expect(motion.pressTiming.duration).toBe(333);
    expect(motion.transition("opacity", "press").transitionDuration).toBe(333);
    selectTheme(null);
  });

  test("missing tokens fall back to the spec", () => {
    selectTheme(
      themeWithVars({
        "height-md": undefined,
        "height-lg": undefined,
        "icon-md": undefined,
        "density-pad": undefined,
        "control-gap": undefined,
        "item-inset": undefined,
        hit: undefined,
        "stroke-hairline": undefined,
        "text-body": undefined,
        "text-body--line-height": undefined,
        "text-body--font-weight": undefined,
        "text-body--letter-spacing": undefined,
        "focus-width": undefined,
        "focus-offset": undefined,
        "duration-fast": undefined,
      }),
    );
    const spec = nshGallery.spec;
    expect(controlHeight.md).toBe(spec.metrics.height.pointer.md);
    expect(controlHeight.lg).toBe(spec.metrics.height.pointer.lg);
    expect(iconSize.md).toBe(spec.metrics.icon.pointer.md);
    expect(metrics.density.pad).toBe(spec.metrics.density.pointer.pad);
    expect(metrics.control.gap).toBe(spec.metrics.control.pointer.gap);
    expect(metrics.item.inset).toBe(spec.metrics.item.pointer.inset);
    expect(metrics.hit).toBe(spec.metrics.hit.pointer);
    expect(stroke.hairline).toBe(snapStroke(spec.metrics.stroke.hairline));
    expect(font.size("body")).toBe(SHARED_TYPE_SCALE.body.fontSize.pointer);
    expect(font.lineHeight("body")).toBe(SHARED_TYPE_SCALE.body.lineHeight.pointer);
    expect(font.weight("body")).toBe(spec.metrics.typography.body.fontWeight);
    expect(font.letterSpacing("body")).toBe(spec.metrics.typography.body.letterSpacing);
    expect(feedback.focusRing().outlineWidth).toBe(spec.feedback.focus.width);
    expect(motion.fast.duration).toBe(spec.motion.fast.duration);
    selectTheme(null);
  });

  test("grouped metrics keep identity per epoch and refresh on theme change", () => {
    selectTheme(nshGallery);
    const height = metrics.height;
    const icon = metrics.icon;
    const density = metrics.density;
    const controlMetrics = metrics.control;
    const item = metrics.item;
    expect(metrics.height).toBe(height);
    expect(metrics.icon).toBe(icon);
    expect(metrics.density).toBe(density);
    expect(metrics.control).toBe(controlMetrics);
    expect(metrics.item).toBe(item);
    expect(metrics.font).toBe(font);
    selectTheme(shadcn);
    expect(metrics.height).not.toBe(height);
    expect(metrics.icon).not.toBe(icon);
    expect(metrics.density).not.toBe(density);
    expect(metrics.control).not.toBe(controlMetrics);
    expect(metrics.item).not.toBe(item);
    selectTheme(null);
  });
});

describe("state slots", () => {
  /** `shadcn` with the hard-shadow press of a theme that pushes its controls down. */
  const pushed = defineTheme({
    id: "pushed",
    label: "Pushed",
    extends: shadcn.spec,
    tokens: {
      light: { "chart-2": "oklch(0.6 0.118 184.704)" },
      dark: { "chart-2": "oklch(0.6 0.118 184.704)" },
    },
    feedback: {
      hover: { primary: { face: "oklch(0.3 0 0)" } },
      press: { translateX: 1, translateY: 2, primary: { shadow: null } },
    },
    controls: {
      button: { outline: { shade: { face: "raised" }, pressShade: "none" } },
      switch: { trackOffShade: { face: "raised" } },
    },
  });

  test("a press travels at a scale of 1, and stays still when motion is reduced", () => {
    selectTheme(nshGallery);
    expect(feedback.press("ghost").activeStyle.transform).toEqual([{ scale: 0.97 }]);
    selectTheme(pushed);
    const travel = [{ translateX: 1 }, { translateY: 2 }];
    expect(pushed.spec.feedback.press.scale).toBe(1);
    expect(feedback.press("primary").activeStyle.transform).toEqual(travel);
    expect(feedback.press("ghost", { compact: true }).activeStyle.transform).toEqual(travel);
    reduceMotionSig.set(true);
    expect(feedback.press("primary").activeStyle.transform).toBeUndefined();
    reduceMotionSig.set(false);
    selectTheme(null);
  });

  test("the primary takes the theme's hover fill, or fades its own", () => {
    selectTheme(nshGallery);
    expect(feedback.hoverPrimary()).toEqual({
      opacity: nshGallery.spec.feedback.hover.faceOpacity,
    });
    selectTheme(pushed);
    expect(feedback.hoverPrimary()).toEqual({
      backgroundColor: "oklch(0.3 0 0)",
      backgroundImage: "none",
    });
    selectTheme(material);
    expect(feedback.hoverPrimary().backgroundImage).toContain("linear-gradient");
    selectTheme(null);
  });

  test("a press keeps the resting shadow unless the theme states its own", () => {
    selectTheme(nshGallery);
    expect(feedback.press("primary").activeStyle.boxShadow).toBe(
      controlFace("primary").style.boxShadow,
    );
    expect(control("button").outline.pressShadow).toBeNull();
    selectTheme(pushed);
    expect(feedback.press("primary").activeStyle.boxShadow).toBe("none");
    expect(control("button").outline.style.boxShadow).not.toBe("none");
    expect(control("button").outline.pressShadow).toBe("none");
    selectTheme(null);
  });

  test("the off track takes the shade the theme names", () => {
    selectTheme(nshGallery);
    expect(control("switch").trackOffShadow).toBe(
      resolveSurface({ role: "inset" }).style.boxShadow!,
    );
    selectTheme(pushed);
    expect(control("switch").trackOffShadow).toBe(controlFace("raised").style.boxShadow!);
    selectTheme(null);
  });

  test("a chosen box, a groove and a slider's run take the theme's own values", () => {
    const boxed = defineTheme({
      id: "boxed",
      label: "Boxed",
      extends: shadcn.spec,
      controls: {
        choice: {
          checked: { face: "background", edge: "foreground", ink: "destructive" },
          radio: { checked: { face: "background", ink: "destructive" } },
        },
        track: { corner: 0 },
        slider: { range: "transparent", thumb: { corner: 2 } },
      },
    });
    selectTheme(nshGallery);
    expect(control("choice").checkedInk).toBe(controlFace("primary").ink);
    expect(control("choice").radioInk).toBeNull();
    expect(control("track").corner).toBe(999);
    expect(control("slider").range).toBeNull();
    selectTheme(boxed);
    expect(control("choice").checkedStyle?.borderColor).toBe(colors.foreground);
    expect(control("choice").checkedInk).toBe(colors.destructive);
    expect(control("choice").radioInk).toBe(colors.destructive);
    expect(control("track").corner).toBe(0);
    expect(control("slider").range).toBe("transparent");
    expect(control("slider").thumbCorner).toBe(2);
    selectTheme(null);
  });

  test("a palette may state its chart series; the rest follow the ramp", () => {
    const ours = nshGallery.theme.cssVars.light;
    expect(ours["chart-2"]).toBe("var(--info)");
    expect(shadcn.theme.cssVars.light["chart-1"]).toBe("oklch(0.87 0 0)");
    expect(pushed.theme.cssVars.light["chart-2"]).toBe("oklch(0.6 0.118 184.704)");
    selectTheme(pushed);
    expect(chart.chart2).toBe("oklch(0.6 0.118 184.704)");
    selectTheme(null);
  });
});
