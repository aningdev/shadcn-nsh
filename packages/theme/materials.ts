/**
 * Shared glass hairline and blur material table used by themes that draw glass.
 *
 * Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
 */

import type { BlurMaterial } from "./schema";

/** The hairline glass edge, per appearance: light hairline on light, faint white on dark. */
export const GLASS_EDGE = {
  light: "#FFFFFF99",
  dark: "#FFFFFF2E",
} as const;

/** CSS blur radius (points) and fill alpha per NSH blur material, from the thinnest to the most solid. */
export const MATERIAL_BLUR: Readonly<
  Record<BlurMaterial, { readonly blur: number; readonly alpha: number }>
> = {
  ultraThin: { blur: 8, alpha: 0.976 },
  thin: { blur: 12, alpha: 0.981 },
  regular: { blur: 20, alpha: 0.986 },
  thick: { blur: 30, alpha: 0.991 },
  chrome: { blur: 36, alpha: 0.996 },
};
