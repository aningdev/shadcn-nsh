// The palettes an app can draw in, and the key a choice is kept under. One list, shared with the
// docs site: nothing here imports a module, so either side can read it.
//
// A palette's `label` is what a switch shows. The theme itself names itself too, longer
// (`AppTheme.label`).

/** The key an app's `Storage` keeps its choices under, as one JSON object (`theme`, `accent`,
 * `appearance`). In a browser it is prefixed with the app's id: `nsh:<nsh.json's id>:preferences`. */
export const PREFERENCES_KEY = "preferences";

/** The palettes, in the switch's order. `nsh-gallery` is the theme the app is built with, so that choice loads no theme file. */
export const PALETTES = [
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
    id: "heroui",
    label: "HeroUI",
    description:
      "HeroUI v3's default look: neutral grounds, one blue accent, capsule buttons, borderless 12-point fields and 24-point cards.",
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

export type Palette = (typeof PALETTES)[number];
export type PaletteId = Palette["id"];
