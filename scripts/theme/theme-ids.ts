/**
 * Every theme's id, read from `packages/theme/themes` so a seventh theme is covered without
 * editing a list. Both rules that forbid branching on a theme's id read it here: the theme
 * scripts' `no-theme-ids.test.ts` and `scripts/lint/ui-rules.ts` (through `check:ui`).
 *
 * `native` is not a theme: it picks one of the others by platform.
 */
import { readdirSync } from "node:fs";

/** The theme ids beside `themesDir`, in directory order; `native` is left out. */
export function themeIds(themesDir: string): string[] {
  return readdirSync(themesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => name !== "native");
}
