/** Windows XP (XP.css / Luna) as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

/** XP.css's three-stop control gradient and its pressed inverse. */
const BUTTON_GRAD_LIGHT = "linear-gradient(180deg, #ffffff 0%, #ecebe5 86%, #d8d0c4 100%)";
const BUTTON_GRAD_DARK = "linear-gradient(180deg, #4a566b 0%, #3a4659 55%, #2f3a4b 100%)";
const ACTIVE_GRAD_LIGHT =
  "linear-gradient(180deg, #cdcac3 0%, #e3e3db 8%, #e5e5de 94%, #f2f2f1 100%)";
const ACTIVE_GRAD_DARK =
  "linear-gradient(180deg, #2a3342 0%, #333f50 10%, #3a4659 90%, #424f63 100%)";

/** XP.css's orange hover glow (four inset strokes), darkened for the night face. */
const HOVER_GLOW_LIGHT =
  "inset -1px 1px #fff0cf, inset 1px 2px #fdd889, inset -2px 2px #fbc761, inset 2px -2px #e5a01a";
const HOVER_GLOW_DARK =
  "inset -1px 1px #6b5320, inset 1px 2px #a87920, inset -2px 2px #c7902c, inset 2px -2px #7a5616";

/** XP.css's Luna progress fill: glossy green bars with white separators. */
const PROGRESS_GRAD_LIGHT =
  "linear-gradient(180deg, #acedad 0%, #7be47d 14%, #4cda50 28%, #2ed330 42%, #42d845 57%, #76e275 71%, #8fe791 85%, #ffffff 100%)";
const PROGRESS_GRAD_DARK =
  "linear-gradient(180deg, #8fe791 0%, #6fd18a 35%, #4cba6a 70%, #3da45c 100%)";

/** Luna's blocks: the gloss, cut by the ground's own colour every 10 points, inside a grey rim. */
const luna = (gloss: string, rim: string) =>
  [
    `linear-gradient(180deg, ${rim} 0 1px, transparent 1px)`,
    `linear-gradient(0deg, ${rim} 0 1px, transparent 1px)`,
    "repeating-linear-gradient(270deg, transparent 0 8px, {card} 8px 10px)",
    gloss,
  ].join(", ");

/** The green of XP's checks and dots. */
const MARK = { light: "oklch(0.5964 0.1914 142.5)", dark: "oklch(0.7826 0.1770 145)" };
const BOX = { light: "oklch(1 0 0)", dark: "oklch(0.2410 0.0242 256.4)" };
const BOX_EDGE = { light: "oklch(0.4279 0.0958 248.9)", dark: "oklch(0.7723 0.1154 263.8)" };

const winxp = defineTheme({
  extends: base,
  id: "winxp",
  label: "XP.css",
  tokens: {
    radius: { control: 0, container: 3, modal: 8, curve: "circular" },
    light: {
      background: "oklch(0.9318 0.0228 98.7)",
      card: "oklch(1 0 0)",
      popover: "oklch(1 0 0)",
      muted: "oklch(0.9116 0.0136 97.5)",
      foreground: "oklch(0 0 0)",
      "muted-foreground": "oklch(0.4091 0 89.9)",
      primary: "oklch(0.5285 0.1698 258.5)",
      "primary-foreground": "oklch(1 0 0)",
      "primary-ink": "oklch(0.3571 0.1109 253.2)",
      secondary: "oklch(0.9392 0.0081 98.9)",
      accent: "oklch(0.8966 0.1061 85.3)",
      border: "oklch(0.6817 0.0116 204.1)",
      line: "oklch(0 0 0 / 0.18)",
      input: "oklch(0.6833 0.0533 246.8)",
      ring: "oklch(0.5285 0.1698 258.5)",
      info: "oklch(0.5285 0.1698 258.5)",
      success: "oklch(0.5234 0.1347 144.2)",
      warning: "oklch(0.48 0.11 70)",
      destructive: "oklch(0.5013 0.1783 28.7)",
      "chart-1": "oklch(0.5285 0.1698 258.5)",
      "chart-2": "oklch(0.5234 0.1347 144.2)",
      "chart-3": "oklch(0.5927 0.1321 65.8)",
      "chart-4": "oklch(0.5013 0.1783 28.7)",
      "chart-5": "oklch(0.4808 0.1142 301.8)",
    },
    dark: {
      background: "oklch(0.2582 0.0255 258.3)",
      card: "oklch(0.2942 0.0292 256.8)",
      popover: "oklch(0.3216 0.0308 256.3)",
      muted: "oklch(0.3642 0.0335 257.1)",
      foreground: "oklch(0.955 0.01 250)",
      "muted-foreground": "oklch(0.79 0.025 255)",
      primary: "oklch(0.557 0.1604 261.3)",
      "primary-foreground": "oklch(1 0 0)",
      "primary-ink": "oklch(0.7723 0.1154 263.8)",
      secondary: "oklch(0.3915 0.036 259.5)",
      accent: "oklch(0.4084 0.0424 256.4)",
      border: "oklch(0.576 0.0412 259.8)",
      line: "oklch(1 0 0 / 0.14)",
      input: "oklch(0.7089 0.0443 255.1)",
      ring: "oklch(0.7297 0.1407 258.6)",
      info: "oklch(0.7297 0.1407 258.6)",
      success: "oklch(0.7826 0.1377 151)",
      warning: "oklch(0.818 0.127 78.5)",
      destructive: "oklch(0.7582 0.1448 29)",
      "chart-1": "oklch(0.7297 0.1407 258.6)",
      "chart-2": "oklch(0.7826 0.1377 151)",
      "chart-3": "oklch(0.818 0.127 78.5)",
      "chart-4": "oklch(0.7582 0.1448 29)",
      "chart-5": "oklch(0.7571 0.1414 296.3)",
    },
    tintAlpha: { light: 0.12, dark: 0.18 },
    tints: {
      light: {
        primary: "color-mix(in srgb, {primary} 12%, transparent)",
        warning: "color-mix(in srgb, {warning} 12%, transparent)",
      },
      dark: {
        primary: "color-mix(in srgb, {primary} 18%, transparent)",
        warning: "color-mix(in srgb, {warning} 18%, transparent)",
      },
    },
  },
  materials: {
    clear: { opacity: { light: 1, dark: 1 } },
    glass: { opacity: { light: 1, dark: 1 } },
    mist: { opacity: { light: 1, dark: 1 } },
    frosted: { opacity: { light: 1, dark: 1 } },
    acrylic: { opacity: { light: 1, dark: 1 } },
    smoked: { opacity: { light: 1, dark: 1 } },
    mica: { opacity: { light: 1, dark: 1 } },
  },
  metrics: {
    height: { touch: { sm: 36, md: 44 } },
    control: {
      pointer: { padding: 12 },
      touch: { padding: 12 },
    },
  },
  elevation: {
    light: {
      sm: "0 1px 2px rgb(0 0 0 / 0.12)",
      md: "0 2px 6px rgb(0 0 0 / 0.18)",
      lg: "0 4px 12px rgb(0 0 0 / 0.22)",
      xl: "0 8px 24px rgb(0 0 0 / 0.28)",
      inset: "inset 0 1px 2px rgb(0 0 0 / 0.12)",
      edgeSurface: "0 1px 2px rgb(0 0 0 / 0.12)",
      edgeAccent: "0 1px 2px rgb(0 0 0 / 0.12)",
    },
    dark: {
      sm: "0 1px 2px rgb(0 0 0 / 0.35)",
      md: "0 2px 8px rgb(0 0 0 / 0.45)",
      lg: "0 4px 14px rgb(0 0 0 / 0.5)",
      xl: "0 8px 28px rgb(0 0 0 / 0.6)",
      inset: "inset 0 1px 2px rgb(0 0 0 / 0.45)",
      edgeSurface: "0 1px 2px rgb(0 0 0 / 0.35)",
      edgeAccent: "0 1px 2px rgb(0 0 0 / 0.35)",
    },
  },
  surfaces: {
    card: { shadow: "sm" },
    // XP's Luna blue belongs to the title bar alone; this layer is also the sidebar's, whose rows
    // need the page's ink, so it takes the source's tab-panel white instead.
    chrome: {
      light: { background: "oklch(0.9913 0.0027 286.3)" },
      dark: { background: "card" },
    },
    inset: {
      light: { background: "card" },
      dark: { background: "oklch(0.2410 0.0242 256.4)" },
    },
    overlay: { shadow: "md" },
    modal: { background: "background" },
    hint: { shadow: "md" },
    glass: {
      material: null,
      shadow: "md",
      light: { border: "border" },
      dark: { border: "border" },
    },
  },
  feedback: {
    hover: {
      fill: "transparent",
      faceOpacity: 1,
      grow: 1,
      destructiveTint: 0,
      primary: {
        face: {
          light: "oklch(0.453 0.145 258)",
          dark: "oklch(0.5139 0.1524 260.5)",
        },
      },
      surface: {
        light: {
          background: "oklch(0.9392 0.0081 98.9)",
          gradient: BUTTON_GRAD_LIGHT,
          border: "#003c74",
          shadow: HOVER_GLOW_LIGHT,
        },
        dark: {
          background: "oklch(0.3915 0.036 259.5)",
          gradient: BUTTON_GRAD_DARK,
          border: "#6b7a92",
          shadow: HOVER_GLOW_DARK,
        },
      },
    },
    press: {
      scale: 1,
      compactScale: 1,
      tint: 0,
      destructiveTint: 0,
      primary: {
        opacity: 1,
        face: {
          light: "oklch(0.382 0.132 256)",
          dark: "oklch(0.457 0.14 259)",
        },
      },
      surface: {
        light: {
          background: "oklch(0.8394 0.0102 87.5)",
          gradient: ACTIVE_GRAD_LIGHT,
          border: "#003c74",
          shadow: null,
        },
        dark: {
          background: "oklch(0.31 0.033 258)",
          gradient: ACTIVE_GRAD_DARK,
          border: "#6b7a92",
          shadow: null,
        },
      },
    },
    focus: { width: 2, haloOpacity: 0.35 },
    // XP.css drops the gradient and greys the edge and the text.
    disabled: {
      contentOpacity: 0.55,
      replaceFace: true,
      surface: {
        shadow: null,
        light: { background: "#f5f4ea", foreground: "#a1a192", border: "#c9c7ba" },
        dark: {
          background: "oklch(0.31 0.026 258)",
          foreground: "oklch(0.58 0.025 257)",
          border: "oklch(0.42 0.03 258)",
        },
      },
    },
  },
  motion: {
    instant: { duration: 60, easing: "out-cubic" },
    fast: { duration: 80, easing: "out-cubic" },
    base: { duration: 120, easing: "out-cubic" },
    slow: { duration: 160, easing: "out-cubic" },
    slower: { duration: 220, easing: "out-cubic" },
    presets: {
      popoverEnter: { fromScale: 0.98 },
      dialogEnter: { fromScale: 0.98, timing: "fast" },
      spin: { duration: 400, easing: "linear" },
      pulse: { duration: 800, easing: "in-out-cubic" },
      sweep: { duration: 400, easing: "out-cubic" },
      shake: { duration: 150, easing: "out-cubic" },
      themeSwitch: { duration: 120 },
    },
  },
  controls: {
    face: {
      raised: {
        shadow: null,
        light: {
          gradient: BUTTON_GRAD_LIGHT,
          border: "#003c74",
        },
        dark: {
          gradient: BUTTON_GRAD_DARK,
          border: "#6b7a92",
        },
      },
      primary: {
        shadow: null,
        light: { border: "#003c74" },
        dark: { border: "#6b7a92" },
      },
    },
    button: {
      corner: { sm: 3, md: 3, lg: 3 },
      outline: { edge: { light: "#003c74", dark: "#6b7a92" } },
      pressed: {
        face: {
          light: "oklch(0.8394 0.0102 87.5)",
          dark: "oklch(0.3915 0.036 259.5)",
        },
      },
    },
    field: {
      face: { light: "card", dark: "oklch(0.2410 0.0242 256.4)" },
      hover: { edge: "input" },
      focus: { width: 2 },
    },
    choice: {
      size: { pointer: 14 },
      box: { pointer: 14 },
      corner: { pointer: 0, touch: 0 },
      face: BOX,
      edge: { color: BOX_EDGE, disabled: "input" },
      // A chosen box stays white; only the green mark tells.
      checked: { face: BOX, edge: BOX_EDGE, ink: MARK },
      radio: { checked: { face: BOX, edge: BOX_EDGE, ink: MARK } },
    },
    switch: {
      corner: 3,
      trackOffFace: { light: "card", dark: "oklch(0.2410 0.0242 256.4)" },
      edge: { color: "input" },
      thumb: {
        corner: 2,
        face: "secondary",
        gradient: { light: BUTTON_GRAD_LIGHT, dark: BUTTON_GRAD_DARK },
        edge: { light: "#003c74", dark: "#6b7a92" },
        checked: {
          face: "secondary",
          edge: { light: "#003c74", dark: "#6b7a92" },
          gradient: { light: BUTTON_GRAD_LIGHT, dark: BUTTON_GRAD_DARK },
        },
      },
    },
    track: {
      face: "card",
      shade: "none",
      edge: { color: { light: "#686868", dark: "#8996ab" } },
      corner: 4,
    },
    fill: {
      gradient: {
        light: luna(PROGRESS_GRAD_LIGHT, "#686868"),
        dark: luna(PROGRESS_GRAD_DARK, "#8996ab"),
      },
      edge: "none",
      highlight: "none",
    },
    progress: { height: 14, thinHeight: 8 },
    scrollbar: { thickness: { pointer: 16 } },
    slider: {
      height: { pointer: 4, touch: 4 },
      band: { pointer: 24 },
      range: "transparent",
      thumb: {
        corner: 2,
        size: { pointer: [11, 21], touch: [15, 28] },
        dragging: { pointer: [11, 21], touch: [15, 28] },
        face: "secondary",
        gradient: { light: BUTTON_GRAD_LIGHT, dark: BUTTON_GRAD_DARK },
        edge: { light: "#003c74", dark: "#6b7a92" },
      },
    },
    list: {
      item: {
        rowHeight: { pointer: { title: 24, detail: 32 } },
      },
      option: { highlight: "primary", selected: "transparent" },
    },
    tabs: {
      track: {
        face: { light: "muted", dark: "muted" },
        corner: 3,
      },
      indicator: {
        shadow: "inset 0 1px #e68b2c, inset 0 3px #ffc73c",
        light: { background: "oklch(0.9916 0.0026 286.4)", border: "#919b9c" },
        dark: { background: "oklch(0.3216 0.0308 256.3)", border: "#6b7a92" },
      },
    },
    toolbar: {
      track: { face: { light: "muted", dark: "muted" } },
    },
  },
  meta: {
    overview:
      "Windows XP Luna: a warm grey page, white wells, 3 pt corners, pale three-stop button gradients, an orange inner glow under the pointer, a blue inset focus and glossy green progress.",
    elevationNote:
      "Surfaces are nearly flat: buttons and fields draw a 1 pt Luna border plus the XP.css gradient, not a drop shadow. Only floating panels take the short soft drop shadows.",
    dos: [
      "Keep fields white with the #7f9db9 rim and a blue focus glow.",
      "Use the pale button gradient; the orange hover glow is the only hover decoration.",
      "Keep the orange line on the selected tab and the orange glow under the pointer.",
    ],
    donts: [
      "Do not use square corners or 98-style black bevels.",
      "Do not animate press with scale; XP buttons swap gradients in place.",
      "Do not turn the progress bar into a flat single-colour fill.",
    ],
    contrastWaivers: [
      {
        fg: "field.edge",
        bg: "card",
        source:
          "XP.css inputs use #7f9db9 on white (2.83:1); kept as the native Luna field rim, with the fill separation carrying the field.",
      },
    ],
  },
});

export default winxp;
