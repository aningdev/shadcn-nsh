// The accent colors a demo's theme can be tried under, and the key the choice is kept under: one
// list for the docs site's switch, the demos (`apply-palette.ts`) and the showcase's menu. With no
// choice a theme keeps its own primary.
//
// Like `palettes.ts` this module imports nothing, so the site can read it as well as the demos.
/** The key an app's `Storage` keeps the accent under (the site prefixes it with the app's id:
 * `nsh:<nsh.json's id>:accent`). */
export const ACCENT_KEY = "accent";

/** The colors offered as the primary, in the switch's order. */
export const ACCENT_COLORS = [
  { id: "blue", label: "Blue", color: "#007aff" }, // color: an accent the user picks
  { id: "purple", label: "Purple", color: "#af52de" }, // color: an accent the user picks
  { id: "pink", label: "Pink", color: "#ff2d55" }, // color: an accent the user picks
  { id: "red", label: "Red", color: "#e5342b" }, // color: an accent the user picks
  { id: "orange", label: "Orange", color: "#ff9500" }, // color: an accent the user picks
  { id: "yellow", label: "Yellow", color: "#ffcc00" }, // color: an accent the user picks
  { id: "green", label: "Green", color: "#28a745" }, // color: an accent the user picks
  { id: "graphite", label: "Graphite", color: "#6e6e73" }, // color: an accent the user picks
] as const;

export type AccentColor = (typeof ACCENT_COLORS)[number];
export type AccentColorId = AccentColor["id"];

/** The accent color `id` names; none for an id nothing offers. */
export const accentColorOf = (id: string | null): AccentColor | undefined =>
  ACCENT_COLORS.find((entry) => entry.id === id);
