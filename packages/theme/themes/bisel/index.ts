/** Bisel as a sparse override over `base`: machined bevels, flat outlined fields, capsule buttons. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

/** Raised control: a hairline cut, a light top edge, a shaded underside, an inner rim and a short drop. */
const RAISED_LIGHT =
  "inset 0 0 0 1px rgb(27 26 24 / 0.18), inset 0 2px 0 rgb(255 255 255 / 0.95), inset 0 -2px 0 rgb(27 26 24 / 0.055), inset 0 0 0 2px rgb(255 255 255 / 0.65), 0 1px 2px rgb(27 26 24 / 0.1), 0 2px 3px -1px rgb(27 26 24 / 0.12)";
const RAISED_DARK =
  "inset 0 0 0 1px rgb(0 0 0 / 0.62), inset 0 2px 0 rgb(255 255 255 / 0.13), inset 0 -2px 0 rgb(0 0 0 / 0.1), inset 0 0 0 2px rgb(255 255 255 / 0.055), 0 1px 2px rgb(0 0 0 / 0.35)";

/** Raised fill: the same cut in accent material, with a brighter top and a coloured drop. */
const RAISED_FILL_LIGHT =
  "inset 0 0 0 1px oklch(0.4 0.11 241), inset 0 2px 0 rgb(255 255 255 / 0.26), inset 0 -4px 8px rgb(0 0 0 / 0.08), inset 0 0 0 2px rgb(255 255 255 / 0.1), 0 1px 2px rgb(0 0 0 / 0.14), 0 2px 6px -2px color-mix(in oklab, oklch(0.52 0.11 241) 45%, transparent)";
const RAISED_FILL_DARK =
  "inset 0 0 0 1px oklch(0.34 0.088 241), inset 0 2px 0 rgb(255 255 255 / 0.26), inset 0 -4px 8px rgb(0 0 0 / 0.08), inset 0 0 0 2px rgb(255 255 255 / 0.1), 0 1px 2px rgb(0 0 0 / 0.14), 0 2px 6px -2px color-mix(in oklab, oklch(0.533 0.11 241) 45%, transparent)";

const RAISED_GRADIENT = "linear-gradient(transparent, rgb(0 0 0 / 0.075))";
const FILL_GRADIENT = "linear-gradient(rgb(255 255 255 / 0.1), transparent)";

const SHADOW_CARD_LIGHT =
  "inset 0 1px 0 rgb(255 255 255 / 0.65), 0 0 0 1px color-mix(in oklab, oklch(0.2181 0.0041 88) 30%, rgb(27 26 24 / 0.06)), 0 1px 2px rgb(27 26 24 / 0.05), 0 3px 6px -3px rgb(27 26 24 / 0.1)";
const SHADOW_CARD_DARK =
  "inset 0 1px 0 rgb(255 255 255 / 0.055), 0 0 0 1px color-mix(in oklab, oklch(0.5415 0.0115 266) 30%, rgb(255 255 255 / 0.055)), 0 1px 2px rgb(0 0 0 / 0.3), 0 3px 6px -3px rgb(0 0 0 / 0.4)";
const SHADOW_WELL_LIGHT = "inset 0 1px 2px rgb(27 26 24 / 0.05)";
const SHADOW_WELL_DARK = "inset 0 1px 2px rgb(0 0 0 / 0.3)";
const SHADOW_FLOAT_LIGHT =
  "inset 0 1px 0 transparent, 0 0 0 1px rgb(27 26 24 / 0.1), 0 12px 32px -8px rgb(27 26 24 / 0.2), 0 2px 6px rgb(27 26 24 / 0.06)";
const SHADOW_FLOAT_DARK =
  "inset 0 1px 0 rgb(255 255 255 / 0.07), 0 0 0 1px rgb(255 255 255 / 0.08), 0 12px 32px -8px rgb(0 0 0 / 0.65), 0 2px 6px rgb(0 0 0 / 0.3)";

const GRIP_GRADIENT_LIGHT = "linear-gradient(#ffffff, oklch(0.9586 0.0057 88))";
const GRIP_GRADIENT_DARK = "linear-gradient(#ffffff, oklch(0.8796 0.0059 88))";

const CANVAS_L = "oklch(0.9701 0.0041 88)";
const CANVAS_D = "oklch(0.1815 0.0026 266)";
const WELL_L = "oklch(0.9458 0.0054 88)";
const WELL_D = "oklch(0.1999 0.0043 266)";
const SURFACE_L = "oklch(1 0.002 88)";
const SURFACE_D = "oklch(0.2219 0.0042 266)";
const MUTED_L = "oklch(0.9526 0.0058 88)";
const MUTED_D = "oklch(0.2733 0.0075 266)";
const INK_L = "oklch(0.2181 0.0041 88)";
const INK_D = "oklch(0.94 0.0042 88)";
const INK2_L = "oklch(0.4441 0.011 88)";
const INK2_D = "oklch(0.7738 0.0091 88)";
const INK3_L = "oklch(0.5197 0.0125 88)";
const INK3_D = "oklch(0.6706 0.0094 266)";
const ACCENT_L = "oklch(0.52 0.11 241)";
const ACCENT_D = "oklch(0.533 0.11 241)";
const ACCENT_HOVER_L = "oklch(0.48 0.11 241)";
const ACCENT_HOVER_D = "oklch(0.49 0.11 241)";
const ACCENT_SOFT_L = "oklch(0.953 0.0154 241)";
const ACCENT_SOFT_D = "oklch(0.285 0.0418 241)";
const ACCENT_INK_L = "oklch(0.45 0.11 241)";
const ACCENT_INK_D = "oklch(0.79 0.088 241)";
const LINE_STRONG_L = "oklch(0.8554 0.0118 88)";
const LINE_STRONG_D = "oklch(0.3781 0.0094 266)";
const LINE_FIELD_L = "oklch(0.6315 0.0158 88)";
const LINE_FIELD_D = "oklch(0.5415 0.0115 266)";
const CONTROL_L = "oklch(1 0 88)";
const CONTROL_D = "oklch(0.2733 0.0075 266)";
const CONTROL_HOVER_L = "oklch(0.9761 0.0041 88)";
const CONTROL_HOVER_D = "oklch(0.3092 0.0094 266)";
const FOCUS_L = "oklch(0.52 0.11 241)";
const FOCUS_D = "oklch(0.67 0.11 241)";

const bisel = defineTheme({
  extends: base,
  id: "bisel",
  label: "Bisel",
  tokens: {
    radius: { control: 14, container: 14, modal: 20, curve: "circular" },
    light: {
      background: CANVAS_L,
      card: SURFACE_L,
      popover: SURFACE_L,
      muted: MUTED_L,
      foreground: INK_L,
      "muted-foreground": INK2_L,
      primary: ACCENT_L,
      "primary-foreground": "oklch(1 0 0)",
      "primary-ink": ACCENT_INK_L,
      secondary: CONTROL_L,
      accent: ACCENT_SOFT_L,
      border: LINE_STRONG_L,
      line: "oklch(0 0 0 / 0.18)",
      input: LINE_FIELD_L,
      ring: FOCUS_L,
      info: "oklch(0.622 0.121 301)",
      success: "oklch(0.5152 0.1099 157.9)",
      warning: "oklch(0.5078 0.108 72.7)",
      destructive: "oklch(0.5013 0.1783 28.7)",
      "chart-1": ACCENT_L,
      "chart-2": "oklch(0.6323 0.0163 88)",
      "chart-3": "oklch(0.955 0.0154 241)",
      "chart-4": "oklch(0.622 0.121 301)",
      "chart-5": "oklch(0.4 0.099 61)",
    },
    dark: {
      background: CANVAS_D,
      card: SURFACE_D,
      popover: SURFACE_D,
      muted: MUTED_D,
      foreground: INK_D,
      "muted-foreground": INK2_D,
      primary: ACCENT_D,
      "primary-foreground": "oklch(1 0 0)",
      "primary-ink": ACCENT_INK_D,
      secondary: CONTROL_D,
      accent: ACCENT_SOFT_D,
      border: LINE_STRONG_D,
      line: "oklch(1 0 0 / 0.14)",
      input: LINE_FIELD_D,
      ring: FOCUS_D,
      info: "oklch(0.79 0.11 301)",
      success: "oklch(0.7392 0.1221 159.5)",
      warning: "oklch(0.7653 0.138 80.4)",
      destructive: "oklch(0.7126 0.1466 25.4)",
      "chart-1": "oklch(0.67 0.11 241)",
      "chart-2": "oklch(0.5494 0.0099 88)",
      "chart-3": ACCENT_SOFT_D,
      "chart-4": "oklch(0.79 0.11 301)",
      "chart-5": "oklch(0.555 0.11 61)",
    },
  },
  metrics: {
    height: {
      pointer: { sm: 32, md: 36, lg: 44 },
      touch: { sm: 44, md: 44 },
    },
    control: {
      pointer: { padding: 16 },
      touch: { padding: 16 },
    },
    item: { touch: { inset: 4 } },
  },
  elevation: {
    light: {
      sm: SHADOW_CARD_LIGHT,
      md: SHADOW_FLOAT_LIGHT,
      lg: SHADOW_FLOAT_LIGHT,
      xl: SHADOW_FLOAT_LIGHT,
      inset: SHADOW_WELL_LIGHT,
      edgeSurface: RAISED_LIGHT,
      edgeAccent: RAISED_FILL_LIGHT,
    },
    dark: {
      sm: SHADOW_CARD_DARK,
      md: SHADOW_FLOAT_DARK,
      lg: SHADOW_FLOAT_DARK,
      xl: SHADOW_FLOAT_DARK,
      inset: SHADOW_WELL_DARK,
      edgeSurface: RAISED_DARK,
      edgeAccent: RAISED_FILL_DARK,
    },
  },
  surfaces: {
    card: { border: "transparent", shadow: "sm" },
    chrome: {
      border: "transparent",
      light: {
        background: WELL_L,
        border: "transparent",
      },
      dark: {
        background: WELL_D,
        border: "transparent",
      },
    },
    inset: {
      light: { background: WELL_L },
      dark: { background: WELL_D },
    },
    overlay: { background: "card", border: "transparent", shadow: "md" },
    modal: { border: "transparent", shadow: "md" },
    hint: { border: "transparent", shadow: "md" },
    glass: {
      material: null,
      border: "transparent",
      shadow: "md",
    },
  },
  feedback: {
    hover: {
      faceOpacity: 1,
      grow: 1,
      destructiveTint: 0.12,
      primary: {
        face: { light: ACCENT_HOVER_L, dark: ACCENT_HOVER_D },
      },
      surface: {
        border: "transparent",
        shadow: "edgeSurface",
        light: {
          background: CONTROL_HOVER_L,
          border: "transparent",
          gradient: RAISED_GRADIENT,
        },
        dark: {
          background: CONTROL_HOVER_D,
          border: "transparent",
          gradient: RAISED_GRADIENT,
        },
      },
    },
    press: {
      scale: 0.96,
      compactScale: 0.96,
      tint: 0.08,
      destructiveTint: 0.12,
      primary: {
        opacity: 1,
        face: { light: ACCENT_HOVER_L, dark: ACCENT_HOVER_D },
        ink: "primary-foreground",
        shadow: "edgeAccent",
      },
      surface: {
        border: "transparent",
        shadow: "edgeSurface",
        light: {
          background: MUTED_L,
          border: "transparent",
          gradient: RAISED_GRADIENT,
        },
        dark: {
          background: MUTED_D,
          border: "transparent",
          gradient: RAISED_GRADIENT,
        },
      },
    },
    focus: { style: "outline", width: 2, offset: 2 },
  },
  motion: {
    fast: { duration: 150, easing: "out-cubic" },
    base: { duration: 260, easing: "out-cubic" },
    slow: { duration: 440, easing: "out-cubic" },
    slower: { duration: 440, easing: "out-cubic" },
    presets: {
      popoverEnter: { fromScale: 0.97, fromY: 4, timing: "base" },
      dialogEnter: { fromScale: 0.97, fromY: 8, timing: "slow" },
      press: { timing: { duration: 150, easing: "out-cubic" } },
    },
  },
  controls: {
    face: {
      raised: {
        border: "transparent",
        shadow: "edgeSurface",
        gradient: RAISED_GRADIENT,
        light: { border: "transparent" },
        dark: { border: "transparent" },
      },
      primary: {
        border: "transparent",
        gradient: FILL_GRADIENT,
        light: { border: "transparent" },
        dark: { border: "transparent" },
      },
    },
    button: {
      corner: { sm: "full", md: "full", lg: "full" },
      pressed: { face: "accent", ink: "primary-ink" },
      outline: {
        face: { dark: "card" },
        edge: { light: "input", dark: "input" },
        hover: { dark: "muted" },
        press: { dark: "accent" },
      },
      destructive: { edge: "destructive" },
    },
    badge: {
      corner: "full",
      field: { corner: "full" },
    },
    field: {
      face: { light: "card", dark: "card" },
      hover: { edge: { light: INK3_L, dark: INK3_D } },
    },
    choice: {
      face: { dark: "card" },
      edge: { color: "oklch(0.61 0.012 266)" },
    },
    switch: {
      trackOffFace: { light: "oklch(0.8898 0.0118 88)", dark: "oklch(0.3337 0.0095 266)" },
      edge: { color: "input" },
      thumb: {
        face: "oklch(1 0 0)",
        gradient: { light: GRIP_GRADIENT_LIGHT, dark: GRIP_GRADIENT_DARK },
        edge: "input",
      },
    },
    fill: {
      gradient: {
        light: "linear-gradient(180deg, oklch(0.56 0.11 241), oklch(0.52 0.11 241))",
        dark: "linear-gradient(180deg, oklch(0.58 0.11 241), oklch(0.533 0.11 241))",
      },
      edge: "none",
      highlight: "none",
    },
    slider: {
      band: { pointer: 24 },
      thumb: {
        size: { pointer: 20, touch: 24 },
        dragging: { pointer: 20, touch: 24 },
        face: "oklch(1 0 0)",
        gradient: { light: GRIP_GRADIENT_LIGHT, dark: GRIP_GRADIENT_DARK },
        edge: "input",
      },
    },
    popup: { corner: 12 },
    list: {
      option: {
        highlight: "muted",
        selected: "transparent",
      },
    },
    tabs: {
      track: {
        face: { light: "muted", dark: "muted" },
      },
      indicator: {
        border: "transparent",
        shadow: "edgeSurface",
        light: { border: "transparent" },
        dark: { background: "card", border: "transparent" },
      },
    },
  },
  meta: {
    overview:
      "Bisel: warm paper, machined bevels on raised controls and capsule buttons, flat outlined fields, and soft flat cards.",
    elevationNote:
      "Cards lie flat with a hairline and a short drop; only controls carry the cut bevel, and floating layers take the deeper soft shadow.",
    dos: [
      "Keep fields flat and outlined; focus is the accent edge plus its soft halo.",
      "Use capsule buttons for all button sizes; keep cards at 14 pt and dialogs at 20 pt.",
      "Let the bevel answer the press: controls sink to 0.96 and swap to the pressed surface.",
    ],
    donts: [
      "Do not raise a field or give it a bevel.",
      "Do not use the 999 px radius on cards or dialogs; it is only for buttons.",
      "Do not tint a control with a colour outside the palette.",
    ],
    contrastWaivers: [],
  },
});

export default bisel;
