/** Windows 98 (98.css) as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

/** 98.css's bevels are inset shadows: white/black outside, grey/face inside. */
const RAISED =
  "inset -1px -1px rgb(10 10 10), inset 1px 1px rgb(255 255 255), inset -2px -2px rgb(128 128 128), inset 2px 2px rgb(223 223 223)";
const SUNKEN =
  "inset -1px -1px rgb(255 255 255), inset 1px 1px rgb(10 10 10), inset -2px -2px rgb(223 223 223), inset 2px 2px rgb(128 128 128)";
const FIELD_SUNKEN =
  "inset -1px -1px rgb(255 255 255), inset 1px 1px rgb(128 128 128), inset -2px -2px rgb(223 223 223), inset 2px 2px rgb(10 10 10)";

/** The white of a field, a box and a switch's groove. */
const WELL = { light: "oklch(1 0 0)", dark: "oklch(0.2393 0 89.9)" };

const RAISED_DARK =
  "inset -1px -1px rgb(0 0 0), inset 1px 1px rgb(232 232 232), inset -2px -2px rgb(106 106 106), inset 2px 2px rgb(85 85 85)";
const SUNKEN_DARK =
  "inset -1px -1px rgb(232 232 232), inset 1px 1px rgb(0 0 0), inset -2px -2px rgb(85 85 85), inset 2px 2px rgb(106 106 106)";
const FIELD_SUNKEN_DARK =
  "inset -1px -1px rgb(232 232 232), inset 1px 1px rgb(106 106 106), inset -2px -2px rgb(85 85 85), inset 2px 2px rgb(0 0 0)";

/**
 * 98.css's progress blocks. The fill covers the groove, so it redraws the groove's top and bottom
 * bevel over the blocks; they count from the leading edge, which so always ends on a whole one.
 */
const blocks = (top: string, under: string, lip: string, edge: string) =>
  [
    `linear-gradient(180deg, ${top} 0 1px, ${under} 1px 2px, transparent 2px)`,
    `linear-gradient(0deg, ${edge} 0 1px, ${lip} 1px 2px, transparent 2px)`,
    "repeating-linear-gradient(270deg, {primary} 0 10px, {secondary} 10px 12px)",
  ].join(", ");

export const win98 = defineTheme({
  id: "win98",
  label: "98.css",
  extends: base,
  tokens: {
    radius: { control: 0, container: 0, modal: 0, curve: "circular" },
    light: {
      background: "oklch(0.8078 0 89.9)",
      card: "oklch(0.8078 0 89.9)",
      popover: "oklch(0.8078 0 89.9)",
      muted: "oklch(0.7826 0 89.9)",
      foreground: "oklch(0.2520 0 89.9)",
      "muted-foreground": "oklch(0.3715 0 89.9)",
      primary: "oklch(0.2711 0.1879 264.1)",
      "primary-foreground": "oklch(1 0 0)",
      secondary: "oklch(0.8078 0 89.9)",
      accent: "oklch(0.8576 0 89.9)",
      border: "oklch(0.5999 0 89.9)",
      line: "oklch(0 0 0 / 0.2)",
      input: "oklch(0.5999 0 89.9)",
      ring: "oklch(0.2520 0 89.9)",
      info: "oklch(0.2711 0.1879 264.1)",
      success: "oklch(0.5198 0.1769 142.5)",
      warning: "oklch(0.5807 0.1266 109.8)",
      destructive: "oklch(0.3767 0.1546 29.2)",
      "chart-1": "oklch(0.2711 0.1879 264.1)",
      "chart-2": "oklch(0.5431 0.0927 194.8)",
      "chart-3": "oklch(0.5198 0.1769 142.5)",
      "chart-4": "oklch(0.5807 0.1266 109.8)",
      "chart-5": "oklch(0.3767 0.1546 29.2)",
    },
    dark: {
      background: "oklch(0.3052 0 89.9)",
      card: "oklch(0.3407 0 89.9)",
      popover: "oklch(0.3407 0 89.9)",
      muted: "oklch(0.3867 0 89.9)",
      foreground: "oklch(0.9551 0 89.9)",
      "muted-foreground": "oklch(0.8328 0 89.9)",
      primary: "oklch(0.5315 0.1914 267.1)",
      "primary-foreground": "oklch(1 0 0)",
      "primary-ink": "oklch(0.7833 0.1092 267.8)",
      secondary: "oklch(0.3407 0 89.9)",
      accent: "oklch(0.4091 0 89.9)",
      border: "oklch(0.4700 0 89.9)",
      line: "oklch(1 0 0 / 0.14)",
      input: "oklch(0.7572 0 89.9)",
      ring: "oklch(0.9551 0 89.9)",
      info: "oklch(0.7292 0.1411 258.3)",
      success: "oklch(0.7606 0.1101 160.7)",
      warning: "oklch(0.8059 0.1220 82.8)",
      destructive: "oklch(0.7594 0.1435 26.1)",
      "chart-1": "oklch(0.6800 0.1400 264.0)",
      "chart-2": "oklch(0.6500 0.1000 200.0)",
      "chart-3": "oklch(0.7606 0.1101 160.7)",
      "chart-4": "oklch(0.8059 0.1220 82.8)",
      "chart-5": "oklch(0.7594 0.1435 26.1)",
    },
  },
  metrics: {
    height: {
      pointer: { sm: 20, md: 24, lg: 28 },
      touch: { md: 44 },
    },
  },
  materials: {
    clear: { opacity: { light: 0.8, dark: 0.95 } },
    glass: { opacity: { light: 0.8, dark: 0.95 } },
    mist: { opacity: { light: 0.8, dark: 0.95 } },
    frosted: { opacity: { light: 0.8, dark: 0.95 } },
    acrylic: { opacity: { light: 0.8, dark: 0.95 } },
    smoked: { opacity: { light: 0.85, dark: 0.95 } },
  },
  elevation: {
    light: {
      sm: RAISED,
      md: RAISED,
      lg: RAISED,
      xl: RAISED,
      inset: FIELD_SUNKEN,
      edgeSurface: RAISED,
      edgeAccent: RAISED,
    },
    dark: {
      sm: RAISED_DARK,
      md: RAISED_DARK,
      lg: RAISED_DARK,
      xl: RAISED_DARK,
      inset: FIELD_SUNKEN_DARK,
      edgeSurface: RAISED_DARK,
      edgeAccent: RAISED_DARK,
    },
  },
  surfaces: {
    card: { border: "transparent", shadow: "sm" },
    chrome: {
      light: {
        background: "oklch(0.8328 0 89.9)",
        border: "transparent",
      },
      dark: {
        background: "oklch(0.3677 0 89.9)",
        border: "transparent",
      },
    },
    inset: {
      border: "transparent",
      light: { background: "background" },
      dark: { background: "background" },
    },
    overlay: { border: "transparent", shadow: "sm" },
    modal: { border: "transparent", shadow: "sm" },
    hint: { border: "transparent", shadow: "sm" },
    glass: {
      material: null,
      background: "popover",
      border: "transparent",
      shadow: "sm",
      light: { border: "transparent" },
      dark: { border: "transparent" },
    },
  },
  feedback: {
    hover: {
      fill: "transparent",
      faceOpacity: 1,
      grow: 1,
      destructiveTint: 0,
      surface: {
        light: { background: "secondary", border: "transparent", shadow: "sm" },
        dark: { background: "secondary", border: "transparent", shadow: "sm" },
      },
    },
    press: {
      scale: 1,
      compactScale: 1,
      tint: 0,
      destructiveTint: 0,
      surface: {
        light: { background: "secondary", border: "transparent", shadow: SUNKEN },
        dark: { background: "secondary", border: "transparent", shadow: SUNKEN_DARK },
      },
      primary: {
        opacity: 1,
        shadow: { light: SUNKEN, dark: SUNKEN_DARK },
      },
    },
    focus: {
      style: "outline",
      width: 1,
      offset: 2,
    },
    // 98.css greys the text and lights it from below; the box keeps its grey.
    disabled: {
      replaceFace: true,
      surface: {
        border: "transparent",
        shadow: "sm",
        light: { foreground: "oklch(0.5999 0 89.9)" },
        dark: { foreground: "oklch(0.62 0 89.9)" },
      },
    },
  },
  motion: {
    instant: { duration: 40, easing: "linear" },
    fast: { duration: 60, easing: "linear" },
    base: { duration: 100, easing: "linear" },
    slow: { duration: 150, easing: "linear" },
    slower: { duration: 200, easing: "linear" },
    presets: {
      popoverEnter: { fromScale: 1 },
      dialogEnter: { fromScale: 1, timing: "fast" },
      indicatorGlide: {},
      spin: { duration: 400, easing: "linear" },
      pulse: { duration: 800, easing: "linear" },
      sweep: { duration: 400, easing: "linear" },
      shake: { duration: 150, easing: "linear" },
      themeSwitch: { kind: "none", duration: 0 },
    },
  },
  controls: {
    face: {
      raised: {
        shadow: "sm",
        light: { border: "transparent" },
        dark: { border: "transparent" },
      },
      primary: {
        shadow: "sm",
        light: { border: "transparent" },
        dark: { border: "transparent" },
      },
    },
    button: {
      // A tool button that is on stays sunken, on the page's own grey.
      pressed: { face: { surface: "inset" } },
      outline: {
        face: "secondary",
        edge: "transparent",
        hover: "secondary",
        press: "secondary",
        shade: { face: "raised" },
        pressShade: "inset",
      },
      destructive: { edge: "none" },
    },
    field: {
      face: WELL,
      hover: { edge: "input" },
      shade: "inset",
      focus: { width: 1 },
    },
    choice: {
      size: { pointer: 14 },
      box: { pointer: 14 },
      corner: { pointer: 0, touch: 0 },
      face: WELL,
      edge: { color: "none", disabled: "none" },
      // A chosen box stays a white well; only the black mark tells.
      checked: { face: WELL, ink: "foreground" },
      radio: { checked: { face: WELL, ink: "foreground" } },
    },
    switch: {
      corner: 0,
      trackOffFace: WELL,
      edge: { color: "input" },
      thumb: {
        corner: 0,
        face: "secondary",
        gradient: null,
        edge: "border",
        checked: { face: "secondary", edge: "border" },
      },
    },
    track: { face: "secondary", edge: { color: "none" }, corner: 0 },
    fill: {
      gradient: {
        light: blocks("rgb(128 128 128)", "rgb(10 10 10)", "rgb(223 223 223)", "rgb(255 255 255)"),
        dark: blocks("rgb(106 106 106)", "rgb(0 0 0)", "rgb(85 85 85)", "rgb(232 232 232)"),
      },
      edge: "none",
      highlight: "none",
    },
    progress: { height: 20, thinHeight: 8 },
    slider: {
      height: { pointer: 4, touch: 4 },
      band: { pointer: 24 },
      range: "transparent",
      thumb: {
        corner: 0,
        size: { pointer: [11, 21], touch: [15, 28] },
        dragging: { pointer: [11, 21], touch: [15, 28] },
        face: "secondary",
        gradient: null,
        edge: "none",
      },
    },
    list: {
      item: {
        rowHeight: {
          pointer: { title: 24, detail: 32 },
        },
      },
      option: {
        highlight: "primary",
        selected: "transparent",
      },
    },
    tabs: {
      track: { face: "none", corner: "control" },
      indicator: {
        light: { background: "secondary", border: "transparent" },
        dark: { background: "secondary", border: "transparent" },
      },
    },
  },
  meta: {
    overview:
      "Windows 98's grey control panel: square corners, raised and sunken multi-line bevels, silver grey faces, white sunken fields and navy (rgb(0 0 128)) primary actions and menu highlights.",
    elevationNote:
      "Depth is drawn entirely with 1–2 point inset bevels: raised faces carry a white top-left and black bottom-right lip, sunken fields reverse it. There are no soft drop shadows.",
    dos: [
      "Keep controls square and put the raised bevel on anything pressable: buttons, cards, popovers, slider and switch knobs.",
      "Use the sunken bevel for fields, checkboxes, progress tracks and switches.",
      "Use the navy primary for filled actions and the current menu row; white ink sits on it.",
    ],
    donts: [
      "Do not round corners or add soft blurred shadows.",
      "Do not animate control changes; durations are at the legibility floor so state swaps are immediate.",
    ],
    contrastWaivers: [],
  },
});

export default win98;
