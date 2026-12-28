/**
 * Editorial labels for the built-in themes and the style presets. Colors, radii, and surface roles come from
 * `themePages()`; this file only names the design system, the platforms `nativeTheme()` selects,
 * and the public reference. A palette missing here fails the type check.
 */
import type { PaletteId } from "../../../showcase/lib/palettes";

export type ThemeMeta = {
  id: PaletteId;
  /** Card title: the system and the style this theme distills. */
  title: string;
  /** Short name of the material or surface character. */
  material: string;
  /** Platforms `nativeTheme()` returns this theme for. Empty when it never does. */
  platforms: readonly string[];
  reference: { name: string; href: string };
};

export const THEME_META: Record<PaletteId, ThemeMeta> = {
  "nsh-gallery": {
    id: "nsh-gallery",
    title: "NSH Gallery",
    material: "Graphite",
    platforms: ["other platforms"],
    reference: { name: "NSH Gallery", href: "https://github.com/longbridge/nsh" },
  },
  shadcn: {
    id: "shadcn",
    title: "shadcn/ui",
    material: "Flat",
    platforms: [],
    reference: { name: "shadcn/ui", href: "https://ui.shadcn.com/" },
  },
  apple: {
    id: "apple",
    title: "Apple · Liquid Glass",
    material: "Liquid Glass",
    platforms: ["iOS", "macOS"],
    reference: {
      name: "Apple Human Interface Guidelines",
      href: "https://developer.apple.com/design/human-interface-guidelines/",
    },
  },
  material: {
    id: "material",
    title: "Material · Material 3 Expressive",
    material: "Material 3 Expressive",
    platforms: ["Android"],
    reference: { name: "Material Design 3", href: "https://m3.material.io/" },
  },
  winui: {
    id: "winui",
    title: "WinUI 3 · Fluent 2 Acrylic",
    material: "Fluent 2 Acrylic",
    platforms: ["Windows"],
    reference: {
      name: "Windows App Design",
      href: "https://learn.microsoft.com/windows/apps/design/",
    },
  },
  heroui: {
    id: "heroui",
    title: "HeroUI",
    material: "Flat",
    platforms: [],
    reference: { name: "HeroUI", href: "https://github.com/heroui-inc/heroui" },
  },
  coss: {
    id: "coss",
    title: "coss ui",
    material: "Flat",
    platforms: [],
    reference: { name: "coss ui", href: "https://github.com/cosscom/ui" },
  },
  "solid-glass": {
    id: "solid-glass",
    title: "Solid Glass",
    material: "Lit panes",
    platforms: [],
    reference: { name: "Solid Glass", href: "https://github.com/deeplethe/solid-glass" },
  },
  bisel: {
    id: "bisel",
    title: "Bisel",
    material: "Bevel",
    platforms: [],
    reference: { name: "Bisel", href: "https://github.com/InfinityZ25/bisel" },
  },
  win98: {
    id: "win98",
    title: "98.css",
    material: "Classic bevel",
    platforms: [],
    reference: { name: "98.css", href: "https://github.com/jdan/98.css" },
  },
  winxp: {
    id: "winxp",
    title: "XP.css",
    material: "Luna",
    platforms: [],
    reference: { name: "XP.css", href: "https://github.com/botoxparty/XP.css" },
  },
  arwes: {
    id: "arwes",
    title: "Arwes",
    material: "Glow",
    platforms: [],
    reference: { name: "Arwes", href: "https://github.com/arwes/arwes" },
  },
  "system-css": {
    id: "system-css",
    title: "system.css",
    material: "1-bit",
    platforms: [],
    reference: { name: "system.css", href: "https://github.com/sakofchit/system.css" },
  },
  retroui: {
    id: "retroui",
    title: "RetroUI",
    material: "Hard shadow",
    platforms: [],
    reference: { name: "RetroUI", href: "https://github.com/neobrutalism/neobrutalism" },
  },
  webtui: {
    id: "webtui",
    title: "WebTUI",
    material: "Terminal",
    platforms: [],
    reference: { name: "WebTUI", href: "https://github.com/webtui/webtui" },
  },
  omarchy: {
    id: "omarchy",
    title: "Omarchy",
    material: "Terminal",
    platforms: [],
    reference: { name: "nsh-omarchy", href: "https://github.com/native-shell/nsh-omarchy" },
  },
  glisse: {
    id: "glisse",
    title: "Glisse",
    material: "Liquid Glass",
    platforms: [],
    reference: { name: "Glisse", href: "https://github.com/0kzh/glisse" },
  },
  aqua: {
    id: "aqua",
    title: "Aqua",
    material: "Gel",
    platforms: [],
    reference: { name: "aqua", href: "https://github.com/igorfelipeduca/aqua" },
  },
  nes: {
    id: "nes",
    title: "NES.css",
    material: "8-bit",
    platforms: [],
    reference: { name: "NES.css", href: "https://github.com/nostalgic-css/NES.css" },
  },
};

/** Binding for a default theme import: `nsh-gallery` → `nshGallery`. */
export function themeBinding(id: string): string {
  const [first, ...rest] = id.split("-");
  return (first ?? id) + rest.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
}
