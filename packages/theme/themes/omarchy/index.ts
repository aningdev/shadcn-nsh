/**
 * Omarchy (omarchy theme defaults: Flexoki light, Tokyo Night dark) as a sparse override over
 * `base`: square corners, one accent, 1pt control outlines and foreground-wash states, with no
 * shadows except a 1px overlay edge.
 */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

export const omarchy = defineTheme({
  id: "omarchy",
  label: "Omarchy",
  extends: base,
  tokens: {
    radius: { control: 0, container: 0, modal: 0, curve: "circular" },
    fixed: { scrim: "oklch(0.22629 0.02137 280.487 / 0.72)" },
    light: {
      background: "oklch(0.99012 0.01608 95.219)",
      card: "oklch(0.95368 0.01473 98.288)",
      popover: "oklch(0.99012 0.01608 95.219)",
      muted: "oklch(0.91740 0.01487 98.298)",
      foreground: "oklch(0.16962 0.00166 17.321)",
      "muted-foreground": "oklch(0.45309 0.00497 91.503)",
      primary: "oklch(0.48178 0.13150 254.789)",
      "primary-foreground": "oklch(0.99012 0.01608 95.219)",
      "primary-ink": "oklch(0.48178 0.13150 254.789)",
      secondary: "oklch(0.95368 0.01473 98.288)",
      accent: "oklch(0.88103 0.01369 97.463)",
      border: "oklch(0.77215 0.01277 96.470)",
      line: "oklch(0.86 0.01492 98.301)",
      input: "oklch(0.69561 0.01031 93.618)",
      ring: "oklch(0.48178 0.13150 254.789)",
      info: "oklch(0.48178 0.13150 254.789)",
      success: "oklch(0.47648 0.11562 122.033)",
      warning: "oklch(0.50345 0.10513 77.507)",
      destructive: "oklch(0.50424 0.16480 27.839)",
      "chart-1": "oklch(0.48178 0.13150 254.789)",
      "chart-2": "oklch(0.49540 0.16139 349.757)",
      "chart-3": "oklch(0.55441 0.08632 186.744)",
      "chart-4": "oklch(0.50345 0.10513 77.507)",
      "chart-5": "oklch(0.47648 0.11562 122.033)",
    },
    dark: {
      background: "oklch(0.22629 0.02137 280.487)",
      card: "oklch(0.28194 0.03551 274.748)",
      popover: "oklch(0.22629 0.02137 280.487)",
      muted: "oklch(0.19402 0.01620 279.200)",
      foreground: "oklch(0.76659 0.05370 275.492)",
      "muted-foreground": "oklch(0.66 0.04688 276.415)",
      primary: "oklch(0.71898 0.13216 264.202)",
      "primary-foreground": "oklch(0.19402 0.01620 279.200)",
      "primary-ink": "oklch(0.71898 0.13216 264.202)",
      secondary: "oklch(0.28194 0.03551 274.748)",
      accent: "oklch(0.30562 0.03687 273.227)",
      border: "oklch(0.40944 0.05456 274.273)",
      line: "oklch(0.355 0.045 275)",
      input: "oklch(0.46131 0.03449 276.515)",
      ring: "oklch(0.71898 0.13216 264.202)",
      info: "oklch(0.71898 0.13216 264.202)",
      success: "oklch(0.79526 0.13948 130.136)",
      warning: "oklch(0.78387 0.10572 75.428)",
      destructive: "oklch(0.72269 0.15891 10.276)",
      "chart-1": "oklch(0.71898 0.13216 264.202)",
      "chart-2": "oklch(0.75146 0.13443 299.499)",
      "chart-3": "oklch(0.82004 0.10507 235.715)",
      "chart-4": "oklch(0.78387 0.10572 75.428)",
      "chart-5": "oklch(0.79526 0.13948 130.136)",
    },
  },
  elevation: {
    light: {
      sm: null,
      md: null,
      lg: null,
      xl: null,
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
    dark: {
      sm: null,
      md: null,
      lg: null,
      xl: null,
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
  },
  // Omarchy draws no translucent pane. A material an app asks for keeps its fill nearly solid, so
  // Tokyo Night's dim foreground stays readable over any backdrop.
  materials: {
    clear: { opacity: { light: 0.5, dark: 0.96 } },
    glass: { opacity: { light: 0.62, dark: 0.96 } },
    mist: { opacity: { light: 0.66, dark: 0.96 } },
    frosted: { opacity: { light: 0.74, dark: 0.96 } },
    acrylic: { opacity: { light: 0.7, dark: 0.96 } },
    smoked: { opacity: { light: 0.63, dark: 0.96 } },
  },
  surfaces: {
    card: { shadow: null },
    chrome: {
      light: { background: "muted", border: "border" },
      dark: { background: "muted", border: "border" },
    },
    inset: {
      shadow: null,
      light: { background: "muted" },
      dark: { background: "muted" },
    },
    overlay: { shadow: null },
    modal: { shadow: null },
    hint: { shadow: null },
    glass: {
      material: null,
      shadow: null,
      light: { border: "border" },
      dark: { background: "popover", border: "border" },
    },
  },
  feedback: {
    hover: {
      fill: { color: "foreground", alpha: 0.08 },
      overlay: 0.08,
      faceOpacity: 1,
      destructiveTint: 0.08,
      grow: 1,
      surface: {
        shadow: null,
        light: {
          background: { color: "foreground", alpha: 0.08 },
          border: { color: "foreground", alpha: 0.4 },
        },
        dark: {
          background: { color: "foreground", alpha: 0.08 },
          border: { color: "foreground", alpha: 0.4 },
        },
      },
    },
    press: {
      compactScale: 0.97,
      overlay: 0.22,
      tint: 0.22,
      surface: {
        shadow: null,
        light: {
          background: { color: "foreground", alpha: 0.22 },
          border: { color: "foreground", alpha: 0.4 },
        },
        dark: {
          background: { color: "foreground", alpha: 0.22 },
          border: { color: "foreground", alpha: 0.4 },
        },
      },
      primary: { opacity: 1 },
    },
    focus: { style: "outline", width: 1 },
    disabled: { contentOpacity: 0.38, triggerOpacity: 0.38 },
    passive: { restOpacity: 0.35, pressedOpacity: 0.5 },
  },
  motion: {
    instant: { duration: 90, easing: "out-cubic" },
    fast: { duration: 90, easing: "out-cubic" },
    base: { duration: 140, easing: "out-cubic" },
    slow: { duration: 220, easing: "out-cubic" },
    slower: { duration: 220, easing: "out-cubic" },
    presets: {
      popoverEnter: { fromScale: 1, fromY: -4, timing: "base", spring: false },
      dialogEnter: { fromScale: 1, fromY: 4, spring: false },
      indicatorGlide: { spring: false },
    },
  },
  controls: {
    face: {
      primary: {
        shadow: null,
        light: { border: null },
        dark: { border: null },
      },
      raised: {
        background: "background",
        shadow: null,
        light: { border: { color: "foreground", alpha: 0.4 } },
        dark: { border: { color: "foreground", alpha: 0.4 } },
      },
    },
    button: {
      pressed: { face: { color: "foreground", alpha: 0.18 } },
      tinted: { face: { color: "foreground", alpha: 0.18 }, edge: "transparent" },
      outline: {
        face: "none",
        edge: { color: "foreground", alpha: 0.4 },
        hover: "none",
        press: "none",
      },
      destructive: { edge: "destructive" },
    },
    field: {
      face: { color: "foreground", alpha: 0.04 },
      soft: {
        face: { color: "foreground", alpha: 0.04 },
        hover: { color: "foreground", alpha: 0.08 },
      },
      hover: {
        face: { color: "foreground", alpha: 0.08 },
        edge: { color: "foreground", alpha: 0.4 },
      },
      edge: {
        color: { color: "foreground", alpha: 0.4 },
        bottom: { color: "foreground", alpha: 0.4 },
      },
      focus: { width: 1, face: { color: "foreground", alpha: 0.08 } },
    },
    choice: {
      corner: { pointer: 0, touch: 0 },
      face: "none",
      shade: "none",
      edge: {
        color: { color: "foreground", alpha: 0.54 },
        disabled: { color: "foreground", alpha: 0.38 },
      },
      checked: { face: "foreground" },
      radio: { checked: { face: "foreground" } },
    },
    switch: {
      corner: 0,
      size: { pointer: [42, 22] },
      edge: { on: 0, color: { color: "foreground", alpha: 0.4 } },
      trackOffShade: "none",
      trackOffFace: { color: "foreground", alpha: 0.04 },
      thumb: {
        corner: 0,
        press: "same",
        face: "muted-foreground",
        gradient: { light: null, dark: null },
        edge: "transparent",
        shadow: null,
        checked: {
          face: "primary-foreground",
          edge: "transparent",
        },
      },
    },
    track: {
      face: "muted",
      shade: "none",
      edge: { color: "none" },
    },
    fill: {
      gradient: { light: null, dark: null },
      edge: "none",
      highlight: { light: null, dark: null },
    },
    slider: {
      height: { pointer: 4, touch: 4 },
      band: { pointer: 28 },
      thumb: {
        size: { pointer: 16 },
        face: "background",
        gradient: { light: null, dark: null },
        edge: "primary",
        shadow: null,
        draggingFace: "primary",
      },
    },
    tabs: {
      track: {
        face: { color: "foreground", alpha: 0.04 },
        edge: { color: "border" },
        corner: 0,
      },
      indicator: {
        shadow: null,
        light: { background: { color: "foreground", alpha: 0.18 }, border: "transparent" },
        dark: { background: { color: "foreground", alpha: 0.18 }, border: "transparent" },
      },
    },
    list: {
      item: {
        highlight: { color: "foreground", alpha: 0.08 },
        hover: { color: "foreground", alpha: 0.08 },
        selected: { color: "foreground", alpha: 0.18 },
        selectedHover: { color: "foreground", alpha: 0.2 },
        rowHeight: { pointer: { title: 28, detail: 36 } },
      },
      option: {
        highlight: { color: "foreground", alpha: 0.08 },
        ink: "primary-ink",
        selected: "transparent",
      },
    },
  },
  meta: {
    overview:
      "Omarchy's square, single-accent system: Flexoki light and Tokyo Night dark palettes, 1pt foreground outlines, flat surfaces and foreground-wash states.",
    elevationNote:
      "No shadows or elevation; overlays are grounded only by a 1px outline edge, and controls draw with 1pt strokes.",
    dos: [
      "Use the single accent for primary actions and focus rings.",
      "Express hover, selected and pressed states as foreground washes (8%, 18%, 22%).",
      "Keep corners square and surfaces flat.",
    ],
    donts: [
      "Do not add shadows, rounded corners or raised fills.",
      "Do not introduce a second accent colour.",
      "Do not outline selected items.",
    ],
  },
});

export default omarchy;
