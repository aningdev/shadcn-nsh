// The theme of each palette, for the docs demos' startup palette (`apply-palette.ts`).
//
// Nothing is imported at the top level: the theme files are loaded on demand,
// so a page switched to no palette carries neither its tokens nor its finishes.
import type { AppTheme } from "@shadcn-nsh/theme";

import type { PaletteId } from "../../showcase/lib/palettes";

/** A palette's theme module: each theme exports its `AppTheme` as `default`. */
type ThemeModule = { default: AppTheme };

/** The theme of each palette, fetched only when that palette is the one chosen. */
const themes: Record<PaletteId, () => Promise<ThemeModule>> = {
  "nsh-gallery": () => import("../../../packages/theme/themes/nsh-gallery"),
  shadcn: () => import("../../../packages/theme/themes/shadcn"),
  apple: () => import("../../../packages/theme/themes/apple"),
  material: () => import("../../../packages/theme/themes/material"),
  winui: () => import("../../../packages/theme/themes/winui"),
  heroui: () => import("../../../packages/theme/themes/heroui"),
  coss: () => import("../../../packages/theme/themes/coss"),
  "solid-glass": () => import("../../../packages/theme/themes/solid-glass"),
  bisel: () => import("../../../packages/theme/themes/bisel"),
  win98: () => import("../../../packages/theme/themes/win98"),
  winxp: () => import("../../../packages/theme/themes/winxp"),
  arwes: () => import("../../../packages/theme/themes/arwes"),
  "system-css": () => import("../../../packages/theme/themes/system-css"),
  retroui: () => import("../../../packages/theme/themes/retroui"),
  webtui: () => import("../../../packages/theme/themes/webtui"),
  omarchy: () => import("../../../packages/theme/themes/omarchy"),
  glisse: () => import("../../../packages/theme/themes/glisse"),
  aqua: () => import("../../../packages/theme/themes/aqua"),
  nes: () => import("../../../packages/theme/themes/nes"),
};

/**
 * The theme a palette is, fetched on demand: a page that is not switched to it loads no theme
 * file. `nsh-gallery` is the theme the app is built with, so its module is read the same way and the
 * caller passes the result to `selectTheme` (which takes `null` for the build-time theme).
 */
export function paletteTheme(id: PaletteId): Promise<AppTheme> {
  return themes[id]().then((module) => module.default);
}
