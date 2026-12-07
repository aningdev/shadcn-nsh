// The four foundation materials a surface can ask for, their tier presets, and what each one asks
// of NSH. From the NSH design guides; yours to change.
import type { BackdropMaterial, MacOsBackdrop, WindowsBackdropMaterial } from "nsh";

import type {
  ColorExpr,
  FoundationMaterialKind,
  LiquidGlassOpticsSpec,
  MacOsBackdropSpec,
  MaterialSpec,
  Mode,
  ModeOrFlat,
  SurfaceMaterial,
} from "./schema";

/** Platform props `surface()` spreads onto the view that draws the material. */
export interface MaterialProps {
  /** iOS `UIBlurEffectStyle` of the `backdropFilter` blur (`ios={{ backdropMaterial }}`). */
  ios?: { backdropMaterial: BackdropMaterial };
  /** The system blur of what is behind the window (`windows={{ backdrop }}`), Windows 11 (22000) and later. */
  windows?: { backdrop: { material: WindowsBackdropMaterial } };
  /** AppKit visual-effect backdrop (`macos={{ backdrop }}`). */
  macos?: { readonly backdrop: MacOsBackdrop };
}

/** The numbers one tier of a material carries; each appearance resolved by `resolveMaterial`. */
interface TierPreset {
  readonly blur: number;
  readonly saturate: number;
  readonly tintAlpha: readonly [light: number, dark: number];
  readonly fallbackOpacity: readonly [light: number, dark: number];
}

/** Liquid Glass optics with every field resolved; `rim.shine` per appearance. */
export type ResolvedGlassOptics = Required<Omit<LiquidGlassOpticsSpec, "rim">> & {
  readonly rim: {
    readonly width: number;
    readonly shine: { readonly light: number; readonly dark: number };
  };
};

/**
 * A material after its preset or spec has been resolved for one appearance: platform props, the
 * CSS blur every GPU-less platform draws, the tint the GPU path mixes in, and the opacity floor the
 * layer keeps when no shader runs.
 */
export interface ResolvedMaterial {
  readonly kind: FoundationMaterialKind;
  readonly variant: string;
  /** The platform draws the material itself where it can. */
  readonly native: boolean;
  /** Liquid Glass style, only when `native` and the kind is `liquid-glass`. */
  readonly glassEffect?: "regular" | "clear";
  readonly props: MaterialProps;
  /** Backdrop blur in points (`0` for mica). */
  readonly blur: number;
  /** Backdrop saturation multiplier (`1.8` is `saturate(180%)`). */
  readonly saturate: number;
  /** Alpha of the semantic tint the GPU path mixes in. */
  readonly tintAlpha: number;
  /** Layer opacity when no shader is available. */
  readonly fallbackOpacity: number;
  /** Specular hairline color, when the spec states one. */
  readonly specular?: ColorExpr | null;
  /** `liquid-glass` only. */
  readonly optics?: ResolvedGlassOptics;
  /** `vibrancy` only: dither amplitude. */
  readonly dither?: number;
  /** `fluent-acrylic` only. */
  readonly noise?: number;
  readonly luminosity?: number;
  /** `fluent-mica` only. */
  readonly tintStrength?: number;
}

const VIBRANCY: Record<string, TierPreset> = {
  ultraThin: { blur: 12, saturate: 1.6, tintAlpha: [0.3, 0.25], fallbackOpacity: [0.8, 0.8] },
  thin: { blur: 16, saturate: 1.7, tintAlpha: [0.45, 0.4], fallbackOpacity: [0.84, 0.84] },
  regular: { blur: 24, saturate: 1.8, tintAlpha: [0.6, 0.55], fallbackOpacity: [0.88, 0.88] },
  thick: { blur: 32, saturate: 1.8, tintAlpha: [0.72, 0.68], fallbackOpacity: [0.92, 0.92] },
  chrome: { blur: 40, saturate: 1.9, tintAlpha: [0.8, 0.76], fallbackOpacity: [0.94, 0.94] },
};

const LIQUID_GLASS: Record<string, TierPreset> = {
  clear: { blur: 4, saturate: 1.4, tintAlpha: [0.06, 0.04], fallbackOpacity: [0.75, 0.75] },
  regular: { blur: 12, saturate: 1.6, tintAlpha: [0.25, 0.2], fallbackOpacity: [0.8, 0.8] },
};

const GLASS_OPTICS: Record<string, ResolvedGlassOptics> = {
  clear: {
    mode: "bezel",
    bevel: 22,
    bend: 26,
    convexity: 0.85,
    zoom: 1.06,
    dispersion: 0.45,
    frost: 1.2,
    frostEdge: 1.4,
    saturation: 1.35,
    inner: 0.65,
    rim: { width: 14, shine: { light: 0.82, dark: 0.62 } },
    fresnel: 0.55,
    caustic: 0.38,
  },
  regular: {
    mode: "bezel",
    bevel: 18,
    bend: 20,
    convexity: 0.85,
    zoom: 1.03,
    dispersion: 0.32,
    frost: 5.5,
    frostEdge: 1.5,
    saturation: 1.45,
    inner: 0.58,
    rim: { width: 12, shine: { light: 0.72, dark: 0.52 } },
    fresnel: 0.48,
    caustic: 0.28,
  },
};

const ACRYLIC: Record<string, TierPreset> = {
  thin: { blur: 20, saturate: 1.25, tintAlpha: [0.6, 0.7], fallbackOpacity: [0.8, 0.84] },
  regular: { blur: 30, saturate: 1.25, tintAlpha: [0.85, 0.96], fallbackOpacity: [0.9, 0.96] },
};

const MICA: Record<string, TierPreset & { readonly tintStrength: number }> = {
  base: {
    blur: 0,
    saturate: 1,
    tintAlpha: [0.9, 0.95],
    fallbackOpacity: [0.95, 0.96],
    tintStrength: 0.6,
  },
  alt: {
    blur: 0,
    saturate: 1,
    tintAlpha: [0.8, 0.88],
    fallbackOpacity: [0.92, 0.94],
    tintStrength: 0.4,
  },
};

const DEFAULT_VARIANT: Record<FoundationMaterialKind, string> = {
  vibrancy: "regular",
  "liquid-glass": "regular",
  "fluent-acrylic": "regular",
  "fluent-mica": "base",
};

const pick = <T>(value: ModeOrFlat<T>, mode: Mode): T =>
  typeof value === "object" && value !== null && "light" in value && "dark" in value
    ? (value as { light: T; dark: T })[mode]
    : (value as T);

const byMode = (pair: readonly [number, number], mode: Mode): number =>
  pair[mode === "dark" ? 1 : 0];

/** Fill AppKit's backdrop defaults. An explicit blending or state wins. */
function macosBackdrop(spec: MacOsBackdropSpec): { readonly backdrop: MacOsBackdrop } {
  if (typeof spec === "string") {
    return {
      backdrop: { material: spec, blending: "withinWindow", state: "followsWindowActiveState" },
    };
  }
  return {
    backdrop: {
      ...(spec.material !== undefined ? { material: spec.material } : {}),
      blending: spec.blending ?? "withinWindow",
      state: spec.state ?? "followsWindowActiveState",
    },
  };
}

function glassOptics(variant: string, spec?: LiquidGlassOpticsSpec): ResolvedGlassOptics {
  const base = GLASS_OPTICS[variant] ?? GLASS_OPTICS.regular!;
  if (!spec) return base;
  return {
    mode: spec.mode ?? base.mode,
    bevel: spec.bevel ?? base.bevel,
    bend: spec.bend ?? base.bend,
    convexity: spec.convexity ?? base.convexity,
    zoom: spec.zoom ?? base.zoom,
    dispersion: spec.dispersion ?? base.dispersion,
    frost: spec.frost ?? base.frost,
    frostEdge: spec.frostEdge ?? base.frostEdge,
    saturation: spec.saturation ?? base.saturation,
    inner: spec.inner ?? base.inner,
    fresnel: spec.fresnel ?? base.fresnel,
    caustic: spec.caustic ?? base.caustic,
    rim: {
      width: spec.rim?.width ?? base.rim.width,
      shine: spec.rim?.shine ?? base.rim.shine,
    },
  };
}

/**
 * Resolve a foundation kind (its default tier) or a `MaterialSpec` into the recipe a surface can
 * paint in `mode`.
 *
 * - `vibrancy` always names the iOS backdrop material; AppKit's backdrop only when `native`.
 * - `liquid-glass` asks the system for `glassEffect` only when `native`.
 * - `fluent-acrylic` asks Windows for its backdrop blur only when `native`.
 * - `fluent-mica` never blurs (`blur: 0`, no `backdropFilter`) and asks the platform for nothing: NSH
 *   exposes no Mica backdrop, so `native` has no effect on it.
 */
export function resolveMaterial(material: SurfaceMaterial, mode: Mode): ResolvedMaterial {
  const spec: MaterialSpec =
    typeof material === "string" ? ({ kind: material } as MaterialSpec) : material;
  const native = spec.native === true;
  const shared = (preset: TierPreset) => ({
    native,
    blur: spec.blur ?? preset.blur,
    saturate: spec.saturate ?? preset.saturate,
    tintAlpha:
      spec.tintAlpha !== undefined ? pick(spec.tintAlpha, mode) : byMode(preset.tintAlpha, mode),
    fallbackOpacity:
      spec.fallbackOpacity !== undefined
        ? pick(spec.fallbackOpacity, mode)
        : byMode(preset.fallbackOpacity, mode),
    ...(spec.specular !== undefined ? { specular: pick(spec.specular, mode) } : {}),
  });
  switch (spec.kind) {
    case "vibrancy": {
      const variant = spec.variant ?? DEFAULT_VARIANT.vibrancy;
      return {
        kind: "vibrancy",
        variant,
        ...shared(VIBRANCY[variant]!),
        props: {
          ios: { backdropMaterial: variant as BackdropMaterial },
          ...(native ? { macos: macosBackdrop(spec.macos ?? "popover") } : {}),
        },
        dither: spec.dither ?? 0.5,
      };
    }
    case "liquid-glass": {
      const variant = spec.variant ?? DEFAULT_VARIANT["liquid-glass"];
      return {
        kind: "liquid-glass",
        variant,
        ...shared(LIQUID_GLASS[variant]!),
        ...(native ? { glassEffect: variant as "regular" | "clear" } : {}),
        props: {},
        optics: glassOptics(variant, spec.optics),
      };
    }
    case "fluent-acrylic": {
      const variant = spec.variant ?? DEFAULT_VARIANT["fluent-acrylic"];
      return {
        kind: "fluent-acrylic",
        variant,
        ...shared(ACRYLIC[variant]!),
        props: native ? { windows: { backdrop: { material: "blur" } } } : {},
        noise: spec.noise ?? 0.035,
        luminosity: spec.luminosity ?? 0.5,
      };
    }
    case "fluent-mica": {
      const variant = spec.variant ?? DEFAULT_VARIANT["fluent-mica"];
      const preset = MICA[variant]!;
      return {
        kind: "fluent-mica",
        variant,
        ...shared(preset),
        blur: 0,
        props: {},
        tintStrength: spec.tintStrength ?? preset.tintStrength,
      };
    }
  }
}
