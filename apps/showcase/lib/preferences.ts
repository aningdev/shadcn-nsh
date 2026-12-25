// What the theme switches offer, as the library's preferences store: the palette, where its primary
// comes from, and the appearance. Each choice switches live and is kept for the next start.
import { createPreferences } from "@/lib/ui/preferences";

import { ACCENT_COLORS } from "./accents";
import { type PaletteId, PALETTES, PREFERENCES_KEY } from "./palettes";
import { THEMES } from "./themes";

export const preferences = createPreferences(
  {
    key: PREFERENCES_KEY,
    theme: { options: PALETTES.map((palette) => palette.id), default: "nsh-gallery" },
    // `null` is what each palette states itself.
    accent: {
      options: ["theme", "system", ...ACCENT_COLORS.map((accent) => accent.color)],
      default: null,
    },
    appearance: { default: "system" },
  },
  { theme: (id) => THEMES[id as PaletteId] },
);
