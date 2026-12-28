import apple from "./apple";
import aqua from "./aqua";
import arwes from "./arwes";
import bisel from "./bisel";
import coss from "./coss";
import glisse from "./glisse";
import heroui from "./heroui";
import material from "./material";
import nes from "./nes";
import nshGallery from "./nsh-gallery";
import omarchy from "./omarchy";
import retroui from "./retroui";
import shadcn from "./shadcn";
import solidGlass from "./solid-glass";
import systemCss from "./system-css";
import webtui from "./webtui";
import win98 from "./win98";
import winui from "./winui";
import winxp from "./winxp";

export {
  apple,
  aqua,
  arwes,
  bisel,
  coss,
  glisse,
  heroui,
  material,
  nes,
  nshGallery,
  omarchy,
  retroui,
  shadcn,
  solidGlass,
  systemCss,
  webtui,
  win98,
  winui,
  winxp,
};

/**
 * The themes this library restores and guarantees (`docs/theme.md`, 核心主题与风格预设): the
 * contract, the components and the generated tables are held to them. The build-time root is first.
 */
export const CORE_THEMES = [nshGallery, shadcn, apple, material, winui] as const;

/**
 * Looks taken from other component libraries: configuration only. A preset states what the
 * contract can already say; what it cannot say is a trade-off in the preset's README.
 */
export const STYLE_PRESETS = [
  heroui,
  coss,
  solidGlass,
  bisel,
  win98,
  winxp,
  arwes,
  systemCss,
  retroui,
  webtui,
  omarchy,
  glisse,
  aqua,
  nes,
] as const;

/** Every authored theme in display order. */
export const ALL_THEMES = [...CORE_THEMES, ...STYLE_PRESETS] as const;

export const BUILD_ROOT_THEME = "nsh-gallery";
