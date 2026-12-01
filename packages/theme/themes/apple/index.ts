/**
 * Apple HIG / UIKit theme (`systemBlue`, continuous corners, Liquid Glass) as a sparse Theme v5
 * override over `base` (`docs/theme.md`).
 */
import { defineTheme, type IosBackdropMaterial, type MaterialSpec } from "../../schema";
import { base } from "../nsh-gallery";

/**
 * One Apple glass recipe. Deliberately omits `macos.backdrop` so macOS 26+ uses native
 * `NSGlassEffectView` (`glassEffect` + `glassTintColor`), while earlier macOS and web fall back to
 * `backdropFilter`. Specular is per appearance, so each mode carries a full material.
 */
function appleGlass(
  glass: "regular" | "clear",
  blur: number,
  saturate: number,
  minOpacity: number,
  ios: IosBackdropMaterial,
  mode: "light" | "dark",
): MaterialSpec {
  return {
    kind: "glass",
    glass,
    blur,
    saturate,
    minOpacity,
    ios,
    specular: mode === "light" ? "oklch(1 0 0 / 0.55)" : "oklch(1 0 0 / 0.16)",
  };
}

export const apple = defineTheme({
  id: "apple",
  label: "Apple",
  extends: base,
  // UIKit's own controls on iOS: `UISwitch`, `UISegmentedControl`, `UIDatePicker` (see README).
  systemControls: ["ios"],
  tokens: {
    radius: { control: 8, container: 12, modal: 16, curve: "continuous" },
    fixed: { scrim: "oklch(0 0 0 / 0.4)" },
    light: {
      background: "oklch(1 0 0)",
      card: "oklch(1 0 0)",
      popover: "oklch(1 0 0)",
      muted: "oklch(0.93459 0.00268 286.348)",
      surface: "oklch(0.95241 0.00133 286.375)",
      foreground: "oklch(0 0 0)",
      "muted-foreground": "oklch(0.6347 0.0059 286.23)",
      faint: "oklch(0.82403 0.00276 286.339)",
      primary: "oklch(0.60276 0.21771 257.424)",
      "primary-foreground": "oklch(1 0 0)",
      secondary: "oklch(0.95241 0.00133 286.375)",
      accent: "oklch(0.93459 0.00268 286.348)",
      border: "oklch(0.89478 0.00135 286.373)",
      line: "oklch(0.89478 0.00135 286.373)",
      input: "oklch(0.82715 0.00276 286.339)",
      ring: "oklch(0.60276 0.21771 257.424)",
      info: "oklch(0.60276 0.21771 257.424)",
      success: "oklch(0.55845 0.14614 147.502)",
      warning: "oklch(0.54737 0.14708 48.886)",
      destructive: "oklch(0.65421 0.23214 28.659)",
    },
    dark: {
      background: "oklch(0 0 0)",
      card: "oklch(0.22728 0.00382 286.092)",
      popover: "oklch(0.2939 0.00358 286.177)",
      muted: "oklch(0.31868 0.00703 285.994)",
      surface: "oklch(0.31868 0.00703 285.994)",
      foreground: "oklch(1 0 0)",
      "muted-foreground": "oklch(0.68188 0.01016 286.127)",
      faint: "oklch(0.46933 0.00797 286.089)",
      primary: "oklch(0.62425 0.20558 255.486)",
      "primary-foreground": "oklch(1 0 0)",
      secondary: "oklch(0.31868 0.00703 285.994)",
      accent: "oklch(0.31868 0.00703 285.994)",
      border: "oklch(0.3301 0.00522 286.11)",
      line: "oklch(0.3301 0.00522 286.11)",
      input: "oklch(0.36496 0.00509 286.145)",
      ring: "oklch(0.62425 0.20558 255.486)",
      info: "oklch(0.62425 0.20558 255.486)",
      success: "oklch(0.75555 0.20825 146.984)",
      warning: "oklch(0.78237 0.17106 67.223)",
      destructive: "oklch(0.6633 0.22361 28.292)",
    },
    tintAlpha: { light: 0.12, dark: 0.12 },
    chart: {
      light: [
        "oklch(0.60276 0.21771 257.424)",
        "oklch(0.73032 0.19438 147.444)",
        "oklch(0.76524 0.17521 62.574)",
        "oklch(0.61489 0.21292 312.411)",
        "oklch(0.65421 0.23214 28.659)",
      ],
      dark: [
        "oklch(0.62425 0.20558 255.486)",
        "oklch(0.75555 0.20825 146.984)",
        "oklch(0.78237 0.17106 67.223)",
        "oklch(0.65605 0.22741 312.416)",
        "oklch(0.6633 0.22361 28.292)",
      ],
    },
  },
  metrics: {
    height: { touch: { sm: 32, md: 44, lg: 56 } },
    density: { pointer: { pad: 16, gap: 12 }, touch: { pad: 16, gap: 12 } },
    item: { touch: { inset: 0, pad: 16 } },
    stroke: { hairline: 0.5, control: 1 },
  },
  elevation: {
    light: {
      sm: "0 1px 2px oklch(0 0 0 / 0.12)",
      md: null,
      lg: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 8px 24px oklch(0 0 0 / 0.14)",
      xl: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 18px 48px oklch(0 0 0 / 0.2)",
      inset: null,
      edgeSurface: "0 0 0 0.5px oklch(0 0 0 / 0.08)",
      edgeAccent: null,
    },
    dark: {
      sm: "0 1px 2px oklch(0 0 0 / 0.2)",
      md: null,
      lg: "0 0 0 0.5px oklch(1 0 0 / 0.1), 0 8px 24px oklch(0 0 0 / 0.38)",
      xl: "0 0 0 0.5px oklch(1 0 0 / 0.1), 0 18px 48px oklch(0 0 0 / 0.5)",
      inset: null,
      edgeSurface: "0 0 0 0.5px oklch(1 0 0 / 0.1)",
      edgeAccent: null,
    },
  },
  surfaces: {
    card: { shadow: null },
    chrome: {
      shadow: null,
      light: { background: "oklch(0.96257 0.00665 286.274)", border: "line" },
      dark: { background: "oklch(0.22728 0.00382 286.092)", border: "line" },
    },
    inset: {
      border: "input",
      shadow: null,
      light: { background: "oklch(0.96257 0.00665 286.274)" },
      dark: { background: "oklch(0.29471 0.00718 285.951)" },
    },
    channel: {
      border: "transparent",
      shadow: null,
      light: { background: "surface" },
      dark: { background: "oklch(0.29471 0.00718 285.951)" },
    },
    raised: {
      background: { color: "surface", alpha: 0.72 },
      light: {
        border: "transparent",
        borderTop: "transparent",
        borderBottom: "transparent",
        shadow: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.12)",
        material: appleGlass("regular", 24, 1.8, 0.68, "thin", "light"),
      },
      dark: {
        border: "transparent",
        borderTop: "transparent",
        borderBottom: "transparent",
        shadow: "0 0 0 0.5px oklch(1 0 0 / 0.1), 0 1px 2px oklch(0 0 0 / 0.2)",
        material: appleGlass("regular", 24, 1.8, 0.68, "thin", "dark"),
      },
    },
    plate: {
      border: "transparent",
      light: {
        background: "card",
        border: "transparent",
        shadow: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.12)",
      },
      dark: {
        background: "surface",
        border: "transparent",
        shadow: "0 0 0 0.5px oklch(1 0 0 / 0.1), 0 1px 2px oklch(0 0 0 / 0.2)",
      },
    },
    // Reading panels (menus, popovers, dialogs, tooltips) carry no `liquid-glass` refraction and keep a
    // fill that reads on its own: where the backdrop blur is missing (Safari on the web), the content
    // behind must not show through the text, and the refraction pass drew a light, inverted panel
    // there (#507). Only the decorative `glass` layer refracts.
    overlay: {
      border: "transparent",
      light: {
        background: { color: "popover", alpha: 0.88 },
        shadow: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 8px 24px oklch(0 0 0 / 0.14)",
        material: appleGlass("regular", 30, 1.9, 0.64, "regular", "light"),
      },
      dark: {
        background: { color: "popover", alpha: 0.88 },
        shadow: "0 0 0 0.5px oklch(1 0 0 / 0.1), 0 8px 24px oklch(0 0 0 / 0.38)",
        material: appleGlass("regular", 30, 1.9, 0.64, "regular", "dark"),
      },
    },
    modal: {
      border: "transparent",
      light: {
        background: { color: "card", alpha: 0.9 },
        shadow: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 18px 48px oklch(0 0 0 / 0.2)",
        material: appleGlass("regular", 36, 1.8, 0.72, "thick", "light"),
      },
      dark: {
        background: { color: "popover", alpha: 0.9 },
        shadow: "0 0 0 0.5px oklch(1 0 0 / 0.1), 0 18px 48px oklch(0 0 0 / 0.5)",
        material: appleGlass("regular", 36, 1.8, 0.72, "thick", "dark"),
      },
    },
    inverse: {
      background: { color: "popover", alpha: 0.88 },
      foreground: "foreground",
      border: "transparent",
      light: {
        shadow: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 8px 24px oklch(0 0 0 / 0.14)",
        material: appleGlass("regular", 28, 1.8, 0.68, "regular", "light"),
      },
      dark: {
        shadow: "0 0 0 0.5px oklch(1 0 0 / 0.1), 0 8px 24px oklch(0 0 0 / 0.38)",
        material: appleGlass("regular", 28, 1.8, 0.68, "regular", "dark"),
      },
    },
    glass: {
      background: { color: "popover", alpha: 0.6 },
      // Clears the base `blur(20px)` so this layer's material writes `blur(26px) saturate(200%)`.
      backdropFilter: null,
      effect: { kind: "liquid-glass", intensity: 0.5 },
      light: {
        background: { color: "popover", alpha: 0.6 },
        shadow: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.12)",
        material: appleGlass("clear", 26, 2, 0.58, "ultraThin", "light"),
      },
      dark: {
        background: { color: "popover", alpha: 0.6 },
        shadow: "0 0 0 0.5px oklch(1 0 0 / 0.1), 0 1px 2px oklch(0 0 0 / 0.2)",
        material: appleGlass("clear", 26, 2, 0.58, "ultraThin", "dark"),
      },
    },
    accent: {
      shadow: null,
      light: { border: "transparent", borderBottom: "transparent" },
      dark: { border: "transparent", borderBottom: "transparent" },
    },
    fill: {
      shadow: null,
      light: { background: "primary", gradient: null, border: "transparent" },
      dark: { background: "primary", gradient: null, border: "transparent" },
    },
  },
  feedback: {
    hover: {
      fill: { color: "foreground", alpha: 0.06 },
      surface: {
        light: {
          background: { color: "foreground", alpha: 0.06 },
          border: "transparent",
          borderTop: "transparent",
          borderBottom: "transparent",
          shadow: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.12)",
        },
        dark: {
          background: { color: "foreground", alpha: 0.06 },
          border: "transparent",
          borderTop: "transparent",
          borderBottom: "transparent",
          shadow: "0 0 0 0.5px oklch(1 0 0 / 0.1), 0 1px 2px oklch(0 0 0 / 0.2)",
        },
      },
    },
    press: {
      scale: 0.97,
      surface: {
        shadow: null,
        light: { background: { color: "foreground", alpha: 0.16 }, border: "transparent" },
        dark: { background: { color: "foreground", alpha: 0.2 }, border: "transparent" },
      },
      accent: { opacity: 0.72 },
    },
    disabled: {
      contentOpacity: 0.4,
      surface: {
        light: { shadow: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.12)" },
        dark: { shadow: "0 0 0 0.5px oklch(1 0 0 / 0.1), 0 1px 2px oklch(0 0 0 / 0.2)" },
      },
    },
  },
  motion: {
    spring: { stiffness: 360, damping: 30, mass: 1 },
    springs: {
      snappy: { stiffness: 520, damping: 34, mass: 1 },
      smooth: { stiffness: 340, damping: 34, mass: 1 },
      bouncy: { stiffness: 380, damping: 26, mass: 1 },
    },
    presets: {
      popoverEnter: { fromScale: 0.94, fromY: -4, timing: "fast", spring: "smooth" },
      dialogEnter: { fromScale: 0.94, fromY: 8, timing: "default", spring: "bouncy" },
      indicatorGlide: { timing: "fast", spring: "snappy" },
      reveal: { spring: "smooth" },
      press: { spring: "snappy" },
      themeSwitch: { kind: "dissolve", duration: 240 },
    },
  },
  controls: {
    button: {
      corner: {
        sm: { pointer: 5, touch: "full" },
        md: { pointer: 6, touch: "full" },
        lg: { pointer: 8, touch: "full" },
      },
      selected: { face: { tint: "brand" }, ink: "brand" },
      secondary: { face: "surface", edge: "none" },
      destructive: { edge: "none" },
      shade: "none",
    },
    badge: { corner: "full", field: { corner: "full" } },
    field: {
      ground: { light: "card", dark: "surface" },
      focus: { color: "ring" },
    },
    choice: {
      corner: { pointer: 4, touch: 7 },
      cell: "full",
      face: { light: "card", dark: "surface" },
      shade: "none",
    },
    switch: {
      track: { pointer: [54, 24], touch: [63, 28] },
      trackOffFace: {
        light: "oklch(0.928 0.004 286.3)",
        dark: "oklch(0.29471 0.00718 285.951)",
      },
      small: {
        track: { pointer: [40, 18], touch: [48, 22] },
        knob: { pointer: [23, 14], touch: [28, 18] },
      },
      edge: { off: 0, on: 0, color: "none" },
      knob: {
        size: { pointer: [31, 20], touch: [37, 24] },
        pressed: "same",
        background: "primary-foreground",
        gradient: null,
        border: "transparent",
        checkedBackground: "primary-foreground",
        checkedBorder: "transparent",
      },
    },
    slider: {
      rail: { pointer: 4, touch: 6 },
      band: { pointer: 24, touch: 32 },
      face: { light: "muted", dark: "oklch(0.34609 0.00689 286.034)" },
      shade: "none",
      edge: { color: "border", width: 0 },
      knob: {
        size: { pointer: [20, 16], touch: [37, 24] },
        pressed: { pointer: [20, 16], touch: [49, 32] },
        background: "primary-foreground",
        gradient: null,
        border: "border",
      },
    },
    spinner: { trackOpacity: 0 },
    list: { item: { edge: "none" } },
    tabs: {
      track: {
        face: { light: "oklch(0.946 0.004 286.3)", dark: "oklch(0.29471 0.00718 285.951)" },
      },
    },
    menubar: { bar: "none" },
    well: { edge: "none" },
  },
  meta: {
    overview:
      "Apple Human Interface Guidelines / UIKit system palette (`systemBlue`, `systemBackground`, `label`) with Retina 0.5px hairlines, continuous corners, and layered Liquid Glass: native regular/clear glass (prioritizing macOS 26+ NSGlassEffectView), iOS backdrop materials, saturate blur, specular hairlines, and a rounded-rect refraction shader.",
    elevationNote:
      "Apple Liquid Glass depth: `raised` (regular / thin, blur 24), `overlay` (regular / regular, blur 30, fill 0.88), `modal` (regular / thick, blur 36, fill 0.90), `inverse` (regular / regular, blur 28, fill 0.88), and `glass` (clear / ultraThin, blur 26, liquid-glass 0.50). Reading panels carry no refraction and a fill that reads without the blur. Each fill stays at or above its material minOpacity; `macos.backdrop` is omitted so NSGlassEffectView renders natively on macOS 26+. Motion uses snappy, smooth, and bouncy springs.",
    dos: [
      "Respect pointer (macOS) vs touch (iOS 44pt hit target) metrics and continuous squircle corners.",
      "Spread `platformProps` on native glass views (`surface().platformProps`).",
    ],
    donts: ["Do not replace Retina 0.5px hairlines with thick borders or circular corners."],
    contrastWaivers: [
      { fg: "muted-foreground", bg: "background", source: "Apple secondaryLabel (#3C3C43 at 60%)" },
      { fg: "muted-foreground", bg: "muted", source: "Apple secondaryLabel (#3C3C43 at 60%)" },
      { fg: "muted-foreground", bg: "card", source: "Apple secondaryLabel (#3C3C43 at 60%)" },
      { fg: "muted-foreground", bg: "surface", source: "Apple secondaryLabel (#3C3C43 at 60%)" },
      { fg: "primary-foreground", bg: "primary", source: "white on Apple systemBlue" },
      { fg: "primary-foreground", bg: "surface.accent", source: "white on Apple systemBlue" },
      { fg: "primary-foreground", bg: "surface.fill", source: "white on Apple systemBlue" },
      { fg: "brand", bg: "background", source: "Apple systemBlue links" },
    ],
  },
});

export default apple;
