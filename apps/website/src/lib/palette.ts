/**
 * The demos' theme, as the site keeps it: the palette and the accent, in the preferences of the demo
 * app and of the showcase app alike. An app's `Storage` is localStorage under `nsh:<the app's id>:`,
 * and both keep one JSON object under `PREFERENCES_KEY` (`apps/showcase/lib/palettes.ts`). A choice
 * is written to both; the showcase's appearance, which only its own menu sets, is left as it is.
 *
 * A choice is written before the panels load again: a demo reads its storage once, when it starts.
 * Each panel subscribes to `onDemoThemeChange` and loads its frame again
 * (`src/components/fd/player-panel.tsx`).
 */
import { accentColorOf, type AccentColor } from "../../../showcase/lib/accents";
import { PALETTES, PREFERENCES_KEY, type PaletteId } from "../../../showcase/lib/palettes";
import showcase from "../../../showcase/nsh.json";
import demos from "../../demos/nsh.json";

/** Where the demo app's `Storage` keeps its preferences, the ones the site's switches show. */
const DEMOS_KEY = `nsh:${demos.id}:${PREFERENCES_KEY}`;

/** Where the showcase app keeps its own. */
const SHOWCASE_KEY = `nsh:${showcase.id}:${PREFERENCES_KEY}`;

type Stored = { theme?: unknown; accent?: unknown };

/** The preferences stored under `key`; none when there are none or the entry is not an object. */
function read(key: string): Stored {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

/** Keeps `next` for the demos and the showcase, and tells every switch and panel on the page. */
function choose(next: { theme: PaletteId } | { accent: AccentColor | null }) {
  for (const key of [DEMOS_KEY, SHOWCASE_KEY]) {
    try {
      localStorage.setItem(key, JSON.stringify({ ...read(key), ...next }));
    } catch {}
  }
  document.dispatchEvent(new CustomEvent(THEME_EVENT));
}

/** The palette the demos draw in: the one stored, `nsh-gallery` when there is none or the value is
 * no palette this site offers. */
export function storedPalette(): PaletteId {
  const { theme } = read(DEMOS_KEY);
  return PALETTES.find((palette) => palette.id === theme)?.id ?? "nsh-gallery";
}

/** The accent color the demos draw in; `null` keeps each palette's own primary. */
export function storedAccent(): AccentColor | null {
  return accentColorOf(read(DEMOS_KEY).accent);
}

/** A palette or an accent was chosen: every switch on the page shows the same one. */
const THEME_EVENT = "demo-theme-change";

/** Chooses a palette for the demos, and every demo panel loads again in it. The site itself stays in
 * the shadcn theme (`sitePaletteCss`). */
export function choosePalette(id: PaletteId) {
  choose({ theme: id });
}

/** Chooses the demos' accent color in every palette, `null` for each palette's own; the panels
 * load again, as for a palette. */
export function chooseAccent(color: AccentColor | null) {
  choose({ accent: color });
}

/**
 * Calls `change` whenever a switch on the page chose another palette or accent; returns the unsubscribe, for
 * callers that mount and unmount (the React panel).
 */
export function onDemoThemeChange(change: () => void) {
  document.addEventListener(THEME_EVENT, change);
  return () => document.removeEventListener(THEME_EVENT, change);
}
