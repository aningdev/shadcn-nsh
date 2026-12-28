// The palettes an app can draw in, and the key a choice is kept under. One list, shared with the
// docs site: nothing here imports a module, so either side can read it.
//
// A palette's `label` is what a switch shows. The theme itself names itself too, longer
// (`AppTheme.label`).

/** The key an app's `Storage` keeps its choices under, as one JSON object (`theme`, `accent`,
 * `appearance`). In a browser it is prefixed with the app's id: `nsh:<nsh.json's id>:preferences`. */
export const PREFERENCES_KEY = "preferences";

/** The core themes, in the switch's order. `nsh-gallery` is the theme the app is built with, so that choice loads no theme file. */
export const CORE_PALETTES = [
  {
    id: "nsh-gallery",
    label: "NSH Gallery",
    description:
      "The library's own: graphite surfaces, one citrus accent, 8-point controls and 14-point cards.",
  },
  {
    id: "shadcn",
    label: "shadcn/ui",
    description:
      "shadcn/ui's neutral palette: near-black and near-white fills, flat surfaces, 8-point controls and 14-point cards.",
  },
  {
    id: "apple",
    label: "Apple",
    description:
      "Apple's system colors and system surface materials: capsule controls, 20-point cards, hairline edges, and native platform materials on the overlays that float.",
  },
  {
    id: "material",
    label: "Material",
    description:
      "Material 3 Expressive: tonal surfaces, capsule controls, circular corners, 8/10/10% state layers, and expressive shapes.",
  },
  {
    id: "winui",
    label: "WinUI 3",
    description:
      "WinUI 3 (Windows 11): WinUI fill and stroke tokens, 4/8-point circular corners, Segoe UI Variable, Consolas, double focus rings, and timing motion.",
  },
] as const;

/** The style presets: looks taken from other component libraries. */
export const PRESET_PALETTES = [
  {
    id: "heroui",
    label: "HeroUI",
    description:
      "HeroUI v3's default look: neutral grounds, one blue accent, capsule buttons, borderless 12-point fields and 24-point cards.",
  },
  {
    id: "coss",
    label: "coss ui",
    description:
      "coss ui's default look: white and near-black neutrals, 10-point controls, 16-point cards and a one-line bevel inside every panel and field.",
  },
  {
    id: "solid-glass",
    label: "Solid Glass",
    description:
      "Solid Glass's look: near-solid panes told apart by a lit top rim, a thin edge and their thickness, over a cool grey page with monochrome controls.",
  },
  {
    id: "bisel",
    label: "Bisel",
    description:
      "Bisel's look: capsule buttons with a machined edge that catches the light, flat outlined fields, and cards that lie on the page.",
  },
  {
    id: "win98",
    label: "98.css",
    description:
      "98.css's Windows 98 look: grey faces with raised and sunken bevels, square corners, navy selection and no transitions.",
  },
  {
    id: "winxp",
    label: "XP.css",
    description:
      "XP.css's Windows XP look: warm grey faces, 3-point corners, soft white-to-grey buttons, an orange hover glow and Luna blue.",
  },
  {
    id: "arwes",
    label: "Arwes",
    description:
      "Arwes's science-fiction look: cyan light on a near-black page, square corners, thin luminous edges and a soft glow.",
  },
  {
    id: "system-css",
    label: "system.css",
    description:
      "system.css's System 6 look: black on white, one solid line around everything, hard two-point shadows, and a press that inverts.",
  },
  {
    id: "retroui",
    label: "RetroUI",
    description:
      "RetroUI's neobrutalist look: a loud yellow primary, thick black edges, square corners and hard shadows that a press pushes flat.",
  },
  {
    id: "webtui",
    label: "WebTUI",
    description:
      "WebTUI's terminal look: one monospaced face, square corners, plain lines, no shadows, and a press that swaps ink and ground.",
  },
  {
    id: "omarchy",
    label: "Omarchy",
    description:
      "Omarchy's desktop look: Tokyo Night in dark, Flexoki in light, square corners, one accent, and foreground-tinted states.",
  },
  {
    id: "glisse",
    label: "Glisse",
    description:
      "Glisse's web Liquid Glass: capsule controls, a lit rim, a faint colour split at the edges, and system blue.",
  },
  {
    id: "aqua",
    label: "Aqua",
    description:
      "Mac OS X Aqua: gel buttons, a pinstriped sidebar, white beads on sunken grooves, a barber-pole progress bar.",
  },
  {
    id: "nes",
    label: "NES.css",
    description:
      "NES.css's 8-bit console look: thick borders with the corner pixel left out, flat bright fills, and a hard inner shade that a press turns over.",
  },
] as const;

export const PALETTES = [...CORE_PALETTES, ...PRESET_PALETTES] as const;

export type Palette = (typeof PALETTES)[number];
export type PaletteId = Palette["id"];
