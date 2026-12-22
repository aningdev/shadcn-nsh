// The accent colors a theme can be tried under: one list for the docs site's switch, the demos
// (`apply-palette.ts`) and the showcase's menu. With no choice a theme keeps its own primary.
//
// Like `palettes.ts` this module imports nothing, so the site can read it as well as the demos.

/** The colors offered as the primary, in the switch's order. */
export const ACCENT_COLORS = [
  { label: "Blue", color: "#007aff" }, // color: an accent the user picks
  { label: "Purple", color: "#af52de" }, // color: an accent the user picks
  { label: "Pink", color: "#ff2d55" }, // color: an accent the user picks
  { label: "Red", color: "#e5342b" }, // color: an accent the user picks
  { label: "Orange", color: "#ff9500" }, // color: an accent the user picks
  { label: "Yellow", color: "#ffcc00" }, // color: an accent the user picks
  { label: "Green", color: "#28a745" }, // color: an accent the user picks
  { label: "Graphite", color: "#6e6e73" }, // color: an accent the user picks
] as const;

export type AccentColor = (typeof ACCENT_COLORS)[number]["color"];

/** `value` when it is a color offered here, else null. */
export const accentColorOf = (value: unknown): AccentColor | null =>
  ACCENT_COLORS.find((entry) => entry.color === value)?.color ?? null;
