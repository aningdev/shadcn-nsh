/** coss ui (`packages/ui/src/styles/globals.css` and its components) as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

/** The bevel coss draws inside its panels and fields: a line at the foot in light, at the top in dark. */
const BEVEL = {
  light: "inset 0 -1px 0 oklch(0 0 0 / 0.04)",
  dark: "inset 0 1px 0 oklch(1 0 0 / 0.06)",
} as const;
const XS = "0 1px 2px 0 oklch(0 0 0 / 0.05)";
const LG = "0 10px 15px -3px oklch(0 0 0 / 0.05), 0 4px 6px -4px oklch(0 0 0 / 0.05)";

export const coss = defineTheme({
  id: "coss",
  label: "coss ui",
  extends: base,
  tokens: {
    radius: { control: 10, container: 16, modal: 16, curve: "circular" },
    fixed: { scrim: "oklch(0 0 0 / 0.32)" },
    light: {
      background: "oklch(1 0 0)",
      card: "oklch(1 0 0)",
      popover: "oklch(1 0 0)",
      muted: "oklch(0.97 0 0)",
      foreground: "oklch(0.269 0 0)",
      "muted-foreground": "oklch(0.505 0 0)",
      primary: "oklch(0.269 0 0)",
      "primary-foreground": "oklch(0.985 0 0)",
      secondary: "oklch(0.97 0 0)",
      accent: "oklch(0.97 0 0)",
      border: "oklch(0 0 0 / 0.08)",
      line: "oklch(0 0 0 / 0.08)",
      input: "oklch(0 0 0 / 0.1)",
      ring: "oklch(0.708 0 0)",
      info: "oklch(0.488 0.243 264.376)",
      success: "oklch(0.508 0.118 165.612)",
      warning: "oklch(0.555 0.163 48.998)",
      destructive: "oklch(0.505 0.213 27.518)",
      "chart-1": "oklch(0.646 0.222 41.116)",
      "chart-2": "oklch(0.6 0.118 184.704)",
      "chart-3": "oklch(0.398 0.07 227.392)",
      "chart-4": "oklch(0.828 0.189 84.429)",
      "chart-5": "oklch(0.769 0.188 70.08)",
    },
    dark: {
      background: "oklch(0.191 0 0)",
      card: "oklch(0.213 0 0)",
      popover: "oklch(0.231 0 0)",
      muted: "oklch(0.26 0 0)",
      foreground: "oklch(0.97 0 0)",
      "muted-foreground": "oklch(0.64 0 0)",
      primary: "oklch(0.97 0 0)",
      "primary-foreground": "oklch(0.269 0 0)",
      secondary: "oklch(0.26 0 0)",
      accent: "oklch(0.26 0 0)",
      border: "oklch(1 0 0 / 0.06)",
      line: "oklch(1 0 0 / 0.08)",
      input: "oklch(1 0 0 / 0.08)",
      ring: "oklch(0.556 0 0)",
      info: "oklch(0.707 0.165 254.624)",
      success: "oklch(0.765 0.177 163.223)",
      warning: "oklch(0.828 0.189 84.429)",
      destructive: "oklch(0.704 0.191 22.216)",
      "chart-1": "oklch(0.488 0.243 264.376)",
      "chart-2": "oklch(0.696 0.17 162.48)",
      "chart-3": "oklch(0.769 0.188 70.08)",
      "chart-4": "oklch(0.627 0.265 303.9)",
      "chart-5": "oklch(0.645 0.246 16.439)",
    },
    tintAlpha: { light: 0.08 },
    // coss washes the 500 step and writes on it with the 700 (light) or the 400 (dark).
    tints: {
      light: {
        info: "oklch(0.623 0.214 259.815 / 0.08)",
        success: "oklch(0.696 0.17 162.48 / 0.08)",
        warning: "oklch(0.769 0.188 70.08 / 0.08)",
        destructive: "oklch(0.637 0.237 25.331 / 0.08)",
      },
      dark: {
        info: "oklch(0.623 0.214 259.815 / 0.16)",
        success: "oklch(0.696 0.17 162.48 / 0.16)",
        warning: "oklch(0.769 0.188 70.08 / 0.16)",
        destructive: "oklch(0.637 0.237 25.331 / 0.16)",
      },
    },
  },
  metrics: {
    height: {
      pointer: { sm: 28, md: 32, lg: 36 },
    },
    density: { pointer: { pad: 24 }, touch: { pad: 24 } },
    control: { pointer: { padding: 12 }, touch: { padding: 12 } },
  },
  elevation: {
    light: {
      sm: XS,
      md: `${BEVEL.light}, ${XS}`,
      lg: `${BEVEL.light}, ${LG}`,
      xl: `${BEVEL.light}, ${LG}`,
      inset: null,
      edgeSurface: BEVEL.light,
      edgeAccent:
        "inset 0 1px 0 oklch(1 0 0 / 0.16), 0 1px 2px 0 oklch(from {primary} l c h / 0.24)",
    },
    dark: {
      sm: XS,
      md: `${BEVEL.dark}, ${XS}`,
      lg: `${BEVEL.dark}, ${LG}`,
      xl: `${BEVEL.dark}, ${LG}`,
      inset: null,
      edgeSurface: BEVEL.dark,
      edgeAccent:
        "inset 0 1px 0 oklch(1 0 0 / 0.16), 0 1px 2px 0 oklch(from {primary} l c h / 0.24)",
    },
  },
  materials: {
    // A softer ink than the base needs a little more fill to read over any ground.
    "glass-clear": { opacity: { light: 0.53, dark: 0.75 } },
  },
  surfaces: {
    chrome: {
      light: { background: "oklch(0.985 0 0)", border: "oklch(0 0 0 / 0.06)" },
      dark: { background: "oklch(0.178 0 0)", border: "border" },
    },
    inset: { light: { background: "muted" }, dark: { background: "muted" } },
    modal: { background: "popover" },
    hint: { background: "popover" },
    dock: {
      material: null,
      light: { border: "border" },
      dark: { background: "popover", border: "border" },
    },
  },
  feedback: {
    hover: {
      fill: "accent",
      faceOpacity: 0.9,
      grow: 1,
      surface: {
        light: { background: "oklch(0.985 0 0)", border: "input" },
        dark: { background: "oklch(0.289 0 0)", border: "input" },
      },
    },
    press: {
      scale: 1,
      surface: {
        shadow: null,
        light: { background: "oklch(0.985 0 0)" },
        dark: { background: "oklch(0.289 0 0)", border: "input" },
      },
      primary: { opacity: 0.9, shadow: "inset 0 1px 0 oklch(0 0 0 / 0.08)" },
    },
    // A button's ring is a solid outline; a field's is a halo (`ring-ring/24`).
    focus: { style: "outline", width: 2, offset: 1, haloOpacity: 0.24 },
    disabled: { contentOpacity: 0.64 },
  },
  motion: { presets: { dialogEnter: { fromScale: 0.98 } } },
  controls: {
    face: {
      raised: {
        background: "popover",
        light: { border: "input" },
        dark: { background: "oklch(0.26 0 0)", border: "input" },
      },
      primary: { light: { border: "primary" }, dark: { border: "primary" } },
    },
    button: {
      pressed: { face: { color: "foreground", alpha: 0.08 } },
      secondary: {
        face: "secondary",
        hover: { light: "oklch(0.955 0 0)", dark: "oklch(0.289 0 0)" },
        press: { light: "oklch(0.94 0 0)", dark: "oklch(0.31 0 0)" },
      },
      outline: {
        face: { light: "popover", dark: { color: "foreground", alpha: 0.026 } },
        edge: "input",
        hover: { light: "oklch(0.985 0 0)", dark: { color: "foreground", alpha: 0.052 } },
        press: { light: "oklch(0.985 0 0)", dark: { color: "foreground", alpha: 0.052 } },
        shade: { face: "raised" },
        pressShade: "none",
      },
      destructive: { edge: "none" },
    },
    badge: { corner: 6, field: { corner: 6 } },
    field: {
      face: { dark: { color: "foreground", alpha: 0.026 } },
      soft: {
        face: { light: { color: "foreground", alpha: 0.05 } },
        hover: { light: { color: "foreground", alpha: 0.08 } },
      },
      hover: { edge: "none" },
      shade: { face: "raised" },
      focus: { color: "ring", shape: "halo" },
    },
    choice: {
      corner: { pointer: 4, touch: 5 },
      face: { light: "background", dark: { color: "foreground", alpha: 0.026 } },
      shade: { face: "raised" },
      edge: { color: "input", disabled: "input" },
    },
    dot: { inset: { pointer: 4, touch: 6 } },
    switch: {
      size: { pointer: [30, 18], touch: [38, 22] },
      trackOffFace: { light: "oklch(0.92 0 0)", dark: "oklch(0.31 0 0)" },
      small: { size: { pointer: [24, 14], touch: [30, 18] } },
      edge: { off: 0, on: 0, color: "none" },
      thumb: {
        face: "background",
        gradient: null,
        edge: "transparent",
        checked: { face: "background", edge: "transparent" },
      },
    },
    track: {
      face: { light: "oklch(0.92 0 0)", dark: "oklch(0.31 0 0)" },
      shade: "none",
      edge: { color: "none" },
    },
    fill: { gradient: null, edge: "none", highlight: "none" },
    slider: {
      height: { pointer: 4, touch: 4 },
      thumb: {
        size: { pointer: 16 },
        dragging: { pointer: 19, touch: 24 },
        face: "oklch(1 0 0)",
        gradient: null,
        edge: { dark: "background" },
      },
    },
    popup: { corner: "control" },
    list: {
      item: { rowHeight: { pointer: { title: 28 } } },
      // The chosen row is marked by its check alone.
      option: { highlight: { color: "foreground", alpha: 0.05 }, selected: "transparent" },
    },
    tabs: {
      track: { face: "muted", corner: "control" },
      indicator: {
        light: { border: "transparent" },
        dark: { background: "oklch(0.32 0 0)", border: "transparent" },
      },
    },
    toolbar: { track: { face: "none" } },
  },
  meta: {
    overview:
      "coss ui's default look: white and near-black neutrals, 10-point controls, 16-point cards and a one-line bevel inside every panel and field.",
    elevationNote:
      "Shadows stay at 5%: a one-point drop under cards and fields, a wide one under popups. The bevel is a dark line at the foot in light and a light line at the top in dark.",
    dos: ["Keep the bevel with the drop: together they lift a white panel off a white page."],
    donts: ["Do not add accent colour to neutral controls; status colours carry status only."],
    contrastWaivers: [
      {
        fg: "ring",
        bg: "background",
        source: "coss ui light `ring` (neutral-400) as shipped upstream (2.58:1)",
      },
      {
        fg: "ring",
        bg: "card",
        source: "coss ui light `ring` (neutral-400) as shipped upstream (2.58:1)",
      },
      {
        fg: "ring",
        bg: "popover",
        source: "coss ui light `ring` (neutral-400) as shipped upstream (2.58:1)",
      },
      {
        fg: "field.edge",
        bg: "background",
        source:
          "coss ui light `input` (black at 10%) as shipped upstream; the field is white on white",
      },
      {
        fg: "field.edge",
        bg: "card",
        source:
          "coss ui light `input` (black at 10%) as shipped upstream; the field is white on white",
      },
      {
        fg: "choice.edge",
        bg: "background",
        source:
          "coss ui light `input` (black at 10%) as shipped upstream; the box is white on white",
      },
      {
        fg: "choice.edge",
        bg: "card",
        source:
          "coss ui light `input` (black at 10%) as shipped upstream; the box is white on white",
      },
    ],
  },
});

export default coss;
