/**
 * Synthetic surface sets for `surface-snapshot.ts`: system materials the built-in themes do not
 * reach (native on and off, spec overrides, a fill with its own alpha, a gradient under a material),
 * laid on the 9 roles.
 */
import type { SurfaceRole, SurfaceSpec } from "../../packages/theme/schema";

type Set = Partial<Record<SurfaceRole, SurfaceSpec>>;

export const SYNTHETIC_SETS: readonly Set[] = [
  {
    card: { material: "system/sidebar" },
    chrome: { material: { preset: "system/header", native: true } },
    raised: { material: { preset: "system/menu", native: { macos: "sidebar" } } },
    inset: { material: { preset: "system/sheet", sheen: [{ y: 1, blur: 0, color: "border" }] } },
    overlay: { material: "system/menu", backdropFilter: "blur(3px)" },
    modal: {
      material: {
        preset: "system/menu",
        backdrop: { blur: 20, saturate: 1.2 },
        tintAlpha: { light: 0.3, dark: 0.5 },
      },
    },
    hint: {
      material: {
        preset: "system/tooltip",
        fallbackOpacity: { light: 0.8, dark: 0.9 },
        sheen: [{ y: 1, blur: 0, color: "oklch(1 0 0 / 0.5)" }],
      },
      shadow: "md",
    },
    glass: { material: "system/glass", light: { shadow: ["sm", "md"] } },
    primary: {
      material: {
        preset: "system/glass",
        sheen: [{ y: 1, blur: 0, color: "oklch(1 0 0 / 0.4)" }],
      },
      background: { color: "primary", alpha: 0.5 },
    },
  },
  {
    card: { material: "system/glass" },
    chrome: { material: { preset: "system/glass", native: true } },
    raised: { material: { preset: "system/glass", native: true } },
    inset: { material: "system/sheet" },
    overlay: {
      material: {
        preset: "system/menu",
        backdrop: { blur: 9, saturate: 2 },
        tintAlpha: 0.1,
        fallbackOpacity: 0.9,
      },
    },
    modal: { material: "system/glass", backdropFilter: "blur(6px)" },
    hint: { material: "system/tooltip", background: { color: "primary", alpha: 0.2 } },
    glass: { material: { preset: "system/glass", native: true } },
    primary: {
      material: "system/sheet",
      background: null,
      gradient: "linear-gradient(180deg, red, blue)",
    },
  },
  {
    card: { material: "system/sidebar" },
    chrome: { material: { preset: "system/sidebar", native: true } },
    raised: {
      material: {
        preset: "system/header",
        fallbackOpacity: { light: 0.7, dark: 0.8 },
      },
    },
    inset: { material: "system/header" },
    overlay: { material: "system/menu" },
    modal: { material: "system/sheet" },
    hint: { material: "system/tooltip" },
    glass: { material: "system/glass" },
    primary: { material: "system/sidebar" },
  },
];
