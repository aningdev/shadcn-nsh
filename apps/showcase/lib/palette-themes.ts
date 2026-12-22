// The theme of each palette, fetched only when that palette is the one chosen.
//
// Nothing is imported at the top level: the theme files load on demand, so a run that stays on
// the build-time palette carries neither another theme's tokens nor its finishes. The docs demos
// name these same palette ids from their own copy.
import type { AppTheme } from "@/lib/ui/theme";

import type { PaletteId } from "./palettes";

/** A palette's theme module: each theme exports its `AppTheme` as `default`. */
type ThemeModule = { default: AppTheme };

/** The theme of each palette, fetched only when that palette is the one chosen. */
const themes: Record<PaletteId, () => Promise<ThemeModule>> = {
  "nsh-gallery": () => import("@/themes/nsh-gallery"),
  shadcn: () => import("@/themes/shadcn"),
  apple: () => import("@/themes/apple"),
  material: () => import("@/themes/material"),
  winui: () => import("@/themes/winui"),
};

/**
 * The theme a palette is, fetched on demand: a run that is not switched to it loads no theme
 * file. `nsh-gallery` is the theme the app is built with, so its module is read the same way and the
 * caller passes the result to `selectTheme` (which takes `null` for the build-time theme).
 */
export function paletteTheme(id: PaletteId): Promise<AppTheme> {
  return themes[id]().then((module) => module.default);
}
