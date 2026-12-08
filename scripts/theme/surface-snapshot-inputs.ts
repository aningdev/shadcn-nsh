/**
 * Synthetic surface sets for `surface-snapshot.ts`: materials the built-in themes do not reach
 * (every tier, native on and off, spec overrides, a texture beside a material, a fill with its own
 * alpha, a gradient under a material), laid on the 11 roles.
 */
import type { SurfaceRole, SurfaceSpec } from "../../packages/theme/schema";

type Set = Partial<Record<SurfaceRole, SurfaceSpec>>;

export const SYNTHETIC_SETS: readonly Set[] = [
  {
    card: { material: "vibrancy/ultraThin" },
    chrome: { material: { preset: "vibrancy/thin", native: true } },
    raised: { material: { preset: "vibrancy/regular", native: { macos: "sidebar" } } },
    inset: { material: { preset: "vibrancy/thick", sheen: [{ y: 1, blur: 0, color: "border" }] } },
    plate: { material: { preset: "vibrancy/chrome", grain: { amount: 0.2 }, sheen: [] } },
    overlay: { material: "vibrancy/regular", backdropFilter: "blur(3px)" },
    modal: {
      material: {
        preset: "vibrancy/regular",
        backdrop: { blur: 20, saturate: 1.2 },
        tintAlpha: { light: 0.3, dark: 0.5 },
      },
    },
    inverse: {
      material: {
        preset: "vibrancy/regular",
        fallbackOpacity: { light: 0.8, dark: 0.9 },
        sheen: [{ y: 1, blur: 0, color: "oklch(1 0 0 / 0.5)" }],
      },
      shadow: "md",
    },
    glass: { material: "vibrancy/regular", light: { shadow: ["sm", "md"] } },
    accent: { material: "vibrancy/thin", background: { color: "primary", alpha: 0.5 } },
    fill: {
      material: {
        preset: "vibrancy/thin",
        sheen: [{ y: 1, blur: 0, color: "oklch(1 0 0 / 0.4)" }],
      },
      background: null,
    },
  },
  {
    card: { material: "liquid-glass/clear" },
    chrome: { material: { preset: "liquid-glass/regular", native: true } },
    raised: { material: { preset: "liquid-glass/clear", native: true } },
    inset: { material: "liquid-glass/regular" },
    plate: {
      material: {
        preset: "liquid-glass/regular",
        optics: {
          bend: 12,
          dispersion: 0.25,
          rim: { width: 2, shine: { light: 0.3, dark: 0.4 } },
          mode: "radial",
        },
        sheen: [{ y: 1, blur: 0, color: "border" }],
      },
    },
    overlay: {
      material: {
        preset: "liquid-glass/regular",
        backdrop: { blur: 9, saturate: 2 },
        tintAlpha: 0.1,
        fallbackOpacity: 0.9,
      },
    },
    modal: { material: "liquid-glass/clear", backdropFilter: "blur(6px)" },
    inverse: { material: "liquid-glass/regular", background: { color: "primary", alpha: 0.2 } },
    glass: {
      material: { preset: "liquid-glass/clear", native: true },
      texture: { kind: "specular-rim" },
    },
    accent: { material: "liquid-glass/regular", background: null },
    fill: { material: "liquid-glass/regular", gradient: "linear-gradient(180deg, red, blue)" },
  },
  {
    card: { material: "fluent-acrylic/thin" },
    chrome: { material: { preset: "fluent-acrylic/regular", native: true } },
    raised: {
      material: {
        preset: "fluent-acrylic/regular",
        grain: { amount: 0.08 },
        shader: { program: "fluent-acrylic", luminosity: 0.2 },
      },
    },
    inset: { material: "fluent-acrylic/regular" },
    plate: {
      material: {
        preset: "fluent-acrylic/regular",
        backdrop: { blur: 10, saturate: 1.5 },
        sheen: [{ y: 1, blur: 0, color: "border" }],
      },
    },
    overlay: { material: "fluent-mica/base" },
    modal: { material: "fluent-mica/alt" },
    inverse: {
      material: {
        preset: "fluent-mica/base",
        shader: { program: "fluent-mica", tintStrength: 0.2 },
        fallbackOpacity: 0.99,
      },
    },
    glass: {
      material: { preset: "fluent-mica/alt", native: true },
      gradient: "linear-gradient(180deg, red, blue)",
    },
    accent: { material: "fluent-mica/base", background: null },
    fill: {
      material: {
        preset: "fluent-mica/base",
        tintAlpha: { light: 0.5, dark: 0.7 },
        sheen: [{ y: 1, blur: 0, color: "border" }],
      },
    },
  },
  {
    // A texture beside a material, a plain texture, no material at all.
    card: { texture: { kind: "paper-grain" } },
    chrome: { material: "vibrancy/regular", texture: { kind: "paper-grain", intensity: 0.2 } },
    raised: { material: null, texture: { kind: "specular-rim", intensity: 0.5 } },
    glass: {
      material: "fluent-acrylic/regular",
      light: { material: "fluent-mica/base" },
      dark: { material: "liquid-glass/regular" },
    },
  },
];
