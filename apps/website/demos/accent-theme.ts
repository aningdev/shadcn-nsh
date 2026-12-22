// A theme under another accent: the docs demos' startup theme (`apply-palette.ts`) uses this copy.
// The showcase names the same helpers from its own copy (`lib/accent-theme.ts`).
import { defineTheme, withSystemAccent, type AccentSource, type AppTheme } from "@shadcn-nsh/theme";

/** `theme` with its primary taken from `source`. */
export const themeFromSource = (theme: AppTheme, source: AccentSource): AppTheme =>
  defineTheme({ id: theme.id, label: theme.label, extends: theme.spec, accent: source });

/**
 * `theme` with `color` as its primary. The color goes through the system accent's own derivation
 * (label, readable ink, ring, tint), then stands as the theme's own primary, so the platform's
 * accent does not replace it.
 */
export const themeInColor = (theme: AppTheme, color: string): AppTheme =>
  themeFromSource(withSystemAccent(themeFromSource(theme, "system"), color), "theme");
