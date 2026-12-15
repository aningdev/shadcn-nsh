/**
 * Synthetic surface sets for `surface-snapshot.ts`: glass the built-in themes do not reach (every
 * level, tint overrides, sheen, elevation, gradients and per-mode overrides), laid on the 9 roles.
 */
import type { RoleSurfaceSpec, SurfaceRole } from "../../packages/theme/schema";

type Set = { [R in SurfaceRole]?: RoleSurfaceSpec<R> };

export const SYNTHETIC_SETS: readonly Set[] = [
  {
    card: {},
    chrome: { glass: { level: "thin" } },
    inset: {},
    raised: { elevation: 2, sheen: [{ y: 1, blur: 0, color: "border" }] },
    overlay: { glass: { level: "regular" }, shadow: "md" },
    modal: { glass: { level: "thick", tint: "card" } },
    hint: { glass: { level: "thin" }, light: { shadow: ["sm", "md"] }, dark: { elevation: 6 } },
    glass: { glass: { level: "clear" } },
    primary: {
      background: "primary",
      gradient: "linear-gradient(180deg, red, blue)",
    },
  },
  {
    card: {},
    chrome: { glass: { level: "regular", tint: "card" } },
    inset: {},
    raised: { elevation: 3, sheen: [{ y: 1, blur: 0, color: "oklch(1 0 0 / 0.5)" }] },
    overlay: { glass: { level: "thin" }, elevation: 4 },
    modal: { glass: { level: "regular" } },
    hint: { glass: { level: "thick" } },
    glass: { glass: { level: "clear", tint: "popover" } },
    primary: { background: "primary" },
  },
  {
    card: {},
    chrome: { glass: { level: "thick", tint: "secondary" } },
    inset: {},
    raised: {},
    overlay: { glass: { level: "regular", tint: "popover" } },
    modal: { glass: { level: "thick" }, dark: { elevation: 8 } },
    hint: { glass: { level: "regular" }, shadow: "lg" },
    glass: {
      glass: { level: "regular" },
      dark: { gradient: "linear-gradient(180deg, red, blue)" },
    },
    primary: { background: "primary", light: { border: "transparent" } },
  },
];
