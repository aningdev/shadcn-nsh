/**
 * system.css (`style.css`) as a sparse override over `base`.
 * Only the light palette is stated in the source (white primary, black secondary, `#A5A5A5`
 * tertiary, `#B6B7B8` disabled); dark is the inversion of those four values.
 */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

const LIGHT_SHADOW = "2px 2px 0 0 oklch(from {foreground} l c h)";
const DARK_SHADOW = "2px 2px 0 0 oklch(from {foreground} l c h)";

export const systemCss = defineTheme({
  id: "system-css",
  label: "system.css",
  extends: base,
  tokens: {
    radius: { control: 2, container: 2, modal: 2 },
    fixed: { scrim: "oklch(0 0 0 / 0.5)" },
    light: {
      background: "oklch(1 0 0)",
      card: "oklch(1 0 0)",
      popover: "oklch(1 0 0)",
      muted: "oklch(0.72193 0 0)",
      foreground: "oklch(0 0 0)",
      "muted-foreground": "oklch(0 0 0)",
      primary: "oklch(0 0 0)",
      "primary-foreground": "oklch(1 0 0)",
      "primary-ink": "oklch(0 0 0)",
      secondary: "oklch(1 0 0)",
      "secondary-foreground": "oklch(0 0 0)",
      accent: "oklch(0.72193 0 0)",
      "accent-foreground": "oklch(0 0 0)",
      border: "oklch(0 0 0)",
      line: "oklch(0 0 0 / 0.15)",
      input: "oklch(0 0 0)",
      ring: "oklch(0 0 0)",
      info: "oklch(0 0 0)",
      success: "oklch(0 0 0)",
      warning: "oklch(0 0 0)",
      destructive: "oklch(0 0 0)",
      "chart-1": "oklch(0 0 0)",
      "chart-2": "oklch(0.4676 0 0)",
      "chart-3": "oklch(0.72193 0 0)",
      "chart-4": "oklch(0.77893 0.00181 247.845)",
      "chart-5": "oklch(0.62085 0 0)",
    },
    dark: {
      background: "oklch(0 0 0)",
      card: "oklch(0 0 0)",
      popover: "oklch(0 0 0)",
      muted: "oklch(0.4676 0 0)",
      foreground: "oklch(1 0 0)",
      "muted-foreground": "oklch(1 0 0)",
      primary: "oklch(1 0 0)",
      "primary-foreground": "oklch(0 0 0)",
      "primary-ink": "oklch(1 0 0)",
      secondary: "oklch(0 0 0)",
      "secondary-foreground": "oklch(1 0 0)",
      accent: "oklch(0.4676 0 0)",
      "accent-foreground": "oklch(1 0 0)",
      border: "oklch(1 0 0)",
      line: "oklch(1 0 0 / 0.15)",
      input: "oklch(1 0 0)",
      ring: "oklch(1 0 0)",
      info: "oklch(1 0 0)",
      success: "oklch(1 0 0)",
      warning: "oklch(1 0 0)",
      destructive: "oklch(1 0 0)",
      "chart-1": "oklch(1 0 0)",
      "chart-2": "oklch(0.77893 0.00181 247.845)",
      "chart-3": "oklch(0.72193 0 0)",
      "chart-4": "oklch(0.4676 0 0)",
      "chart-5": "oklch(0.62085 0 0)",
    },
  },
  metrics: {
    control: {
      pointer: { padding: 12 },
      touch: { padding: 12 },
    },
    stroke: { hairline: 1.5, control: 1.5 },
  },
  elevation: {
    light: {
      sm: LIGHT_SHADOW,
      md: LIGHT_SHADOW,
      lg: LIGHT_SHADOW,
      xl: LIGHT_SHADOW,
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
    dark: {
      sm: DARK_SHADOW,
      md: DARK_SHADOW,
      lg: DARK_SHADOW,
      xl: DARK_SHADOW,
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
  },
  surfaces: {
    card: { shadow: "lg" },
    chrome: {
      shadow: "lg",
      light: { background: "oklch(0.94 0 0)" },
      dark: { background: "oklch(0.18 0 0)" },
    },
    inset: {
      light: { background: "card" },
      dark: { background: "card" },
      border: "foreground",
      shadow: null,
    },
    modal: { shadow: "lg" },
    glass: {
      material: null,
      shadow: "lg",
      light: { border: "border" },
      dark: { background: "popover", border: "border" },
    },
  },
  feedback: {
    disabled: {
      replaceFace: true,
      surface: {
        background: "background",
        shadow: null,
        light: { foreground: "#b6b7b8", border: "#b6b7b8" },
        dark: { foreground: "#6a6b6c", border: "#6a6b6c" },
      },
    },
    hover: {
      fill: "transparent",
      faceOpacity: 1,
      grow: 1,
      surface: {
        foreground: "secondary-foreground",
        shadow: "lg",
        light: { background: "secondary" },
        dark: { background: "secondary" },
      },
    },
    press: {
      scale: 1,
      compactScale: 1,
      tint: 0,
      surface: {
        background: "foreground",
        foreground: "background",
        shadow: "lg",
        light: { border: "foreground" },
        dark: { border: "foreground" },
      },
      primary: { opacity: 1, face: "foreground", ink: "background", shadow: "lg" },
    },
    focus: { style: "outline", width: 2, offset: 2 },
  },
  controls: {
    face: {
      raised: {
        background: "card",
        shadow: "lg",
        light: { border: "foreground" },
        dark: { border: "foreground" },
      },
      primary: {
        light: { border: "foreground" },
        dark: { border: "foreground" },
        shadow: "lg",
      },
    },
    button: {
      pressed: { face: "primary", ink: "primary-foreground" },
      tinted: { face: { color: "foreground", alpha: 0.15 }, edge: "foreground" },
      outline: {
        face: "none",
        edge: "foreground",
        hover: "none",
        press: "foreground",
        pressShade: "none",
      },
      destructive: { edge: "foreground" },
    },
    field: {
      face: { dark: "background" },
      hover: { edge: "none" },
      focus: { width: 2, shape: "ring" },
      edge: { bottom: "foreground" },
    },
    choice: {
      size: { pointer: 20, touch: 24 },
      corner: { pointer: 0, touch: 0 },
      cell: 0,
      face: "background",
      shade: "none",
      edge: { width: 1.5, color: "foreground", disabled: "foreground" },
      checked: { face: "primary" },
      radio: { checked: { face: "primary" } },
    },
    switch: {
      corner: 2,
      trackOffFace: "background",
      trackOffShade: "none",
      edge: { off: 1.5, on: 1.5, color: "foreground" },
      thumb: {
        corner: 0,
        face: "foreground",
        gradient: null,
        edge: "foreground",
        shadow: null,
        checked: { face: "background" },
      },
    },
    track: {
      corner: 2,
      face: "background",
      shade: "none",
      edge: { width: 1.5, color: "foreground" },
    },
    fill: { gradient: null, edge: "none", highlight: "none" },
    slider: {
      height: { pointer: 16, touch: 16 },
      thumb: {
        corner: 2,
        face: "background",
        gradient: null,
        edge: "foreground",
        shadow: null,
      },
    },
    progress: { height: 16 },
    list: {
      option: { highlight: "primary", selected: "transparent" },
    },
    tabs: {
      track: { face: "none", corner: 0 },
      selectedWeight: 600,
      // Tab labels always wear the page foreground, so the selected plate uses the source's
      // tertiary gray and a solid ink edge instead of inverting to black.
      indicator: {
        shadow: null,
        light: { background: "accent", border: "foreground" },
        dark: { background: "accent", border: "foreground" },
      },
    },
  },
  meta: {
    overview:
      "system.css's monochrome desktop: white ground and ink black, 1.5-point solid edges, square corners and a blur-less 2-point hard shadow; pressing inverts to black ground with white ink. Dark is derived by inverting the four source colours.",
    elevationNote:
      "One hard shadow at every step: 2 points right and down, no blur, in the ink colour — black in light, white in dark.",
    dos: [
      "Keep edges solid and square; the bitmap-frame look is approximated with 1.5-point lines and 2-point corners.",
      "Keep press as a plain inversion with no shrink or travel.",
    ],
    donts: [
      "Do not add hover fills or motion; the source has neither.",
      "Do not use gradients or blur on surfaces.",
    ],
    contrastWaivers: [],
  },
});

export default systemCss;
