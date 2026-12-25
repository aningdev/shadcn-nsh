/** Glisse (`src/styles.css`), Liquid Glass drawn for the web, as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

/** Glass seen edge on: light along the top, its echo along the bottom. */
const RIM = {
  light: "inset 0 1px 0 oklch(1 0 0 / 0.72), inset 0 -1px 0 oklch(1 0 0 / 0.3)",
  dark: "inset 0 1px 0 oklch(1 0 0 / 0.2), inset 0 -1px 0 oklch(1 0 0 / 0.08), inset 0 0 9px oklch(1 0 0 / 0.05)",
} as const;

/**
 * The split of colours at a bent rim (`--lg-glass-dispersion`): a cool line down the leading side
 * and a warm one down the trailing side. CSS cannot bend what is behind a view, so the fringe is drawn.
 */
const DISPERSION = {
  light:
    "inset 1.5px 0 2px -1px oklch(0.74 0.13 235 / 0.3), inset -1.5px 0 2px -1px oklch(0.76 0.14 45 / 0.26)",
  dark: "inset 1.5px 0 2px -1px oklch(0.74 0.13 235 / 0.26), inset -1.5px 0 2px -1px oklch(0.76 0.14 45 / 0.2)",
} as const;

/** The control glass's own edge: a hairline outside it and a small drop. */
const CONTROL_EDGE = {
  light: "0 0 0 0.5px oklch(0 0 0 / 0.08), 0 1px 3px oklch(0 0 0 / 0.08)",
  dark: "0 0 0 0.5px oklch(0 0 0 / 0.2)",
} as const;

export const glisse = defineTheme({
  id: "glisse",
  label: "Glisse",
  extends: base,
  tokens: {
    radius: { control: 16, container: 20, modal: 26, curve: "circular" },
    fixed: { scrim: "oklch(0 0 0 / 0.2)" },
    light: {
      background: "oklch(0.9626 0.0066 286.27)",
      card: "oklch(1 0 0)",
      popover: "oklch(1 0 0)",
      muted: "oklch(0.9233 0.0067 286.27)",
      foreground: "oklch(0.2393 0 0)",
      "muted-foreground": "oklch(0.5 0.0059 286.23)",
      primary: "oklch(0.6321 0.2018 254.09)",
      "primary-foreground": "oklch(1 0 0)",
      secondary: "oklch(0.9349 0.004 286.32)",
      accent: "oklch(0.9233 0.0067 286.27)",
      border: "oklch(0.8834 0.0054 286.29)",
      line: "oklch(0.3588 0.012 285.78 / 0.15)",
      input: "oklch(0.8312 0.0069 286.25)",
      ring: "oklch(0.62 0 0)",
      info: "oklch(0.6321 0.2018 254.09)",
      success: "oklch(0.52 0.14 147.502)",
      warning: "oklch(0.53 0.14 48.886)",
      destructive: "oklch(0.6532 0.2328 25.74)",
    },
    dark: {
      background: "oklch(0.1448 0 0)",
      card: "oklch(0.2277 0.0057 285.93)",
      popover: "oklch(0.2768 0 0)",
      muted: "oklch(0.2939 0.0036 286.18)",
      foreground: "oklch(1 0 0)",
      "muted-foreground": "oklch(0.7105 0.0072 286.22)",
      primary: "oklch(0.6515 0.192 251.47)",
      "primary-foreground": "oklch(1 0 0)",
      secondary: "oklch(0.306 0.0035 286.19)",
      accent: "oklch(0.2939 0.0036 286.18)",
      border: "oklch(0.3492 0.0034 286.22)",
      line: "oklch(0.943 0.0134 286.14 / 0.16)",
      input: "oklch(0.4024 0.0033 286.25)",
      ring: "oklch(0.65 0 0)",
      info: "oklch(0.6515 0.192 251.47)",
      success: "oklch(0.7556 0.2082 146.98)",
      warning: "oklch(0.78237 0.17106 67.223)",
      destructive: "oklch(0.662 0.2246 25.12)",
    },
  },
  metrics: {
    height: { pointer: { sm: 28, md: 32, lg: 40 }, touch: { md: 44, lg: 52 } },
    density: { pointer: { pad: 16 }, touch: { pad: 16 } },
  },
  elevation: {
    light: {
      sm: "0 1px 3px oklch(0 0 0 / 0.06)",
      md: "0 1px 3px oklch(0 0 0 / 0.06)",
      lg: `${RIM.light}, ${DISPERSION.light}, 0 0 0 0.5px oklch(0 0 0 / 0.08), 0 12px 40px oklch(0.22 0.015 285 / 0.14)`,
      xl: `${RIM.light}, ${DISPERSION.light}, 0 0 0 0.5px oklch(0 0 0 / 0.08), 0 16px 48px oklch(0.22 0.015 285 / 0.18)`,
      inset: null,
      edgeSurface: RIM.light,
      edgeAccent: "inset 0 1px 0 oklch(1 0 0 / 0.38), inset 0 -1px 0 oklch(1 0 0 / 0.11)",
    },
    dark: {
      sm: null,
      md: null,
      lg: `${RIM.dark}, ${DISPERSION.dark}, 0 12px 40px oklch(0 0 0 / 0.38)`,
      xl: `${RIM.dark}, ${DISPERSION.dark}, 0 16px 48px oklch(0 0 0 / 0.38)`,
      inset: null,
      edgeSurface: RIM.dark,
      edgeAccent: "inset 0 1px 0 oklch(1 0 0 / 0.27), inset 0 -1px 0 oklch(1 0 0 / 0.08)",
    },
  },
  materials: {
    // `.lg-glass[data-variant="regular"]`: 16px of frost, 1.5 saturation, a fill at about 60%
    // (75% in dark, where muted text needs it).
    "glass-regular": { blur: 16, saturate: 1.5, opacity: { light: 0.6, dark: 0.75 } },
  },
  surfaces: {
    card: {
      shadow: "sm",
      light: { border: "transparent" },
      dark: { border: "oklch(1 0 0 / 0.08)" },
    },
    chrome: {
      material: "glass-regular",
      light: { background: "oklch(0.9707 0.0027 286.35)", border: "oklch(1 0 0 / 0.6)" },
      dark: { background: "oklch(0.2178 0 0)", border: "oklch(1 0 0 / 0.08)" },
    },
    inset: {
      shadow: null,
      light: { background: "oklch(0.9442 0.0053 286.3)", border: "transparent" },
      dark: { background: "oklch(0.2858 0.0036 286.17)", border: "transparent" },
    },
    overlay: {
      material: "glass-regular",
      light: { border: "oklch(1 0 0 / 0.6)" },
      dark: { border: "oklch(1 0 0 / 0.08)" },
    },
    modal: {
      background: "popover",
      material: "glass-regular",
      light: { border: "oklch(1 0 0 / 0.6)" },
      dark: { border: "oklch(1 0 0 / 0.08)" },
    },
    hint: {
      background: "popover",
      material: "glass-regular",
      light: { border: "oklch(1 0 0 / 0.6)" },
      dark: { border: "oklch(1 0 0 / 0.08)" },
    },
    dock: { dark: { background: "popover" } },
  },
  feedback: {
    hover: {
      fill: {
        light: { color: "foreground", alpha: 0.05 },
        dark: { color: "foreground", alpha: 0.1 },
      },
      grow: 1,
    },
    press: { stretch: 0.12, follow: 6 },
    focus: { haloOpacity: 0.5 },
    disabled: { contentOpacity: 0.38 },
  },
  controls: {
    face: {
      raised: {
        light: {
          background: "oklch(1 0 0)",
          border: "transparent",
          shadow: `${RIM.light}, ${CONTROL_EDGE.light}`,
        },
        dark: {
          background: "oklch(0.3052 0 0)",
          border: "transparent",
          shadow: `${RIM.dark}, ${CONTROL_EDGE.dark}`,
        },
      },
      primary: {
        light: { gradient: null, border: "transparent" },
        dark: { gradient: null, border: "transparent" },
      },
    },
    button: {
      corner: { sm: "full", md: "full", lg: "full" },
      pressed: { face: { color: "foreground", alpha: 0.12 } },
      outline: {
        face: { light: "oklch(1 0 0 / 0.75)", dark: "oklch(1 0 0 / 0.13)" },
        edge: "transparent",
        hover: { light: "oklch(0.9442 0.0053 286.3)", dark: "oklch(1 0 0 / 0.2)" },
        press: { light: "oklch(0.9142 0.0067 286.27)", dark: "oklch(1 0 0 / 0.25)" },
        shade: { face: "raised" },
      },
      destructive: { edge: "none" },
    },
    badge: { corner: "full", field: { corner: "full" } },
    field: {
      face: { light: "oklch(1 0 0 / 0.75)", dark: "oklch(1 0 0 / 0.11)" },
      shade: { face: "raised" },
      hover: { edge: "none" },
    },
    choice: {
      face: { light: "oklch(0.8652 0.0068 286.26)", dark: "oklch(0.4031 0.0066 286.1)" },
      shade: "none",
      edge: { color: "none", disabled: "none" },
    },
    switch: {
      size: { pointer: [54, 24], touch: [63, 28] },
      trackOffFace: { light: "oklch(0.7999 0.007 286.24)", dark: "oklch(0.4031 0.0066 286.1)" },
      trackOffShade: "none",
      small: {
        size: { pointer: [44, 20], touch: [48, 22] },
        thumb: { pointer: [26, 16], touch: [28, 18] },
      },
      edge: { off: 0, on: 0, color: "none" },
      // A held knob lifts out of its track, about a third larger, and turns to clear glass.
      thumb: {
        size: { pointer: [31, 20], touch: [37, 24] },
        press: { pointer: [41, 27], touch: [49, 32] },
        pressOpacity: 0.5,
        face: "primary-foreground",
        gradient: null,
        edge: "transparent",
        checked: { face: "primary-foreground", edge: "transparent" },
      },
    },
    track: {
      face: { light: "oklch(0.8956 0.0054 286.29)", dark: "oklch(0.3492 0.0034 286.22)" },
      shade: "none",
      edge: { color: "none" },
    },
    fill: { gradient: null, edge: "none", highlight: "none" },
    slider: {
      thumb: {
        size: { pointer: [24, 16], touch: [37, 24] },
        dragging: { pointer: [32, 22], touch: [49, 32] },
        draggingOpacity: 0.5,
        face: "primary-foreground",
        gradient: null,
        edge: "border",
      },
    },
    popup: { corner: 20 },
    list: {
      option: {
        highlight: {
          light: { color: "foreground", alpha: 0.08 },
          dark: { color: "foreground", alpha: 0.13 },
        },
        selected: "transparent",
      },
    },
    tabs: {
      track: {
        face: {
          light: "oklch(0.5692 0.0152 285.91 / 0.12)",
          dark: "oklch(0.5692 0.0152 285.91 / 0.24)",
        },
      },
      selectedWeight: 500,
      indicator: {
        light: {
          background: "oklch(1 0 0)",
          border: "transparent",
          shadow: "0 1px 3px oklch(0 0 0 / 0.1)",
        },
        dark: { background: "oklch(0.4618 0.0064 286.15)", border: "transparent", shadow: null },
      },
    },
    toolbar: { track: { corner: "full" } },
  },
  meta: {
    overview:
      "Glisse: Liquid Glass drawn for the web, with capsule controls, a lit rim on every pane, a faint colour split at its sides, and system blue.",
    elevationNote:
      "A floating pane is lit along its top and bottom, splits a little colour at its sides, and stands on one wide soft shadow; cards and controls stay close to the page.",
    dos: [
      "Put floating glass over a picture, a colour or scrolling content: over a plain page it reads as a faint outline.",
      "Keep toolbars and docks on the `chrome` and `dock` roles, where iOS, macOS and Android draw system glass that really bends.",
    ],
    donts: ["Do not stack glass on glass: a control inside a pane takes a plain fill."],
    contrastWaivers: [
      {
        fg: "primary-foreground",
        bg: "primary",
        source: "Glisse `--lg-fill` (iOS 26 systemBlue) as shipped upstream",
      },
      {
        fg: "primary-foreground",
        bg: "controls.face.primary",
        source: "Glisse `--lg-fill` (iOS 26 systemBlue) as shipped upstream",
      },
      {
        fg: "primary-ink",
        bg: "background",
        source: "Glisse `--lg-fill` (iOS 26 systemBlue) as shipped upstream",
      },
      {
        fg: "primary-ink",
        bg: "card",
        source: "Glisse `--lg-fill` (iOS 26 systemBlue) as shipped upstream",
      },
      {
        fg: "primary-ink",
        bg: "popover",
        source: "Glisse `--lg-fill` (iOS 26 systemBlue) as shipped upstream",
      },
      {
        fg: "field.edge",
        bg: "card",
        source:
          "Glisse `--lg-field-outline` (black at 6%) as shipped upstream; the lit rim and drop carry the field",
      },
    ],
  },
});

export default glisse;
