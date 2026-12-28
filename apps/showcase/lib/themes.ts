// The theme each palette of `palettes.ts` draws in.
import type { AppTheme } from "@/lib/ui/theme";
import apple from "@/themes/apple";
import aqua from "@/themes/aqua";
import arwes from "@/themes/arwes";
import bisel from "@/themes/bisel";
import coss from "@/themes/coss";
import glisse from "@/themes/glisse";
import heroui from "@/themes/heroui";
import material from "@/themes/material";
import nes from "@/themes/nes";
import nshGallery from "@/themes/nsh-gallery";
import omarchy from "@/themes/omarchy";
import retroui from "@/themes/retroui";
import shadcn from "@/themes/shadcn";
import solidGlass from "@/themes/solid-glass";
import systemCss from "@/themes/system-css";
import webtui from "@/themes/webtui";
import win98 from "@/themes/win98";
import winui from "@/themes/winui";
import winxp from "@/themes/winxp";

import type { PaletteId } from "./palettes";

export const THEMES: Record<PaletteId, AppTheme> = {
  "nsh-gallery": nshGallery,
  shadcn,
  apple,
  material,
  winui,
  heroui,
  coss,
  "solid-glass": solidGlass,
  bisel,
  win98,
  winxp,
  arwes,
  "system-css": systemCss,
  retroui,
  webtui,
  omarchy,
  glisse,
  aqua,
  nes,
};
