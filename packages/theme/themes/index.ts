import apple from "./apple";
import heroui from "./heroui";
import material from "./material";
import nshGallery from "./nsh-gallery";
import shadcn from "./shadcn";
import winui from "./winui";

export { apple, heroui, material, nshGallery, shadcn, winui };

/** Every authored theme in canonical display order (built-time root first). */
export const ALL_THEMES = [nshGallery, shadcn, heroui, apple, material, winui] as const;

export const BUILD_ROOT_THEME = "nsh-gallery";
