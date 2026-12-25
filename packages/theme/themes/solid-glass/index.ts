/** Solid Glass (`src/solid-glass.css`) as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

const NAVY = "oklch(0.3 0.02 265 / ";

/** Nearly solid: the pane says glass by its rim and its thickness, not by what shows through. */
const PANE = {
  blur: 26,
  saturate: 1.8,
  opacity: { light: 0.96, dark: 0.96 },
  tint: { light: { fill: 0.9 }, dark: { fill: 0.9 } },
} as const;

export const solidGlass = defineTheme({
  id: "solid-glass",
  label: "Solid Glass",
  extends: base,
  tokens: {
    radius: { control: 11, container: 20, modal: 20, curve: "circular" },
    fixed: { scrim: "oklch(0 0 0 / 0.1)" },
    light: {
      background: "oklch(0.925 0.007 265)",
      // Solid Glass's panes are 60% (cards) and 44% (sidebar) over the page; these are the composites.
      card: "oklch(0.958 0.005 265)",
      popover: "oklch(0.985 0.003 265)",
      muted: "oklch(0.9 0.008 265)",
      foreground: "oklch(0.16 0 0)",
      "muted-foreground": "oklch(0.47 0 0)",
      primary: "oklch(0.2 0 0)",
      "primary-foreground": "oklch(0.985 0 0)",
      secondary: "oklch(0.88 0.008 265)",
      accent: "oklch(0.88 0.008 265)",
      border: `${NAVY}0.13)`,
      line: `${NAVY}0.13)`,
      input: `${NAVY}0.15)`,
      ring: "oklch(0.7 0 0)",
      info: "oklch(0.5 0.17 255)",
      success: "oklch(0.5 0.13 152)",
      warning: "oklch(0.54 0.14 58)",
      destructive: "oklch(0.55 0.235 27.325)",
      "chart-1": "oklch(0.7 0 0)",
      "chart-2": "oklch(0.54 0 0)",
      "chart-3": "oklch(0.44 0 0)",
      "chart-4": "oklch(0.35 0 0)",
      "chart-5": "oklch(0.27 0 0)",
    },
    dark: {
      background: "oklch(0.16 0 0)",
      card: "oklch(0.229 0 0)",
      popover: "oklch(0.22 0 0)",
      muted: "oklch(0.265 0 0)",
      foreground: "oklch(0.985 0 0)",
      "muted-foreground": "oklch(0.72 0 0)",
      primary: "oklch(0.94 0 0)",
      "primary-foreground": "oklch(0.18 0 0)",
      secondary: "oklch(0.295 0 0)",
      accent: "oklch(0.28 0 0)",
      border: "oklch(1 0 0 / 0.11)",
      line: "oklch(1 0 0 / 0.11)",
      input: "oklch(1 0 0 / 0.13)",
      ring: "oklch(0.52 0 0)",
      info: "oklch(0.76 0.12 250)",
      success: "oklch(0.74 0.16 152)",
      warning: "oklch(0.77 0.15 62)",
      destructive: "oklch(0.704 0.191 22.216)",
      "chart-1": "oklch(0.94 0 0)",
      "chart-2": "oklch(0.83 0 0)",
      "chart-3": "oklch(0.69 0 0)",
      "chart-4": "oklch(0.56 0 0)",
      "chart-5": "oklch(0.44 0 0)",
    },
  },
  metrics: {
    height: { pointer: { sm: 28, md: 32, lg: 36 } },
    density: { pointer: { pad: 16 }, touch: { pad: 16 } },
  },
  elevation: {
    light: {
      sm: "0 1px 2px oklch(0.3 0.06 265 / 0.06)",
      md: "inset 0 1px 0 oklch(1 0 0 / 0.9), inset 0 0 0 1px oklch(1 0 0 / 0.35), 0 1px 2px oklch(0.3 0.06 265 / 0.06), 0 12px 32px -14px oklch(0.3 0.06 265 / 0.28)",
      lg: "inset 0 1px 0 oklch(1 0 0 / 0.9), 0 10px 24px -10px oklch(0.3 0.06 265 / 0.28), 0 3px 8px -3px oklch(0.3 0.06 265 / 0.14)",
      xl: "inset 0 1px 0 oklch(1 0 0 / 0.9), inset 0 -1px 0 oklch(0.38 0.03 265 / 0.16), 0 24px 60px -18px oklch(0.3 0.06 265 / 0.28), 0 6px 16px -6px oklch(0.3 0.06 265 / 0.14)",
      inset: "inset 0 1px 1.5px oklch(0.3 0.06 265 / 0.14), inset 0 -1px 0 oklch(1 0 0 / 0.85)",
      edgeSurface: "inset 0 1px 0 oklch(1 0 0 / 0.8)",
      edgeAccent:
        "inset 0 1px 0 oklch(1 0 0 / 0.3), inset 0 -1px 0 oklch(0 0 0 / 0.45), inset 0 0 0 1px oklch(1 0 0 / 0.07), 0 1px 2px oklch(0.3 0.06 265 / 0.06), 0 8px 18px -9px oklch(0.3 0.06 265 / 0.28)",
    },
    dark: {
      sm: "0 1px 2px oklch(0 0 0 / 0.1)",
      md: "inset 0 1px 0 oklch(1 0 0 / 0.16), inset 0 0 0 1px oklch(1 0 0 / 0.04), 0 1px 2px oklch(0 0 0 / 0.1), 0 12px 32px -14px oklch(0 0 0 / 0.6)",
      lg: "inset 0 1px 0 oklch(1 0 0 / 0.16), 0 10px 24px -10px oklch(0 0 0 / 0.6), 0 3px 8px -3px oklch(0 0 0 / 0.22)",
      xl: "inset 0 1px 0 oklch(1 0 0 / 0.16), 0 24px 60px -18px oklch(0 0 0 / 0.6), 0 6px 16px -6px oklch(0 0 0 / 0.22)",
      inset: "inset 0 1px 1.5px oklch(0 0 0 / 0.38), inset 0 -1px 0 oklch(1 0 0 / 0.09)",
      edgeSurface: "inset 0 1px 0 oklch(1 0 0 / 0.11)",
      edgeAccent:
        "inset 0 1px 0 oklch(1 0 0), inset 0 -1px 0 oklch(0 0 0 / 0.22), inset 0 0 0 1px oklch(0 0 0 / 0.07), 0 1px 2px oklch(0 0 0 / 0.1), 0 8px 18px -9px oklch(0 0 0 / 0.6)",
    },
  },
  // Popups and dialogs stay as they are; the glass over pictures follows the intensity.
  materials: { acrylic: PANE, frosted: PANE },
  surfaces: {
    card: {
      light: { border: "oklch(0.38 0.03 265 / 0.1)" },
      dark: { border: "oklch(1 0 0 / 0.06)" },
    },
    chrome: {
      light: { background: "oklch(0.947 0.006 265)", border: `${NAVY}0.12)` },
      dark: { background: "oklch(0.135 0 0)", border: "oklch(1 0 0 / 0.1)" },
    },
    inset: { light: { background: "muted" }, dark: { background: "oklch(0.2 0 0)" } },
    overlay: {
      material: "acrylic",
      shadow: "xl",
      light: { border: "oklch(0.38 0.03 265 / 0.22)" },
      dark: { border: "oklch(1 0 0 / 0.06)" },
    },
    modal: {
      background: "popover",
      material: "acrylic",
      light: { border: "oklch(0.38 0.03 265 / 0.22)" },
      dark: { border: "oklch(1 0 0 / 0.06)" },
    },
    hint: {
      background: "popover",
      material: "acrylic",
      light: { border: "oklch(0.38 0.03 265 / 0.22)" },
      dark: { border: "oklch(1 0 0 / 0.06)" },
    },
    glass: { material: "frosted", dark: { background: "popover" } },
  },
  feedback: {
    hover: {
      fill: {
        light: { color: "foreground", alpha: 0.055 },
        dark: { color: "foreground", alpha: 0.08 },
      },
      grow: 1,
      surface: {
        light: { background: "oklch(0.88 0.006 265)" },
        dark: { background: "oklch(0.33 0 0)" },
      },
    },
    press: {
      scale: 1,
      translateY: 1,
      surface: {
        light: { background: "oklch(0.86 0.007 265)" },
        dark: { background: "oklch(0.3 0 0)" },
      },
    },
    focus: { haloOpacity: 0.5 },
  },
  controls: {
    face: {
      raised: {
        light: { background: "oklch(0.972 0.003 265)" },
        dark: { background: "oklch(0.283 0 0)" },
      },
      primary: { light: { border: "transparent" }, dark: { border: "transparent" } },
    },
    button: {
      pressed: { face: { color: "foreground", alpha: 0.12 } },
      outline: {
        face: { light: "oklch(0.972 0.003 265)", dark: { color: "foreground", alpha: 0.07 } },
        hover: { light: "oklch(0.88 0.006 265)", dark: { color: "foreground", alpha: 0.12 } },
        press: { light: "oklch(0.86 0.007 265)", dark: { color: "foreground", alpha: 0.14 } },
        shade: { face: "raised" },
      },
      destructive: { edge: "none" },
    },
    badge: { corner: "full", field: { corner: 7 } },
    field: {
      face: { light: "oklch(0.97 0.003 265)", dark: { color: "foreground", alpha: 0.06 } },
      shade: { face: "raised" },
      hover: { edge: "none" },
    },
    choice: {
      corner: { pointer: 4, touch: 6 },
      face: { surface: "inset" },
      edge: { color: "border", disabled: "border" },
    },
    dot: { inset: { pointer: 4, touch: 6 } },
    switch: {
      size: { pointer: [32, 18] },
      small: { size: { pointer: [24, 14] } },
      edge: { on: 0 },
      thumb: {
        press: "same",
        face: { dark: "oklch(0.97 0 0)" },
        gradient: null,
        edge: { light: "oklch(0.38 0.03 265 / 0.1)", dark: "transparent" },
        checked: {
          face: { dark: "primary-foreground" },
          edge: "transparent",
        },
      },
    },
    track: { face: { surface: "inset" } },
    fill: { gradient: null, edge: "none", highlight: "none" },
    slider: {
      thumb: {
        size: { pointer: 16 },
        face: { dark: "oklch(0.97 0 0)" },
        gradient: null,
        edge: { light: "oklch(0.38 0.03 265 / 0.1)", dark: "transparent" },
      },
    },
    popup: { corner: 14 },
    list: { option: { highlight: { color: "foreground", alpha: 0.08 } } },
    tabs: {
      track: { face: { surface: "inset" }, corner: "control", shade: "inset" },
      indicator: {
        shadow: ["edgeSurface", "sm"],
        light: { background: "popover", border: "popover" },
        dark: { background: "oklch(0.33 0 0)", border: "oklch(0.33 0 0)" },
      },
    },
    toolbar: { track: { shade: "inset" } },
  },
  meta: {
    overview:
      "Solid Glass: near-solid panes told apart by a lit top rim, a thin edge and their thickness, over a cool grey page with monochrome controls.",
    elevationNote:
      "Depth is thickness: a pane carries a bright top rim, an edge line and one long soft shade; a groove carries the same light the other way round.",
    dos: [
      "Read hovered, chosen and held as one neutral state layer.",
      "Cut switches, sliders and tab trays into the page with the `inset` shade.",
    ],
    donts: ["Do not raise the transparency: a popup keeps its fill at 96%."],
    contrastWaivers: [
      {
        fg: "ring",
        bg: "background",
        source: "Solid Glass light `ring` (oklch 0.7) as shipped upstream",
      },
      {
        fg: "ring",
        bg: "card",
        source: "Solid Glass light `ring` (oklch 0.7) as shipped upstream",
      },
      {
        fg: "ring",
        bg: "popover",
        source: "Solid Glass light `ring` (oklch 0.7) as shipped upstream",
      },
      {
        fg: "field.edge",
        bg: "card",
        source:
          "Solid Glass light `input` (navy at 15%) as shipped upstream; the lit rim and drop carry the field",
      },
    ],
  },
});

export default solidGlass;
