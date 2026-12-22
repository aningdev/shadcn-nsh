/**
 * The demos' theme, as the site keeps it: the palette and the accent in the demo app's storage, which is
 * localStorage under `nsh:<the app's id>:` (nsh's `Storage` prefixes an app's keys with its id), and
 * the choices the demos themselves read (`apps/showcase/lib/palettes.ts`, `accents.ts`).
 *
 * The site writes the demos' keys and, at the moment of a choice, the showcase app's keys too.
 * A page load does not copy one into the other.
 *
 * A choice is written before the panels load again: a running app reads its storage once, when it
 * starts, and cannot see a later write. Each panel subscribes to `onDemoThemeChange` and loads its
 * frame again (`src/components/fd/player-panel.tsx`).
 */
import { ACCENT_KEY, accentColorOf, type AccentColorId } from "../../../showcase/lib/accents";
import { PALETTES, PALETTE_KEY, type PaletteId } from "../../../showcase/lib/palettes";
import showcase from "../../../showcase/nsh.json";
import demos from "../../demos/nsh.json";

/** Where the demo app's `Storage` keeps the palette: `nsh:<its id>:palette`. */
export const PALETTE_STORAGE_KEY = `nsh:${demos.id}:${PALETTE_KEY}`;

/** The showcase app's palette key. Written only when a visitor picks a palette here. */
const SHOWCASE_PALETTE_KEY = `nsh:${showcase.id}:${PALETTE_KEY}`;

/** The palette the next page load draws in: the one stored, `nsh-gallery` when there is none or the
 * value is no palette this site offers. */
export function storedPalette(): PaletteId {
  try {
    const value = localStorage.getItem(PALETTE_STORAGE_KEY);
    return PALETTES.find((palette) => palette.id === value)?.id ?? "nsh-gallery";
  } catch {
    return "nsh-gallery";
  }
}

/** Keeps `id` for the demos, `nsh-gallery` taking the key out: an app with no palette draws the
 * build-time theme without loading a theme file. */
export function storePalette(id: PaletteId) {
  try {
    if (id === "nsh-gallery") {
      localStorage.removeItem(PALETTE_STORAGE_KEY);
      localStorage.removeItem(SHOWCASE_PALETTE_KEY);
    } else {
      localStorage.setItem(PALETTE_STORAGE_KEY, id);
      localStorage.setItem(SHOWCASE_PALETTE_KEY, id);
    }
  } catch {}
}

/** Where the demo app's `Storage` keeps the accent: `nsh:<its id>:accent`. */
export const ACCENT_STORAGE_KEY = `nsh:${demos.id}:${ACCENT_KEY}`;

/** The showcase app's accent key. Written only when a visitor picks an accent here. */
const SHOWCASE_ACCENT_KEY = `nsh:${showcase.id}:${ACCENT_KEY}`;

/** The accent color the next page load draws in; `null` keeps each palette's own primary. */
export function storedAccent(): AccentColorId | null {
  try {
    return accentColorOf(localStorage.getItem(ACCENT_STORAGE_KEY))?.id ?? null;
  } catch {
    return null;
  }
}

/** A palette or an accent was chosen: every switch on the page shows the same one. */
const THEME_EVENT = "demo-theme-change";

/**
 * Chooses a palette for the demos: stored for the next load, and every demo panel loads again in
 * it. The site itself stays in the shadcn theme (`sitePaletteCss`). A running app reads its storage once (nsh's `Storage` has no change event), so the panels
 * load again rather than switch in place.
 */
export function choosePalette(id: PaletteId) {
  storePalette(id);
  document.dispatchEvent(new CustomEvent(THEME_EVENT));
}

/** Chooses the demos' accent color in every palette, `null` for each palette's own; the panels
 * load again, as for a palette. */
export function chooseAccent(id: AccentColorId | null) {
  try {
    if (id === null) {
      localStorage.removeItem(ACCENT_STORAGE_KEY);
      localStorage.removeItem(SHOWCASE_ACCENT_KEY);
    } else {
      localStorage.setItem(ACCENT_STORAGE_KEY, id);
      localStorage.setItem(SHOWCASE_ACCENT_KEY, id);
    }
  } catch {}
  document.dispatchEvent(new CustomEvent(THEME_EVENT));
}

/**
 * Calls `change` whenever a switch on the page chose another palette or accent; returns the unsubscribe, for
 * callers that mount and unmount (the React panel).
 */
export function onDemoThemeChange(change: () => void) {
  document.addEventListener(THEME_EVENT, change);
  return () => document.removeEventListener(THEME_EVENT, change);
}
