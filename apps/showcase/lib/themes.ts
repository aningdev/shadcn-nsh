// The theme each palette of `palettes.ts` draws in.
import type { AppTheme } from "@/lib/ui/theme";
import apple from "@/themes/apple";
import heroui from "@/themes/heroui";
import material from "@/themes/material";
import nshGallery from "@/themes/nsh-gallery";
import shadcn from "@/themes/shadcn";
import winui from "@/themes/winui";

import type { PaletteId } from "./palettes";

export const THEMES: Record<PaletteId, AppTheme> = {
  "nsh-gallery": nshGallery,
  shadcn,
  heroui,
  apple,
  material,
  winui,
};
