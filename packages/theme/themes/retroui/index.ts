/**
 * RetroUI (`app/global.css` and `components/retroui/*.tsx`) as a sparse override over `base`.
 * Values follow the light root and the `.dark` block; status colours other than `destructive`
 * are derived from the palette because the source defines none.
 */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

const PRIMARY_HOVER = "oklch(0.86521 0.17683 90.382)";

export const retroui = defineTheme({
  id: "retroui",
  label: "RetroUI",
  extends: base,
  tokens: {
    radius: { control: 0, container: 0, modal: 0 },
    fixed: { scrim: "oklch(0 0 0 / 0.85)" },
    light: {
      background: "oklch(0.94875 0.01186 51.318)",
      card: "oklch(1 0 0)",
      popover: "oklch(1 0 0)",
      muted: "oklch(0.87302 0 0)",
      foreground: "oklch(0 0 0)",
      "muted-foreground": "oklch(0.4676 0 0)",
      primary: "oklch(0.89598 0.17261 95.956)",
      "primary-foreground": "oklch(0 0 0)",
      "primary-ink": "oklch(0.52 0.12 88)",
      secondary: "oklch(0 0 0)",
      "secondary-foreground": "oklch(1 0 0)",
      accent: "oklch(0.91868 0.12095 97.546)",
      "accent-foreground": "oklch(0 0 0)",
      border: "oklch(0 0 0)",
      line: "oklch(0 0 0 / 0.15)",
      // The field edge is Tailwind's default `currentColor` border on `border-2`.
      input: "oklch(0 0 0)",
      ring: "oklch(0 0 0)",
      info: "oklch(0.48 0.14 250)",
      success: "oklch(0.48 0.12 140)",
      warning: "oklch(0.5 0.12 70)",
      destructive: "oklch(0.61222 0.20817 22.241)",
      "chart-1": "oklch(0.77561 0.13531 300.419)",
      "chart-2": "oklch(0.89033 0.17385 171.262)",
      "chart-3": "oklch(0.92984 0.11892 113.637)",
      "chart-4": "oklch(0 0 0)",
      "chart-5": "oklch(0.68905 0.27364 340.55)",
    },
    dark: {
      background: "oklch(0.21779 0 0)",
      card: "oklch(0.26032 0 0)",
      popover: "oklch(0.26032 0 0)",
      muted: "oklch(0.37032 0.01188 285.805)",
      foreground: "oklch(0.97015 0 0)",
      // A step lighter than the source's #a0a0a0 so the muted pair clears body text contrast.
      "muted-foreground": "oklch(0.76 0 0)",
      primary: "oklch(0.89598 0.17261 95.956)",
      "primary-foreground": "oklch(0 0 0)",
      "primary-ink": "oklch(0.89598 0.17261 95.956)",
      secondary: "oklch(0.34846 0 0)",
      "secondary-foreground": "oklch(0.97015 0 0)",
      accent: "oklch(0.91868 0.12095 97.546)",
      "accent-foreground": "oklch(0 0 0)",
      border: "oklch(0.47478 0 0)",
      line: "oklch(1 0 0 / 0.12)",
      input: "oklch(0.97015 0 0)",
      ring: "oklch(0.89598 0.17261 95.956)",
      info: "oklch(0.78 0.12 250)",
      success: "oklch(0.78 0.14 145)",
      warning: "oklch(0.82 0.13 80)",
      destructive: "oklch(0.61222 0.20817 22.241)",
      "chart-1": "oklch(0.89598 0.17261 95.956)",
      "chart-2": "oklch(0 0 0)",
      "chart-3": "oklch(0.72193 0 0)",
      "chart-4": "oklch(0.91868 0.12095 97.546)",
      "chart-5": "oklch(0.61222 0.20817 22.241)",
    },
  },
  metrics: {
    height: {
      pointer: { sm: 32, md: 36, lg: 40 },
    },
    density: {
      pointer: { pad: 16 },
      touch: { pad: 16 },
    },
    control: {
      pointer: { padding: 16 },
      touch: { padding: 16 },
    },
    stroke: { hairline: 2, control: 2 },
    typography: {
      // The source's display face (Archivo Black) is not distributed; weight carries the emphasis.
      title: { fontWeight: 700 },
      headline: { fontWeight: 700 },
      display: { fontWeight: 700 },
    },
  },
  elevation: {
    light: {
      // Tailwind's --shadow-xs/sm/default/md/lg scale, all in `--border`.
      sm: "2px 2px 0 0 oklch(from {border} l c h)",
      md: "3px 3px 0 0 oklch(from {border} l c h)",
      lg: "4px 4px 0 0 oklch(from {border} l c h)",
      xl: "6px 6px 0 0 oklch(from {border} l c h)",
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
    dark: {
      sm: "2px 2px 0 0 oklch(from {border} l c h)",
      md: "3px 3px 0 0 oklch(from {border} l c h)",
      lg: "4px 4px 0 0 oklch(from {border} l c h)",
      xl: "6px 6px 0 0 oklch(from {border} l c h)",
      inset: null,
      edgeSurface: null,
      edgeAccent: null,
    },
  },
  surfaces: {
    card: { shadow: "lg" },
    chrome: {
      light: { background: "card" },
      dark: { background: "card" },
    },
    inset: {
      light: { background: "muted" },
      dark: { background: "muted" },
      shadow: null,
    },
    modal: { background: "background" },
    hint: { background: "popover" },
    glass: {
      material: null,
      shadow: "lg",
      light: { border: "border" },
      dark: { background: "popover", border: "border" },
    },
  },
  feedback: {
    hover: {
      fill: "accent",
      faceOpacity: 1,
      grow: 1,
      primary: { face: PRIMARY_HOVER },
      surface: {
        foreground: "secondary-foreground",
        shadow: "md",
        light: { background: "secondary" },
        dark: { background: "secondary", border: "border" },
      },
    },
    press: {
      scale: 1,
      compactScale: 1,
      translateX: 4,
      translateY: 4,
      tint: 0,
      surface: {
        foreground: "secondary-foreground",
        shadow: null,
        light: { background: "secondary", border: "border" },
        dark: { background: "secondary", border: "border" },
      },
      primary: { opacity: 1, face: PRIMARY_HOVER, shadow: null },
    },
    focus: { style: "outline", width: 2, offset: 2 },
    // The source fades a disabled button whole; here its label takes the muted ink, which a black
    // secondary face would swallow, so a disabled face turns grey instead and keeps its hard shadow.
    disabled: {
      contentOpacity: 0.6,
      replaceFace: true,
      surface: {
        background: "muted",
        foreground: "muted-foreground",
        border: "border",
        shadow: "lg",
      },
    },
  },
  controls: {
    face: {
      raised: {
        foreground: "secondary-foreground",
        shadow: "lg",
        dark: { border: "border" },
      },
      primary: {
        shadow: "lg",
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
        hover: "none",
        press: "none",
        shade: { face: "raised" },
        pressShade: "none",
      },
      destructive: { edge: "destructive" },
    },
    field: {
      // Light takes the source `--input` white; in dark the same white sits under light ink,
      // so the dark field keeps the page's ground instead.
      face: { light: "card", dark: "background" },
      hover: { edge: "none" },
      shade: { face: "raised" },
      focus: { width: 2, shape: "ring" },
    },
    choice: {
      size: { pointer: 20, touch: 24 },
      box: { pointer: 20, touch: 24 },
      corner: { pointer: 0, touch: 0 },
      cell: 0,
      face: "none",
      shade: "none",
      edge: { width: 2, color: "foreground", disabled: "foreground" },
      checked: { face: "primary" },
      radio: { checked: { face: "primary" } },
    },
    switch: {
      corner: 0,
      size: { pointer: [44, 24], touch: [48, 28] },
      trackOffFace: "transparent",
      trackOffShade: "none",
      edge: { off: 2, on: 2, color: "foreground" },
      thumb: {
        corner: 0,
        press: { pointer: 16, touch: 20 },
        face: "primary",
        gradient: null,
        edge: "foreground",
        shadow: null,
        checked: { face: "background" },
      },
    },
    track: {
      corner: 0,
      face: "background",
      shade: "none",
      edge: { width: 2 },
    },
    fill: { gradient: null, edge: "none", highlight: "none" },
    slider: {
      height: { pointer: 12, touch: 12 },
      thumb: {
        corner: 0,
        size: { pointer: 18 },
        dragging: { pointer: 18, touch: 20 },
        face: "background",
        gradient: null,
        edge: "border",
      },
    },
    progress: { height: 16 },
    list: {
      option: { highlight: "primary", selected: "transparent" },
    },
    tabs: {
      track: { face: "none", corner: 0 },
      selectedWeight: 600,
      // Selected tab labels wear the page foreground; dark gets a grey plate with the yellow
      // edge rather than white text on yellow.
      indicator: {
        shadow: null,
        light: { background: "primary", border: "border" },
        dark: { background: "muted", border: "primary" },
      },
    },
  },
  meta: {
    overview:
      "RetroUI's neo-brutalist light and dark: warm paper and ink black, a yellow `primary` with black ink, square corners, 2-point black borders and offset hard shadows in place of blur.",
    elevationNote:
      "Every shadow is a solid offset in the border colour with no blur: 2 points on small controls and slider thumbs, 3 on the hover step, 4 on cards, buttons and popups, and 6 under dialogs.",
    dos: [
      "Keep the black edge and the hard shadow together; a flat bordered box without its offset shadow loses the look.",
      "Keep pressed controls travelling 4 points right and down while the shadow drops to none.",
    ],
    donts: [
      "Do not soften shadows or round corners; the theme is square and hard-edged by design.",
      "Do not use accent colour for surfaces other than `primary`, `accent` and status tones.",
    ],
    contrastWaivers: [
      {
        fg: "foreground",
        bg: "secondary",
        source:
          "RetroUI light `--secondary` is black and pairs with `--secondary-foreground` white; body ink on it is not a pair the source draws",
      },
      {
        fg: "foreground",
        bg: "accent",
        source:
          "RetroUI dark `--accent` #fae583 pairs with `--accent-foreground` black; body ink on it is not a pair the source draws",
      },
    ],
  },
});

export default retroui;
