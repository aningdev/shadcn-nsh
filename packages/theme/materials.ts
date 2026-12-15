// The built-in material presets and what a material asks of NSH. A material is a set of channels
// (`MaterialSpec`); a preset is a named starting point for them. From the NSH design guides; yours
// to change.
import type { BackdropMaterial, MacOsBackdrop, WindowsBackdropMaterial } from "nsh";

import type {
  ColorExpr,
  IosBackdropMaterial,
  MacOsBackdropSpec,
  MaterialBackdrop,
  MaterialFill,
  MaterialPresetId,
  MaterialSpec,
  Mode,
  ModeOrFlat,
  SheenSpec,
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
  /** Android elevation (`android={{ elevation }}`), the shadow the system draws instead of a blur. */
  android?: { elevation?: number };
}

/** The platforms that can draw a material themselves. */
export type NativeOs = "ios" | "macos" | "windows";

/**
 * A material after its preset and overrides have been resolved for one appearance: the channels
 * the surface compiler paints, and what it asks of the platform.
 */
export interface ResolvedMaterial {
  /** The preset the material started from, when it named one. */
  readonly preset?: MaterialPresetId;
  /** The platforms that draw this material themselves, so no fallback is painted there. */
  readonly nativeOn: readonly NativeOs[];
  /** The system glass style, when the material hands itself to `glassEffect`. */
  readonly glassEffect?: "regular" | "clear";
  readonly props: MaterialProps;
  /** Backdrop blur in points (`0` when the material is opaque). */
  readonly blur: number;
  /** Backdrop saturation multiplier (`1.8` is `saturate(180%)`); absent when opaque. */
  readonly saturate?: number;
  /** The live blur channel, `null` when the material is opaque. */
  readonly backdrop: MaterialBackdrop | null;
  /** The fill channel; `undefined` is the layer's own background at `tintAlpha`. */
  readonly fill?: MaterialFill;
  /** Alpha of the default fill. */
  readonly tintAlpha: number;
  /** Alpha of the fill where the platform cannot blur (`backdropAvailable` is false). */
  readonly fallbackOpacity: number;
  /** The hairline border colour the material draws, if it states one. */
  readonly edge: ColorExpr | null;
  /** Inner light layers, inset `boxShadow` entries. */
  readonly sheen: readonly SheenSpec[];
  /** The material's own foreground. */
  readonly ink?: ColorExpr;
}

/**
 * What a preset asks of each platform. `ios` is always on; the rest only when `native` is set.
 * `false` is a per-platform opt-out inherited from `native: { <platform>: false }`.
 */
interface PlatformRecipe {
  readonly ios?: IosBackdropMaterial | false;
  readonly macos?: MacOsBackdropSpec | false;
  readonly windows?: "blur" | false;
  readonly glass?: "regular" | "clear" | false;
  /** Android's elevation, the shadow the system draws in place of the blur. */
  readonly android?: number;
}

interface PresetDef {
  readonly spec: MaterialSpec;
  readonly platform: PlatformRecipe;
}

const pair = (light: number, dark: number) => ({ light, dark }) as const;

/**
 * The edge of every glass: a light, translucent hairline (light catching the rim), never darker
 * than the glass body. The dark alpha sits above Apple's dark ring (0.1) so it still reads on a
 * dark body; the light alpha is the white wash a light page can show. A glass role with no
 * material of its own takes this as its `border`.
 */
export const GLASS_EDGE = { light: "#FFFFFF99", dark: "#FFFFFF2E" } as const;

/** What one `system/*` preset asks each platform, before the platform's own versions apply. */
interface SystemRecipe {
  /** The CSS blur a platform without the native material draws, in points. */
  readonly blur: number;
  readonly saturate?: number;
  /** The low-alpha base under the native material, and the tint over the CSS blur. */
  readonly tintAlpha: readonly [number, number];
  readonly ios?: IosBackdropMaterial;
  readonly macos?: MacOsBackdropSpec;
  /** Windows' own backdrop, where the material is translucent. */
  readonly windows?: boolean;
  /** Liquid Glass on iOS and macOS 26+. */
  readonly glass?: "regular";
  /** Android's elevation, drawn instead of a blur. */
  readonly android?: number;
}

/**
 * A `system/*` preset: the platform's own material on iOS, macOS and Windows, and a plain CSS blur
 * and tint everywhere else. The fallback is opaque when the OS cannot blur (`fallbackOpacity` 1)
 * and carries no sheen.
 */
function system({ tintAlpha, ...recipe }: SystemRecipe): PresetDef {
  return {
    spec: {
      backdrop: {
        blur: recipe.blur,
        ...(recipe.saturate !== undefined ? { saturate: recipe.saturate } : {}),
      },
      tintAlpha: pair(...tintAlpha),
      fallbackOpacity: 1,
      native: true,
    },
    platform: {
      ...(recipe.ios !== undefined ? { ios: recipe.ios } : {}),
      ...(recipe.macos !== undefined ? { macos: recipe.macos } : {}),
      ...(recipe.windows ? { windows: "blur" as const } : {}),
      ...(recipe.glass !== undefined ? { glass: recipe.glass } : {}),
      ...(recipe.android !== undefined ? { android: recipe.android } : {}),
    },
  };
}

/**
 * The platform's own surface materials. The iOS material is named for the same role as the macOS
 * one: chrome for the sidebar, thin for the header, and the reading tiers for menus and sheets.
 * The CSS blur exists on every row so iOS has a `backdropFilter` to name its material on, and is
 * invisible under the opaque fill of the sidebar and header.
 */
const SYSTEM: Readonly<Record<MaterialPresetId, PresetDef>> = {
  "system/sidebar": system({
    blur: 20,
    saturate: 1.5,
    tintAlpha: [1, 1],
    ios: "chrome",
    macos: "sidebar",
  }),
  "system/header": system({
    blur: 20,
    saturate: 1.5,
    tintAlpha: [1, 1],
    ios: "thin",
    macos: "headerView",
    android: 1,
  }),
  "system/menu": system({
    blur: 20,
    saturate: 1.5,
    tintAlpha: [0.55, 0.6],
    ios: "regular",
    macos: "menu",
    windows: true,
    android: 3,
  }),
  "system/sheet": system({
    blur: 30,
    saturate: 1.5,
    tintAlpha: [0.68, 0.7],
    ios: "thick",
    macos: "sheet",
    windows: true,
    android: 6,
  }),
  "system/tooltip": system({
    blur: 24,
    saturate: 1.5,
    tintAlpha: [0.6, 0.62],
    ios: "regular",
    macos: "toolTip",
    windows: true,
    android: 6,
  }),
  "system/glass": system({
    blur: 26,
    saturate: 1.6,
    tintAlpha: [0.2, 0.16],
    ios: "regular",
    macos: "popover",
    windows: true,
    glass: "regular",
    android: 6,
  }),
};

/** The system preset ids, in the order the docs list them, with the role each is meant for. */
export const SYSTEM_MATERIALS = [
  { id: "system/sidebar", role: "chrome" },
  { id: "system/header", role: "raised" },
  { id: "system/menu", role: "overlay" },
  { id: "system/sheet", role: "modal" },
  { id: "system/tooltip", role: "hint" },
  { id: "system/glass", role: "glass" },
] as const;

const MATERIAL_PRESETS: Readonly<Record<MaterialPresetId, PresetDef>> = SYSTEM;

function isMaterialPresetId(value: unknown): value is MaterialPresetId {
  return typeof value === "string" && Object.hasOwn(MATERIAL_PRESETS, value);
}

const pick = <T>(value: ModeOrFlat<T>, mode: Mode): T =>
  typeof value === "object" && value !== null && "light" in value && "dark" in value
    ? (value as { light: T; dark: T })[mode]
    : (value as T);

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

/** A preset id is a spec that only names its preset. */
function specOf(material: SurfaceMaterial): MaterialSpec {
  if (typeof material !== "string") return material;
  if (isMaterialPresetId(material)) return { preset: material };
  throw new Error(`Unknown material preset "${String(material)}"`);
}

/** The platform facts a material resolves against; only what changes the recipe belongs here. */
export interface MaterialEnvironment {
  /**
   * The platform being resolved, when one is current (`platform.os`). It decides which side of a
   * versioned native recipe applies: iOS 26 and macOS 26 take the system glass, earlier versions the
   * backdrop. Omitted, the resolver describes the glass on macOS (the historic behaviour).
   */
  readonly platform?: NativeOs | "android" | "linux" | "web";
  /** The macOS version (`platform.version`): Liquid Glass draws on 26+, earlier takes the macOS backdrop. */
  readonly macosVersion?: string;
  /** The iOS version (`platform.version`): Liquid Glass draws on 26+, earlier takes `backdropMaterial`. */
  readonly iosVersion?: string;
}

/**
 * Resolve a preset id or a `MaterialSpec` into the channels a surface paints in `mode`.
 *
 * - A field of the spec overrides the preset's, channel by channel; `backdrop` merges field by
 *   field. Without a preset the defaults are: no backdrop, `tintAlpha` 1, `fallbackOpacity` 1.
 * - `native` asks the platform for its own material where the preset has a recipe for it: the system
 *   glass (macOS, iOS), AppKit's backdrop (macOS), the Windows backdrop, Android's elevation. iOS
 *   draws a preset that names a UIKit blur material natively whether or not `native` is set.
 *   `native: false` forces the fallback everywhere; a field set to `false` opts that platform out.
 * - On Apple systems a recipe with Liquid Glass and a platform backdrop takes the glass on 26 and
 *   later and the backdrop before it: on iOS 26 the glass replaces `backdropMaterial`; on macOS it
 *   replaces the AppKit backdrop. `environment.platform` picks the platform and
 *   `environment.iosVersion` / `environment.macosVersion` its version.
 */
export function resolveMaterial(
  material: SurfaceMaterial,
  mode: Mode,
  environment: MaterialEnvironment = {},
): ResolvedMaterial {
  const spec = specOf(material);
  const def = spec.preset ? MATERIAL_PRESETS[spec.preset] : undefined;
  if (spec.preset && !def) throw new Error(`Unknown material preset "${spec.preset}"`);
  const base = def?.spec;
  const field = <K extends keyof MaterialSpec>(key: K): MaterialSpec[K] =>
    spec[key] !== undefined ? spec[key] : base?.[key];

  const backdrop: MaterialBackdrop | null =
    spec.backdrop === null
      ? null
      : spec.backdrop !== undefined
        ? base?.backdrop
          ? { ...base.backdrop, ...spec.backdrop }
          : spec.backdrop
        : (base?.backdrop ?? null);
  const sheenField = field("sheen");
  const sheen = sheenField === undefined ? [] : pick(sheenField, mode);
  const edgeField = field("edge");
  const fillField = field("fill");
  const inkField = field("ink");
  const tintField = field("tintAlpha");
  const fallbackField = field("fallbackOpacity");

  // Platform recipe: the preset's, with the spec's `native` laid over it. A field set to `false` is
  // that platform opting out; `native: false` opts every platform out.
  const nativeSpec = spec.native !== undefined ? spec.native : base?.native;
  const nativeOff = nativeSpec === false;
  const nativeObject = typeof nativeSpec === "object" && nativeSpec !== null ? nativeSpec : {};
  const enabled = (os: "ios" | "macos" | "windows" | "glass") => nativeObject[os] !== false;
  const native = nativeSpec === true || (typeof nativeSpec === "object" && nativeSpec !== null);
  const presetRecipe = def?.platform ?? {};
  const recipe: PlatformRecipe = {
    ios: nativeObject.ios !== undefined ? nativeObject.ios : presetRecipe.ios,
    macos: nativeObject.macos !== undefined ? nativeObject.macos : presetRecipe.macos,
    windows: nativeObject.windows !== undefined ? nativeObject.windows : presetRecipe.windows,
    glass: nativeObject.glass !== undefined ? nativeObject.glass : presetRecipe.glass,
    android: presetRecipe.android,
  };
  // Apple's glass exists on iOS 26 and macOS 26. Where a recipe names both a macOS backdrop and the
  // glass, the backdrop is what the earlier system draws and the glass is what 26 and later draws.
  const glass = recipe.glass === false ? undefined : recipe.glass;
  // Headless test hosts report `"0.0"` for the version; an absent or unreadable version means the
  // system is not known to predate the glass, so the glass stays on (the historic behaviour).
  const atLeast26 = (version: string | undefined) => {
    const major = version === undefined ? Number.NaN : Number.parseInt(version, 10);
    return !Number.isFinite(major) || major <= 0 || major >= 26;
  };
  const glassAvailable =
    glass !== undefined &&
    (environment.platform === "ios"
      ? atLeast26(environment.iosVersion)
      : environment.platform === "macos"
        ? atLeast26(environment.macosVersion)
        : environment.platform !== undefined
          ? false
          : atLeast26(environment.macosVersion));
  // The iOS recipe is the pre-26 fallback: on iOS 26 the glass replaces it, elsewhere the two
  // platform facts stay side by side (the runtime picks by platform).
  const iosGlass = glassAvailable && environment.platform === "ios";

  const props: MaterialProps = {};
  const nativeOn: NativeOs[] = [];
  if (
    !nativeOff &&
    enabled("ios") &&
    recipe.ios !== undefined &&
    recipe.ios !== false &&
    !iosGlass
  ) {
    props.ios = { backdropMaterial: recipe.ios as BackdropMaterial };
    nativeOn.push("ios");
  }
  let glassEffect: "regular" | "clear" | undefined;
  if (native) {
    if (
      enabled("macos") &&
      recipe.macos !== undefined &&
      recipe.macos !== false &&
      !glassAvailable
    ) {
      props.macos = macosBackdrop(recipe.macos);
      nativeOn.push("macos");
    }
    if (enabled("glass") && glassAvailable && (enabled("ios") || enabled("macos"))) {
      glassEffect = glass;
      for (const os of ["ios", "macos"] as const) {
        if (enabled(os) && !nativeOn.includes(os)) nativeOn.push(os);
      }
    }
    if (enabled("windows") && recipe.windows !== undefined && recipe.windows !== false) {
      props.windows = { backdrop: { material: recipe.windows } };
      nativeOn.push("windows");
    }
    if (recipe.android !== undefined) props.android = { elevation: recipe.android };
  }

  return {
    ...(spec.preset ? { preset: spec.preset } : {}),
    nativeOn,
    ...(glassEffect ? { glassEffect } : {}),
    props,
    blur: backdrop?.blur ?? 0,
    ...(backdrop?.saturate !== undefined ? { saturate: backdrop.saturate } : {}),
    backdrop,
    ...(fillField !== undefined ? { fill: pick(fillField, mode) } : {}),
    tintAlpha: tintField !== undefined ? pick(tintField, mode) : 1,
    fallbackOpacity: fallbackField !== undefined ? pick(fallbackField, mode) : 1,
    edge: edgeField !== undefined ? pick(edgeField, mode) : null,
    sheen,
    ...(inkField !== undefined ? { ink: pick(inkField, mode) } : {}),
  };
}
