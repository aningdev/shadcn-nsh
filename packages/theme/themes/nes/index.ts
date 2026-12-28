/**
 * NES.css (`scss/`) as a sparse override over `base`. The light palette is the source's own; dark
 * follows its `is-dark` variants. Its 4-pixel borders become 3 points at desktop control heights.
 */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

/** The app ships the pixel face itself; until then the system's monospaced one stands in. */
const PIXEL = '"Press Start 2P", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

/**
 * A button's shaded edge: the source shades each tone by hand, about 30% darker than its fill, so
 * one translucent black serves every tone. Pressed, the shade moves to the top and left.
 */
const SHADE = "oklch(0 0 0 / 0.28)";
const RAISED = `inset -3px -3px 0 0 ${SHADE}`;
const RAISED_HOVER = `inset -5px -5px 0 0 ${SHADE}`;
const PUSHED = `inset 3px 3px 0 0 ${SHADE}`;

export const nes = defineTheme({
  id: "nes",
  label: "NES.css",
  extends: base,
  tokens: {
    font: { sans: PIXEL, mono: PIXEL },
    // A 3-point corner on a 3-point edge drops the corner pixel, as the source's border does.
    radius: { control: 3, container: 3, modal: 3, curve: "circular" },
    fixed: { scrim: "oklch(0 0 0 / 0.3)" },
    light: {
      background: "#ffffff",
      card: "#ffffff",
      popover: "#ffffff",
      muted: "#e7e7e7",
      foreground: "#212529",
      "muted-foreground": "#5c636a",
      primary: "#209cee",
      "primary-foreground": "#ffffff",
      "primary-ink": "#006bb3",
      secondary: "#ffffff",
      accent: "#e7e7e7",
      border: "#212529",
      line: "oklch(0 0 0 / 0.15)",
      input: "#212529",
      ring: "#006bb3",
      info: "#006bb3",
      success: "#3a7d22",
      warning: "#946000",
      destructive: "#ce372b",
      "chart-1": "#209cee",
      "chart-2": "#92cc41",
      "chart-3": "#f7d51d",
      "chart-4": "#e76e55",
      "chart-5": "#212529",
    },
    dark: {
      background: "#212529",
      card: "#212529",
      popover: "#212529",
      muted: "#3a4047",
      foreground: "#ffffff",
      "muted-foreground": "#adafbc",
      primary: "#209cee",
      "primary-foreground": "#ffffff",
      "primary-ink": "#6cc0f5",
      secondary: "#3a4047",
      accent: "#4a5159",
      border: "#ffffff",
      line: "oklch(1 0 0 / 0.15)",
      input: "#ffffff",
      ring: "#209cee",
      info: "#6cc0f5",
      success: "#92cc41",
      warning: "#f7d51d",
      destructive: "#ee8a74",
      "chart-1": "#209cee",
      "chart-2": "#92cc41",
      "chart-3": "#f7d51d",
      "chart-4": "#e76e55",
      "chart-5": "#ffffff",
    },
  },
  metrics: {
    height: {
      pointer: { sm: 32, md: 36, lg: 44 },
    },
    stroke: { hairline: 2, control: 3 },
    typography: {
      label: { fontWeight: 400 },
      title: { fontWeight: 700 },
      headline: { fontWeight: 700 },
      display: { fontWeight: 700 },
    },
  },
  elevation: {
    light: {
      sm: RAISED,
      md: null,
      lg: null,
      xl: null,
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
    dark: {
      sm: RAISED,
      md: null,
      lg: null,
      xl: null,
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
  },
  surfaces: {
    card: { shadow: null },
    chrome: {
      light: { background: "#fcfcfc", border: "border" },
      dark: { background: "#2b3035", border: "border" },
    },
    inset: {
      shadow: null,
      light: { background: "muted" },
      dark: { background: "muted" },
    },
    overlay: { shadow: null },
    modal: { shadow: null },
    hint: { shadow: null, background: "popover" },
    dock: {
      material: null,
      shadow: null,
      light: { border: "border" },
      dark: { background: "popover", border: "border" },
    },
  },
  feedback: {
    hover: {
      fill: "accent",
      faceOpacity: 1,
      grow: 1,
      primary: { face: "#108de0" },
      surface: {
        shadow: RAISED_HOVER,
        light: { background: "accent" },
        dark: { background: "accent", border: "border" },
      },
    },
    press: {
      scale: 1,
      compactScale: 1,
      surface: {
        shadow: PUSHED,
        light: { background: "accent", border: "border" },
        dark: { background: "accent", border: "border" },
      },
      primary: { opacity: 1, face: "#108de0", shadow: PUSHED },
    },
    focus: { width: 4, haloOpacity: 0.45 },
    disabled: {
      contentOpacity: 0.6,
      replaceFace: true,
      surface: {
        shadow: RAISED,
        light: { background: "#d3d3d3", foreground: "muted-foreground" },
        dark: { background: "muted", foreground: "muted-foreground", border: "muted-foreground" },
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
      themeSwitch: { kind: "none", duration: 0 },
    },
  },
  controls: {
    face: {
      raised: {
        shadow: "sm",
        dark: { border: "border" },
      },
      primary: {
        shadow: "sm",
        light: { border: "border" },
        dark: { border: "border" },
      },
    },
    button: {
      pressed: { face: "primary", ink: "primary-foreground" },
      tinted: { face: { color: "primary", alpha: 0.15 }, edge: "border" },
      outline: {
        face: "none",
        edge: "border",
        hover: "accent",
        press: "accent",
      },
      destructive: { edge: "border" },
    },
    field: {
      face: "background",
      hover: { edge: "none" },
      focus: { width: 4, shape: "halo", color: "ring" },
    },
    choice: {
      size: { pointer: 20, touch: 24 },
      box: { pointer: 20, touch: 24 },
      corner: { pointer: 2, touch: 2 },
      cell: 0,
      face: "background",
      shade: "none",
      edge: { width: 2, color: "foreground", disabled: "muted-foreground" },
      // A chosen box stays the page's ground; only the mark tells.
      checked: { face: "background", edge: "foreground", ink: "foreground" },
      radio: { checked: { face: "background", edge: "foreground", ink: "foreground" } },
    },
    switch: {
      corner: 3,
      trackOffFace: "background",
      trackOffShade: "none",
      edge: { off: 2, on: 2, color: "foreground" },
      thumb: {
        corner: 0,
        face: "foreground",
        gradient: null,
        edge: "foreground",
        shadow: null,
        checked: { face: "primary-foreground", edge: "foreground" },
      },
    },
    track: {
      corner: 3,
      face: "background",
      shade: "none",
      // Grey, unlike the source's black: a bar 4 points tall is all edge, and must still read empty.
      edge: { width: 2, color: { color: "foreground", alpha: 0.5 } },
    },
    fill: { gradient: null, edge: "foreground", highlight: "none" },
    slider: {
      height: { pointer: 12, touch: 12 },
      thumb: {
        corner: 2,
        size: { pointer: 20 },
        dragging: { pointer: 20 },
        face: "secondary",
        gradient: null,
        edge: "foreground",
      },
    },
    progress: { height: 18, thinHeight: 8 },
    list: {
      option: { highlight: { color: "foreground", alpha: 0.1 }, selected: "transparent" },
    },
    toolbar: {
      track: { face: "background", edge: { width: 2, color: "border" }, corner: 3 },
    },
    tabs: {
      track: { face: "none", corner: 0 },
      indicator: {
        foreground: "primary-foreground",
        light: { background: "primary", border: "border" },
        dark: { background: "primary", border: "border" },
      },
    },
  },
  meta: {
    overview:
      "NES.css's 8-bit console look: white ground and near-black ink, thick borders with the corner pixel left out, flat bright fills shaded on the right and bottom edge, and a pixel or monospaced face throughout.",
    elevationNote:
      "Nothing casts a shadow. A button is raised by a hard inner shade on its right and bottom edge, and pushed by the same shade on its top and left; panels stand on their border alone.",
    dos: [
      "Keep the thick border around every button, field and panel; it separates them, not a shadow.",
      "Ship the Press Start 2P face with the app for the full look, and check long labels: it is wide.",
    ],
    donts: [
      "Do not blur, fade or round; every edge is a hard step.",
      "Do not tint panels; colour belongs to buttons, badges and progress.",
    ],
    contrastWaivers: [
      {
        fg: "primary-foreground",
        bg: "primary",
        source: "NES.css `.nes-btn.is-primary` as shipped upstream: white on #209cee (2.98:1)",
      },
      {
        fg: "primary-foreground",
        bg: "controls.face.primary",
        source: "NES.css `.nes-btn.is-primary` as shipped upstream: white on #209cee (2.98:1)",
      },
      {
        fg: "primary-foreground",
        bg: "tabs.indicator",
        source: "NES.css `.nes-btn.is-primary` as shipped upstream: white on #209cee (2.98:1)",
      },
      {
        fg: "primary-foreground",
        bg: "feedback.hover.primary.face",
        source:
          "NES.css `.nes-btn.is-primary:hover` as shipped upstream: white on #108de0 (3.55:1)",
      },
      {
        fg: "primary-foreground",
        bg: "feedback.press.primary.face",
        source:
          "NES.css `.nes-btn.is-primary:hover` as shipped upstream: white on #108de0 (3.55:1)",
      },
    ],
  },
});

export default nes;
