/** HeroUI v3 (`packages/styles/themes/default/variables.css`) as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

const ACCENT = "oklch(0.6204 0.195 253.83)";
/** `--accent-hover`: the accent mixed with 10% of its foreground (snow). */
const ACCENT_HOVER = "oklch(from {primary} calc(l + 0.0371) calc(c * 0.9) h)";
const SNOW = "oklch(0.9911 0 0)";
const ECLIPSE = "oklch(0.2103 0.0059 285.89)";

export const heroui = defineTheme({
  id: "heroui",
  label: "HeroUI",
  extends: base,
  tokens: {
    radius: { control: 12, container: 24, modal: 24, curve: "circular" },
    fixed: { scrim: "oklch(0 0 0 / 0.5)" },
    light: {
      background: "oklch(0.9702 0 0)",
      card: "oklch(1 0 0)",
      popover: "oklch(1 0 0)",
      muted: "oklch(0.94 0.001 286.38)",
      foreground: ECLIPSE,
      "muted-foreground": "oklch(0.5517 0.0138 285.94)",
      primary: ACCENT,
      "primary-foreground": SNOW,
      "primary-ink": "oklch(0.4974 0.138 254.22)",
      secondary: "oklch(0.94 0.001 286.38)",
      "secondary-foreground": "oklch(0.4974 0.138 254.22)",
      accent: "oklch(0.94 0.001 286.38)",
      border: "oklch(0.9 0.004 286.32)",
      line: "oklch(0.92 0.004 286.32)",
      input: "oklch(0.9 0.004 286.32)",
      ring: ACCENT,
      info: "oklch(0.4974 0.138 254.22)",
      success: "oklch(0.5089 0.1088 151.75)",
      warning: "oklch(0.5152 0.0823 71.27)",
      destructive: "oklch(0.4921 0.1478 24.92)",
    },
    dark: {
      background: "oklch(0.12 0.005 285.823)",
      card: ECLIPSE,
      popover: ECLIPSE,
      muted: "oklch(0.274 0.006 286.03)",
      foreground: SNOW,
      "muted-foreground": "oklch(0.705 0.015 286.067)",
      primary: ACCENT,
      "primary-foreground": SNOW,
      "primary-ink": "oklch(0.7215 0.1418 253.83)",
      secondary: "oklch(0.274 0.006 286.03)",
      "secondary-foreground": "oklch(0.7215 0.1418 253.83)",
      accent: "oklch(0.274 0.006 286.03)",
      border: "oklch(0.28 0.006 286.033)",
      // HeroUI's separator (0.25) is 1.10:1 on a card, below the divider band; the border shade reads.
      line: "oklch(0.28 0.006 286.033)",
      input: "oklch(0.28 0.006 286.033)",
      ring: ACCENT,
      info: "oklch(0.7215 0.1418 253.83)",
      success: "oklch(0.8033 0.1407 150.81)",
      warning: "oklch(0.8669 0.1009 76.34)",
      destructive: "oklch(0.7023 0.1431 24.63)",
    },
    tintAlpha: { light: 0.15, dark: 0.12 },
    tints: {
      light: {
        primary: "oklch(0.6204 0.195 253.83 / 0.15)",
        info: "oklch(0.6204 0.195 253.83 / 0.15)",
        success: "oklch(0.7329 0.1935 150.81 / 0.15)",
        warning: "oklch(0.7819 0.1585 72.33 / 0.15)",
        destructive: "oklch(0.6532 0.2328 25.74 / 0.15)",
      },
      dark: {
        primary: "oklch(0.6204 0.195 253.83 / 0.12)",
        info: "oklch(0.6204 0.195 253.83 / 0.12)",
        success: "oklch(0.7329 0.1935 150.81 / 0.12)",
        warning: "oklch(0.8203 0.1388 76.34 / 0.12)",
        destructive: "oklch(0.594 0.1967 24.63 / 0.15)",
      },
    },
  },
  metrics: {
    height: { pointer: { sm: 32, md: 36, lg: 40 }, touch: { sm: 36, lg: 44 } },
    density: { pointer: { pad: 16 }, touch: { pad: 16 } },
    control: { pointer: { padding: 16 }, touch: { padding: 16 } },
  },
  elevation: {
    light: {
      sm: "0 0 0 1px oklch(0 0 0 / 0.04), 0 1px 2px 0 oklch(0 0 0 / 0.04)",
      md: "0 0 0 1px oklch(0 0 0 / 0.04), 0 1px 2px 0 oklch(0 0 0 / 0.04)",
      lg: "0 2px 8px 0 oklch(0 0 0 / 0.06), 0 -6px 12px 0 oklch(0 0 0 / 0.03), 0 14px 28px 0 oklch(0 0 0 / 0.08)",
      xl: "0 2px 8px 0 oklch(0 0 0 / 0.06), 0 -6px 12px 0 oklch(0 0 0 / 0.03), 0 14px 28px 0 oklch(0 0 0 / 0.08)",
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
    dark: {
      sm: "0 0 0 1px oklch(1 0 0 / 0.14), 0 1px 2px 0 oklch(0 0 0 / 0.4)",
      md: "0 0 0 1px oklch(1 0 0 / 0.14), 0 1px 2px 0 oklch(0 0 0 / 0.4)",
      lg: "inset 0 0 1px 0 oklch(1 0 0 / 0.3)",
      xl: "inset 0 0 1px 0 oklch(1 0 0 / 0.3)",
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
  },
  surfaces: {
    // HeroUI has no sidebar colour: the frame takes its `surface`, which sits off the page.
    chrome: { light: { background: "card" }, dark: { background: "card" }, border: "border" },
    card: { border: "transparent" },
    overlay: { border: "transparent" },
    modal: { background: "popover", border: "transparent" },
    hint: { background: "popover", border: "transparent" },
    inset: { light: { background: "muted" }, dark: { background: "muted" }, border: "transparent" },
    glass: { material: null, shadow: "sm" },
  },
  feedback: {
    hover: { fill: "accent", primary: { face: ACCENT_HOVER }, grow: 1 },
    press: { compactScale: 0.97, tint: 0, primary: { opacity: 1, face: ACCENT_HOVER } },
    focus: { style: "outline", width: 2, offset: 2 },
  },
  motion: {
    presets: {
      popoverEnter: { fromScale: 0.9, fromY: 4 },
      dialogEnter: { fromScale: 1.05 },
    },
  },
  controls: {
    face: {
      raised: {
        background: "card",
        shadow: "sm",
        light: { border: "transparent" },
        dark: { border: "transparent" },
      },
      primary: { shadow: null, light: { border: "transparent" }, dark: { border: "transparent" } },
    },
    button: {
      corner: { sm: "full", md: "full", lg: "full" },
      pressed: { face: { tint: "primary" }, ink: "primary-ink" },
      secondary: {
        face: "secondary",
        hover: { light: "oklch(0.9108 0.0012 286.28)", dark: "oklch(0.3027 0.0058 286.03)" },
        press: { light: "oklch(0.9108 0.0012 286.28)", dark: "oklch(0.3027 0.0058 286.03)" },
      },
      outline: {
        face: "transparent",
        edge: "border",
        hover: { color: "secondary", alpha: 0.6 },
        press: { color: "secondary", alpha: 0.6 },
      },
      destructive: { edge: "none" },
      shade: "none",
    },
    badge: { corner: "full" },
    field: {
      face: "card",
      soft: {
        face: {
          light: { color: "foreground", alpha: 0.045 },
          dark: { color: "foreground", alpha: 0.09 },
        },
        hover: {
          light: { color: "foreground", alpha: 0.07 },
        },
      },
      hover: { edge: "none" },
      shade: { face: "raised" },
      edge: { color: "none", bottom: "none" },
    },
    choice: {
      corner: { pointer: 6 },
      cell: "full",
      face: "card",
      shade: { face: "raised" },
      edge: { width: 0, color: "none", disabled: "none" },
    },
    dot: { inset: { pointer: 4.5, touch: 6 }, pressed: { pointer: 3.5, touch: 4.5 } },
    switch: {
      size: { pointer: [40, 20], touch: [48, 24] },
      trackOffFace: "secondary",
      small: {
        size: { pointer: [32, 16], touch: [40, 20] },
        thumb: { pointer: [16.5, 12], touch: [22, 16] },
      },
      edge: { off: 0, on: 0, color: "none" },
      thumb: {
        size: { pointer: [22, 16], touch: [27.5, 20] },
        press: "same",
        face: "oklch(1 0 0)",
        gradient: null,
        edge: "transparent",
        checked: { face: "primary-foreground", edge: "transparent" },
      },
    },
    track: { face: "secondary", shade: "none", edge: { color: "none" } },
    fill: { gradient: null, edge: "none", highlight: "none" },
    slider: {
      height: { pointer: 20, touch: 20 },
      thumb: {
        size: { pointer: [28, 20], touch: [28, 20] },
        dragging: { pointer: [25, 18], touch: [25, 18] },
        face: "primary-foreground",
        gradient: null,
        edge: "primary",
      },
    },
    progress: { height: 8 },
    list: {
      item: {
        rowHeight: { pointer: { title: 36, detail: 48 } },
      },
      option: {
        // `accent` over the popover, as a wash, so the row still shows on a glass popup.
        highlight: {
          light: { color: "foreground", alpha: 0.085 },
          dark: { color: "foreground", alpha: 0.066 },
        },
        selected: "transparent",
      },
    },
    tabs: {
      track: {
        face: {
          light: { color: "foreground", alpha: 0.045 },
          dark: { color: "foreground", alpha: 0.09 },
        },
        corner: 20,
      },
      indicator: {
        light: { border: "transparent" },
        dark: { background: "oklch(0.3964 0.01 285.93)", border: "transparent" },
      },
    },
    toolbar: { track: { face: "none" } },
  },
  meta: {
    overview:
      "HeroUI v3's default look: neutral grounds, one blue accent, capsule buttons, borderless fields and 24-point cards on a one-point ring shadow.",
    elevationNote:
      "Cards, fields and unchecked boxes take a one-point ring and a one-point drop; popovers and dialogs a wide soft shadow in light and an inner hairline in dark.",
    dos: [
      "Keep fields borderless: the ring in `elevation.sm` is what separates them from the page.",
    ],
    donts: ["Do not add backdrop blur or gradients to HeroUI surfaces."],
    contrastWaivers: [
      {
        fg: "primary-foreground",
        bg: "primary",
        source: "HeroUI v3 default theme as shipped upstream: snow on the accent (3.59:1)",
      },
      {
        fg: "primary-foreground",
        bg: "controls.face.primary",
        source: "HeroUI v3 default theme as shipped upstream: snow on the accent (3.59:1)",
      },
      {
        fg: "primary-foreground",
        bg: "feedback.hover.primary.face",
        source: "HeroUI v3 `--accent-hover` as shipped upstream: the accent with 10% snow",
      },
      {
        fg: "primary-foreground",
        bg: "feedback.press.primary.face",
        source: "HeroUI v3 `--accent-hover` as shipped upstream: the accent with 10% snow",
      },
      {
        fg: "muted-foreground",
        bg: "background",
        source: "HeroUI v3 default theme as shipped upstream: muted on background (4.43:1)",
      },
      {
        fg: "muted-foreground",
        bg: "muted",
        source: "HeroUI v3 default theme as shipped upstream: muted on default (4.06:1)",
      },
    ],
  },
});

export default heroui;
