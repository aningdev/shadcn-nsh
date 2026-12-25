/** Mac OS X Aqua (igorfelipeduca/aqua) as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

/** The blue gel: light caught at the top, a hard line at the middle, light coming back below. */
const GEL = {
  light: "linear-gradient(180deg, #b9dcff 0%, #6cb0f7 42%, #2f7de0 50%, #4d9cf2 78%, #9fd7ff 100%)",
  dark: "linear-gradient(180deg, #6f9fd6 0%, #3a76c0 42%, #1c549f 50%, #2c69b8 78%, #5a9bdc 100%)",
};
const GEL_EDGE = { light: "#1c5fb8", dark: "#123c78" };
const GEL_SHADOW = {
  light:
    "inset 0 1px 1px rgb(255 255 255 / 0.75), inset 0 -3px 7px rgb(255 255 255 / 0.6), 0 1px 3px rgb(20 60 130 / 0.35)",
  dark: "inset 0 1px 1px rgb(255 255 255 / 0.35), inset 0 -3px 7px rgb(255 255 255 / 0.18), 0 1px 3px rgb(0 0 0 / 0.5)",
};

/** The white gel of every other button. */
const PEARL = {
  light: "linear-gradient(180deg, #fdfdfe 0%, #e4e7ec 48%, #d3d7de 52%, #eceef2 100%)",
  dark: "linear-gradient(180deg, #5d636d 0%, #474c55 48%, #3a3f47 52%, #4b515b 100%)",
};
const PEARL_PRESSED = {
  light: "linear-gradient(180deg, #d9dce2 0%, #c6cad2 48%, #b7bcc6 52%, #d3d7de 100%)",
  dark: "linear-gradient(180deg, #40454d 0%, #333840 48%, #292d34 52%, #393e46 100%)",
};
const PEARL_SHADOW = {
  light: "inset 0 1px 1px rgb(255 255 255 / 0.9), 0 1px 2px rgb(20 60 130 / 0.2)",
  dark: "inset 0 1px 1px rgb(255 255 255 / 0.22), 0 1px 2px rgb(0 0 0 / 0.45)",
};

/** A slider's and a switch's bead. */
const BEAD = {
  light: "linear-gradient(180deg, #ffffff 0%, #d5d9df 70%, #c3c8cf 100%)",
  dark: "linear-gradient(180deg, #e3e6eb 0%, #b4bac4 70%, #9aa1ac 100%)",
};
const BEAD_EDGE = { light: "#8b909a", dark: "#1d2025" };
const BEAD_SHADOW = "inset 0 1px 0 rgb(255 255 255 / 0.9), 0 1px 3px rgb(20 30 50 / 0.35)";

/** The barber pole over the gel of a progress bar. */
const pole = (gel: string, stripe: string) =>
  `repeating-linear-gradient(135deg, ${stripe} 0 7px, transparent 7px 14px), ${gel}`;

export const aqua = defineTheme({
  id: "aqua",
  label: "Aqua",
  extends: base,
  tokens: {
    radius: { control: 6, container: 10, modal: 10, curve: "circular" },
    light: {
      background: "#eef0f3",
      card: "#f7f8fa",
      popover: "#f7f8fa",
      muted: "#e4e7ec",
      foreground: "#000000",
      "muted-foreground": "#5f656e",
      primary: "#2a6fd0",
      "primary-foreground": "#ffffff",
      "primary-ink": "#1c5fb8",
      secondary: "#e4e7ec",
      accent: "#d5e6fb",
      border: "#aeb3bc",
      line: "oklch(0 0 0 / 0.14)",
      input: "#8b909a",
      ring: "#3a86e0",
      info: "#1c5fb8",
      success: "#2c7a33",
      warning: "#8a5a00",
      destructive: "#c42b22",
      "chart-1": "#2f7de0",
      "chart-2": "#4aa64f",
      "chart-3": "#e39a1c",
      "chart-4": "#e03a2f",
      "chart-5": "#8b5cc7",
    },
    dark: {
      background: "#25282d",
      card: "#2e3238",
      popover: "#343940",
      muted: "#3a3f47",
      foreground: "#ffffff",
      "muted-foreground": "#adb3bd",
      primary: "#2f6fc4",
      "primary-foreground": "#ffffff",
      "primary-ink": "#8dc0f8",
      secondary: "#474c55",
      accent: "#2b4668",
      border: "#565c66",
      line: "oklch(1 0 0 / 0.13)",
      input: "#7d838e",
      ring: "#6cb0f7",
      info: "#8dc0f8",
      success: "#7fd084",
      warning: "#f0bd5a",
      destructive: "#ff8a7e",
      "chart-1": "#6cb0f7",
      "chart-2": "#7fd084",
      "chart-3": "#f0bd5a",
      "chart-4": "#ff8a7e",
      "chart-5": "#b99ae6",
    },
  },
  elevation: {
    light: {
      sm: "0 1px 2px rgb(20 30 50 / 0.18)",
      md: "0 3px 8px rgb(20 30 50 / 0.25)",
      lg: "0 6px 18px rgb(20 30 50 / 0.3)",
      xl: "0 12px 36px rgb(20 30 50 / 0.4)",
      inset: "inset 0 1px 3px rgb(0 0 0 / 0.25)",
      edgeSurface: "inset 0 1px 0 rgb(255 255 255 / 0.9)",
      edgeAccent: "inset 0 1px 1px rgb(255 255 255 / 0.75)",
    },
    dark: {
      sm: "0 1px 2px rgb(0 0 0 / 0.4)",
      md: "0 3px 8px rgb(0 0 0 / 0.5)",
      lg: "0 6px 18px rgb(0 0 0 / 0.55)",
      xl: "0 12px 36px rgb(0 0 0 / 0.65)",
      inset: "inset 0 1px 3px rgb(0 0 0 / 0.55)",
      edgeSurface: "inset 0 1px 0 rgb(255 255 255 / 0.12)",
      edgeAccent: "inset 0 1px 1px rgb(255 255 255 / 0.35)",
    },
  },
  surfaces: {
    card: { shadow: "sm" },
    // The pinstripes of the window frame, drawn behind a sidebar.
    chrome: {
      light: {
        background: "#eef1f6",
        gradient: "repeating-linear-gradient(180deg, #f4f6fa 0 2px, #eaeef4 2px 4px)",
        border: "#a9adb5",
      },
      dark: {
        background: "#2a2e34",
        gradient: "repeating-linear-gradient(180deg, #2d3138 0 2px, #282c32 2px 4px)",
        border: "#16181b",
      },
    },
    inset: { light: { background: "#ffffff" }, dark: { background: "#1f2226" } },
    modal: { background: "background" },
    glass: {
      material: null,
      light: { border: "border" },
      dark: { background: "background", border: "border" },
    },
  },
  feedback: {
    hover: {
      faceOpacity: 0.95,
      grow: 1,
      surface: {
        light: { gradient: PEARL.light, border: "#8b909a", shadow: PEARL_SHADOW.light },
        dark: { gradient: PEARL.dark, border: "#7d838e", shadow: PEARL_SHADOW.dark },
      },
    },
    press: {
      scale: 1,
      compactScale: 1,
      primary: { opacity: 0.85 },
      surface: {
        light: {
          gradient: PEARL_PRESSED.light,
          border: "#8b909a",
          shadow: "inset 0 1px 3px rgb(20 30 50 / 0.3)",
        },
        dark: {
          gradient: PEARL_PRESSED.dark,
          border: "#7d838e",
          shadow: "inset 0 1px 3px rgb(0 0 0 / 0.5)",
        },
      },
    },
    focus: { haloOpacity: 0.7 },
  },
  controls: {
    face: {
      raised: {
        light: { gradient: PEARL.light, border: "#aeb3bc", shadow: PEARL_SHADOW.light },
        dark: { gradient: PEARL.dark, border: "#1d2025", shadow: PEARL_SHADOW.dark },
      },
      primary: {
        light: {
          foreground: "#000000",
          background: "#4a95ef",
          gradient: GEL.light,
          border: GEL_EDGE.light,
          shadow: GEL_SHADOW.light,
        },
        dark: { gradient: GEL.dark, border: GEL_EDGE.dark, shadow: GEL_SHADOW.dark },
      },
    },
    button: {
      corner: { sm: "full", md: "full", lg: "full" },
      pressed: { face: { face: "primary" } },
      outline: { edge: "input" },
    },
    field: { face: { light: "#ffffff", dark: "#1f2226" }, shade: "inset" },
    choice: {
      corner: { touch: 6 },
      face: { light: "#f4f5f7", dark: "#3a3f47" },
      edge: { color: "input", disabled: "input" },
    },
    switch: {
      trackOffFace: { light: "#d7dbe2", dark: "#1f2226" },
      edge: { color: "input" },
      thumb: {
        face: { light: "#e6e9ee", dark: "#c3c8cf" },
        gradient: BEAD,
        edge: BEAD_EDGE,
        shadow: BEAD_SHADOW,
        checked: {
          face: { light: "#e6e9ee", dark: "#c3c8cf" },
          edge: BEAD_EDGE,
          gradient: BEAD,
        },
      },
    },
    track: {
      face: { light: "#d7dbe2", dark: "#1f2226" },
      edge: { color: { light: "#a9adb5", dark: "#16181b" } },
    },
    fill: {
      gradient: {
        light: pole(GEL.light, "rgb(255 255 255 / 0.35)"),
        dark: pole(GEL.dark, "rgb(255 255 255 / 0.18)"),
      },
      edge: "none",
      highlight: "none",
    },
    progress: { height: 14 },
    slider: {
      height: { pointer: 8 },
      range: { light: "#4a95ef", dark: "#2c69b8" },
      thumb: {
        size: { pointer: 18, touch: 26 },
        dragging: { pointer: 18, touch: 26 },
        face: { light: "#e6e9ee", dark: "#c3c8cf" },
        gradient: BEAD,
        edge: BEAD_EDGE,
        shadow: BEAD_SHADOW,
      },
    },
    scrollbar: { thickness: { pointer: 10 } },
    list: { option: { highlight: "primary", selected: "transparent" } },
    tabs: {
      track: {
        face: { light: "#eceef2", dark: "#3a3f47" },
        edge: { color: { light: "#8b909a", dark: "#1d2025" } },
      },
      indicator: {
        light: { gradient: GEL.light, border: GEL_EDGE.light, shadow: "edgeAccent" },
        dark: { gradient: GEL.dark, border: GEL_EDGE.dark, shadow: "edgeAccent" },
      },
    },
  },
  meta: {
    overview:
      "Mac OS X Aqua: gel buttons lit from above, a pinstriped sidebar, white beads on sunken grooves, a barber-pole progress bar and one deep blue.",
    elevationNote:
      "Gel is a gradient with a hard line at its middle and light inside its rim; windows, menus and dialogs stand on one soft blue-grey shadow.",
    dos: [
      "Give one button in a dialog the blue gel; the rest stay pearl white.",
      "Keep pinstripes on the window frame, behind a sidebar.",
    ],
    donts: [
      "Do not lay long text over gel: it is for a button's label, a tab and a mark.",
      "Do not flatten the gel into one colour.",
    ],
  },
});

export default aqua;
