// A theme under another accent: the app's startup theme and its live menu share this.
import { defineTheme, withSystemAccent, type AccentSource, type AppTheme } from "@/lib/ui/theme";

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
