/**
 * Arwes (dark source, light derived) over `base`: cyan-tinted near-black page, bright cyan
 * primary, square corners, one-point edges, and a zero-offset glow instead of a cast shadow.
 * Palette stops are the HSL ramps from apps/docs/src/config/theme.ts, converted to oklch.
 */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

export const arwes = defineTheme({
  id: "arwes",
  label: "Arwes",
  extends: base,
  tokens: {
    radius: { control: 0, container: 0, modal: 0 },
    fixed: { scrim: "oklch(0.15083 0.00681 196.45187 / 0.72)" },
    light: {
      background: "oklch(0.96608 0.00597 197.05769)",
      card: "oklch(0.98668 0.00271 197.11293)",
      popover: "oklch(0.99001 0.00203 197.12395)",
      muted: "oklch(0.9173 0.01309 196.92814)",
      foreground: "oklch(0.26014 0.02418 195.7669)",
      "muted-foreground": "oklch(0.47081 0.03792 195.93892)",
      primary: "oklch(0.42293 0.06650 194.93233)",
      "primary-foreground": "oklch(0.98658 0.01056 196.98507)",
      secondary: "oklch(0.89208 0.14625 109.03108)",
      "secondary-foreground": "oklch(0.15381 0.0086 107.36974)",
      accent: "oklch(0.87815 0.08788 195.66977)",
      "accent-foreground": "oklch(0.26014 0.02418 195.7669)",
      border: "oklch(0.55258 0.08859 194.89467)",
      line: "oklch(0.53013 0.08181 194.96835 / 0.28)",
      input: "oklch(0.55258 0.08859 194.89467)",
      ring: "oklch(0.49279 0.07844 194.90859)",
      info: "oklch(0.42293 0.06650 194.93233)",
      success: "oklch(0.55258 0.08859 194.89467)",
      warning: "oklch(0.65869 0.13546 109.6059)",
      destructive: "oklch(0.56177 0.13655 32.93511)",
      "chart-1": "oklch(0.64311 0.10388 194.88005)",
      "chart-2": "oklch(0.89208 0.14625 109.03108)",
      "chart-3": "oklch(0.56177 0.13655 32.93511)",
      "chart-4": "oklch(0.8065 0.12695 194.93042)",
      "chart-5": "oklch(0.65869 0.13546 109.6059)",
    },
    dark: {
      background: "oklch(0.15083 0.00681 196.45187)",
      card: "oklch(0.20139 0.0104 196.35505)",
      popover: "oklch(0.22582 0.01257 196.29597)",
      muted: "oklch(0.29101 0.02122 196.04654)",
      foreground: "oklch(0.95124 0.0362 196.55879)",
      "muted-foreground": "oklch(0.87815 0.08788 195.66977)",
      primary: "oklch(0.80672 0.12702 194.92982)",
      "primary-foreground": "oklch(0.15096 0.00698 196.43571)",
      secondary: "oklch(0.4336 0.1005 109.4)",
      "secondary-foreground": "oklch(0.95506 0.06336 107.54154)",
      accent: "oklch(0.28461 0.0242 107.8436)",
      "accent-foreground": "oklch(0.9873 0.01835 106.73094)",
      border: "oklch(0.64311 0.10388 194.88005)",
      line: "oklch(0.87386 0.07537 195.85923 / 0.16)",
      input: "oklch(0.72814 0.11817 194.8706)",
      ring: "oklch(0.8065 0.12695 194.93042)",
      info: "oklch(0.8065 0.12695 194.93042)",
      success: "oklch(0.87815 0.08788 195.66977)",
      warning: "oklch(0.88956 0.14463 109.01189)",
      destructive: "oklch(0.6536 0.15645 32.90448)",
      "chart-1": "oklch(0.8065 0.12695 194.93042)",
      "chart-2": "oklch(0.88956 0.14463 109.01189)",
      "chart-3": "oklch(0.6536 0.15645 32.90448)",
      "chart-4": "oklch(0.64311 0.10388 194.88005)",
      "chart-5": "oklch(0.82193 0.17002 109.62191)",
    },
  },
  metrics: {
    height: {
      pointer: { md: 32, lg: 40 },
      touch: { sm: 36, md: 44 },
    },
    control: {
      pointer: { padding: 16 },
      touch: { padding: 16 },
    },
  },
  elevation: {
    light: {
      sm: "0 0 3px oklch(from {primary} l c h / 0.18)",
      md: "0 0 6px oklch(from {primary} l c h / 0.18)",
      lg: "0 0 12px oklch(from {primary} l c h / 0.15)",
      xl: "0 0 18px oklch(from {primary} l c h / 0.15)",
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
    dark: {
      sm: "0 0 4px oklch(from {primary} l c h / 0.45)",
      md: "0 0 8px oklch(from {primary} l c h / 0.45)",
      lg: "0 0 16px oklch(from {primary} l c h / 0.35)",
      xl: "0 0 24px oklch(from {primary} l c h / 0.35)",
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
  },
  // Both built-in CSS fills fall just under body-ink AA over pure black at the default opacity;
  // a slightly denser fill keeps the dark-teal ink readable on any ground, as coss does.
  materials: {
    clear: { opacity: { light: 0.56, dark: 0.75 } },
    smoked: { opacity: { light: 0.7, dark: 0.72 } },
  },
  surfaces: {
    chrome: {
      light: { background: "oklch(0.995 0.002 197)" },
      dark: { background: "oklch(0.18937 0.00979 196.35466)" },
      border: "border",
      shadow: "sm",
    },
    inset: { background: "muted", shadow: null },
    modal: { background: "popover" },
    glass: {
      material: null,
      background: "popover",
      shadow: "lg",
    },
  },
  feedback: {
    hover: {
      fill: { color: "primary", alpha: 0.08 },
      faceOpacity: 1,
      grow: 1,
      surface: {
        background: "card",
        border: "primary",
        shadow: "md",
        light: { border: "primary" },
        dark: { border: "primary" },
      },
    },
    press: {
      scale: 1,
      compactScale: 1,
      surface: {
        background: "card",
        border: "primary",
        shadow: "sm",
        light: { border: "primary" },
        dark: { border: "primary" },
      },
      primary: { opacity: 1, shadow: "xl" },
    },
    focus: { width: 2, offset: 2, haloOpacity: 0.35 },
    disabled: { contentOpacity: 0.45 },
  },
  controls: {
    face: {
      raised: {
        background: "card",
        border: "border",
        shadow: "sm",
      },
      primary: {
        border: "primary",
        shadow: "md",
      },
    },
    button: {
      pressed: { face: "primary", ink: "primary-foreground" },
      tinted: {
        edge: { color: "primary", alpha: 0.45 },
      },
      secondary: { face: "secondary" },
      outline: {
        face: "none",
        edge: "primary",
        hover: { color: "primary", alpha: 0.08 },
        press: { color: "primary", alpha: 0.16 },
        pressShade: "none",
      },
      destructive: { edge: "destructive" },
      shade: "none",
    },
    field: {
      face: { dark: { color: "primary", alpha: 0.08 } },
      hover: { edge: "primary" },
      focus: { width: 2, shape: "ring" },
    },
    choice: {
      size: { pointer: 18, touch: 20 },
      corner: { pointer: 0, touch: 0 },
      cell: 0,
      face: "background",
      shade: "none",
      edge: { color: "input", disabled: "muted-foreground" },
      checked: { face: "primary" },
      radio: { checked: { face: "primary" } },
    },
    switch: {
      corner: 0,
      trackOffFace: "muted",
      trackOffShade: "none",
      edge: { color: "input" },
      thumb: {
        corner: 0,
        face: "foreground",
        gradient: null,
        edge: "foreground",
        checked: { face: "background", edge: "background" },
      },
    },
    track: {
      corner: 0,
      face: "muted",
      shade: "none",
      edge: { color: "input" },
    },
    fill: { gradient: null, edge: "none", highlight: "none" },
    slider: {
      height: { pointer: 12, touch: 16 },
      thumb: {
        corner: 0,
        face: "primary",
        gradient: null,
        edge: "primary",
      },
    },
    progress: { height: 8 },
    list: {
      option: { highlight: "primary", selected: "transparent" },
    },
    tabs: {
      track: { face: "none", corner: 0 },
      selectedWeight: 600,
      // Tab labels always wear the page foreground, so the selected plate stays a quiet fill
      // and lets the cyan edge mark the choice.
      indicator: {
        light: { background: "muted", border: "primary" },
        dark: { background: "muted", border: "primary" },
      },
    },
  },
  meta: {
    overview:
      "Arwes' dark sci-fi console: a cyan-tinted near-black page, bright cyan readings and edges, square corners, one-point lines and a zero-offset cyan glow. The light appearance is derived from the same ramps with a cool off-white page, dark teal ink and weaker glow.",
    elevationNote:
      "No cast shadow: every step is a zero-offset blur in the primary cyan, enlarging from 4 points to 24 in dark and 3 to 18 at reduced alpha in light.",
    dos: [
      "Keep surfaces near the page colour and let one-point cyan edges and the glow carry separation.",
      "Use square corners and flat fills; the source's frames are drawn in SVG, not rounded.",
    ],
    donts: [
      "Do not restore cut corners, corner brackets, frame assembly, text decoding, canvas backgrounds or sound; those are source motion and canvas effects outside the theme contract.",
      "Do not introduce cast shadows or rounded corners.",
    ],
    contrastWaivers: [],
  },
});

export default arwes;
