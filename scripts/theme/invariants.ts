/**
 * Theme v5 structural, pointer/touch ergonomic, and physics motion invariants (`scripts/theme/check.ts`).
 */
import { isLens, resolveMaterial } from "../../packages/theme/materials";
import { isAtomicThemeValue } from "../../packages/theme/merge-spec";
import {
  SHARED_TYPE_SCALE,
  inheritedSpec,
  themePatch,
  type AppTheme,
  type ModeOrFlat,
  type MotionSpringSpec,
  type SurfaceLayer,
  type SurfaceMaterial,
  type SurfaceRole,
  type TieredOrFlat,
  type TypeRole,
} from "../../packages/theme/schema";
import { resolveColour, sameColour, varsOf, type Rgb } from "./color";
import {
  DIVIDER_BAND,
  READABLE_BLUR,
  dividerContrasts,
  glassEdges,
  materialReadability,
} from "./contrast";

export const ALLOWED_SPACING = new Set([4, 8, 12, 16, 24, 32]);

/** Stiffness, damping, mass, and damping ratio shared by `motion.spring` and each named spring. */
function checkSpring(
  path: string,
  spring: MotionSpringSpec | undefined,
  fail: (message: string) => void,
) {
  if (!spring) return;
  const mass = spring.mass ?? 1;
  if (spring.stiffness < 80 || spring.stiffness > 1200) {
    fail(`${path}.stiffness=${spring.stiffness} outside [80, 1200]`);
  }
  if (spring.damping <= 0) {
    fail(`${path}.damping=${spring.damping} must be > 0`);
  }
  if (mass < 0.2 || mass > 5) {
    fail(`${path}.mass=${mass} outside [0.2, 5]`);
  }
  const zeta = spring.damping / (2 * Math.sqrt(spring.stiffness * mass));
  if (zeta < 0.55 || zeta > 1.5) {
    fail(
      `${path} damping ratio zeta=${zeta.toFixed(3)} outside [0.55, 1.5] (would bounce wildly or creep)`,
    );
  }
}

export const TYPE_ORDER: readonly TypeRole[] = [
  "caption",
  "detail",
  "body",
  "label",
  "title",
  "headline",
  "display",
];

export const SURFACE_ROLES: readonly SurfaceRole[] = [
  "card",
  "chrome",
  "raised",
  "inset",
  "overlay",
  "modal",
  "hint",
  "glass",
  "primary",
];

function readTier<T>(v: TieredOrFlat<T>, tier: "pointer" | "touch"): T {
  if (typeof v === "object" && v !== null && !Array.isArray(v) && "pointer" in v && "touch" in v) {
    return (v as { pointer: T; touch: T })[tier];
  }
  return v as T;
}

function asBox(
  v: number | readonly [number, number] | "same",
  fallback: readonly [number, number],
): readonly [number, number] {
  if (v === "same") return fallback;
  return typeof v === "number" ? [v, v] : v;
}

/** Surfaces whose text must stay legible with no GPU. */
const READING_ROLES: ReadonlySet<SurfaceRole> = new Set(["overlay", "modal", "hint"]);

function materialLabel(material: SurfaceMaterial): string {
  return typeof material === "string" ? material : (material.preset ?? "custom");
}

/** A layer fill as a colour: a token, a literal, or a token with an alpha. */
function layerColor(
  bg: SurfaceLayer["background"],
  entry: AppTheme,
  mode: "light" | "dark",
): Rgb | undefined {
  if (bg === undefined || bg === null) return undefined;
  const cssVars = { ...entry.theme.cssVars.theme, ...entry.theme.cssVars[mode] };
  if (typeof bg === "string") {
    const raw = bg in cssVars ? cssVars[bg]! : bg;
    try {
      return resolveColour(raw, varsOf(cssVars));
    } catch {
      return undefined;
    }
  }
  if ("color" in bg) {
    const base = layerColor(bg.color, entry, mode);
    return base ? { ...base, a: (base.a ?? 1) * bg.alpha } : undefined;
  }
  return undefined;
}

/** Keys of a theme's source patch that are not appearance values. */
const PATCH_IDENTITY = new Set(["id", "label", "extends", "paradigm", "meta"]);

/** A palette is stated whole in a theme's source; its colours are not appearance overrides. */
const PALETTE_PATHS = new Set(["tokens.light", "tokens.dark"]);

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** One appearance of a value stated flat or per appearance. */
function atMode<T>(value: ModeOrFlat<T>, mode: "light" | "dark"): T {
  if (isObject(value) && "light" in value && "dark" in value) {
    return (value as Record<string, T>)[mode];
  }
  return value as T;
}

/** The surface role a face names (`{ surface: "glass" }`), or `null` for a colour face. */
function faceRole(face: unknown): SurfaceRole | null {
  if (!isObject(face)) return null;
  const role = face.surface;
  return typeof role === "string" ? (role as SurfaceRole) : null;
}

/**
 * The value a sparse override inherits at `path`. Only a surface layer merges its `light` / `dark`
 * branch with the layer's flat fields (that is how the runtime resolves a surface); a control
 * value written per appearance replaces the whole value, so its branches have nothing to merge
 * with and are never "the same as inherited".
 */
function inheritedAt(root: unknown, path: readonly string[]): unknown {
  let node: unknown = root;
  for (const key of path) {
    if (!isObject(node)) return undefined;
    if ((key === "light" || key === "dark") && isSurfaceLayerPath(path)) {
      const branch = isObject(node[key]) ? node[key] : undefined;
      node = { ...node, ...(branch ?? {}) };
      continue;
    }
    node = node[key];
  }
  return node;
}

const isSurfaceLayerPath = (path: readonly string[]): boolean =>
  (path[0] === "surfaces" && path.length >= 3) ||
  (path[0] === "feedback" && path[2] === "surface" && path.length >= 4);

/**
 * Fail on a sparse override that restates what it inherits: the value can only drift from the
 * parent, and deleting the line resolves to the same thing. Palettes (`tokens.light` / `dark`) are
 * stated whole on purpose and are left out; an atomic value (`{ surface }`, a timing pair, a
 * spring) is compared as a whole.
 */
function checkInheritedOverrides(entry: AppTheme, fail: (message: string) => void): void {
  const patch = themePatch(entry);
  const inherited = inheritedSpec(entry);
  if (patch === undefined || inherited === undefined) return;

  const walk = (node: unknown, path: string[]) => {
    const at = path.join(".");
    if (node === undefined || PALETTE_PATHS.has(at)) return;
    if (node === null || !isObject(node) || isAtomicThemeValue(node)) {
      const base = inheritedAt(inherited, path);
      if (base !== undefined && JSON.stringify(node) === JSON.stringify(base)) {
        fail(`overrides \`${at}\` with the value it inherits (${JSON.stringify(node)}); delete it`);
      }
      return;
    }
    for (const [key, value] of Object.entries(node)) walk(value, [...path, key]);
  };

  for (const [key, value] of Object.entries(patch)) {
    if (PATCH_IDENTITY.has(key)) continue;
    walk(value, [key]);
  }
}

/**
 * Validate ergonomics (pointer vs touch bounds and hit targets), control geometry safety,
 * motion timing/spring physics stability, feedback opacity/scale bounds, and material bounds with the reading-panel opacity floor.
 * Returns human-readable failure messages; empty array means valid.
 */
export function validateThemeInvariants(entry: AppTheme): string[] {
  const failures: string[] = [];
  const { id, spec } = entry;
  const tag = `theme(${id})`;
  const fail = (m: string) => failures.push(`${tag}: ${m}`);

  // 0. A sparse override that restates what it inherits
  checkInheritedOverrides(entry, fail);

  // 1. Radii monotonicity
  const { control: rControl, container: rContainer, modal: rModal } = spec.tokens.radius;
  if (rControl < 0 || rContainer < rControl || rModal < rContainer) {
    fail("radii must satisfy 0 <= control <= container <= modal");
  }

  // 2. Hit target & Pointer vs Touch bounds
  if (spec.metrics.hit.pointer !== 0) {
    fail(`metrics.hit.pointer=${spec.metrics.hit.pointer} must be 0 on desktop pointers`);
  }
  if (spec.metrics.hit.touch < 44) {
    fail(`metrics.hit.touch=${spec.metrics.hit.touch} must be >= 44`);
  }

  const hPtr = spec.metrics.height.pointer;
  const hTch = spec.metrics.height.touch;
  if (hPtr.sm < 20 || hPtr.sm > 28) fail(`height.pointer.sm=${hPtr.sm} outside [20, 28]`);
  if (hPtr.md < 24 || hPtr.md > 36) fail(`height.pointer.md=${hPtr.md} outside [24, 36]`);
  if (hPtr.lg < 28 || hPtr.lg > 44) fail(`height.pointer.lg=${hPtr.lg} outside [28, 44]`);
  if (hTch.sm < 32 || hTch.sm > 44) fail(`height.touch.sm=${hTch.sm} outside [32, 44]`);
  if (hTch.md < 40 || hTch.md > 52) fail(`height.touch.md=${hTch.md} outside [40, 52]`);
  if (hTch.lg < 44 || hTch.lg > 56) fail(`height.touch.lg=${hTch.lg} outside [44, 56]`);

  for (const k of ["sm", "md", "lg"] as const) {
    if (hTch[k] < hPtr[k]) fail(`height.touch.${k}=${hTch[k]} < height.pointer.${k}=${hPtr[k]}`);
    if (spec.metrics.icon.touch[k] < spec.metrics.icon.pointer[k]) {
      fail(
        `icon.touch.${k} (${spec.metrics.icon.touch[k]}) < icon.pointer.${k} (${spec.metrics.icon.pointer[k]})`,
      );
    }
  }

  if (spec.metrics.density.touch.pad < spec.metrics.density.pointer.pad) {
    fail("metrics.density.touch.pad must be >= pointer.pad");
  }
  if (spec.metrics.density.touch.gap < spec.metrics.density.pointer.gap) {
    fail("metrics.density.touch.gap must be >= pointer.gap");
  }
  if (spec.metrics.density.touch.gap < 8) {
    fail(`metrics.density.touch.gap=${spec.metrics.density.touch.gap} must be >= 8`);
  }
  if (spec.metrics.control.touch.padding < spec.metrics.control.pointer.padding) {
    fail("metrics.control.touch.padding must be >= pointer.padding");
  }
  if (spec.metrics.control.touch.gap < spec.metrics.control.pointer.gap) {
    fail("metrics.control.touch.gap must be >= pointer.gap");
  }
  if (spec.metrics.control.touch.gap < 8) {
    fail(`metrics.control.touch.gap=${spec.metrics.control.touch.gap} must be >= 8`);
  }
  if (spec.metrics.item.touch.inset < 0 || spec.metrics.item.pointer.inset < 0) {
    fail("metrics.item inset must be >= 0");
  }
  if (spec.metrics.item.touch.bleed < 0 || spec.metrics.item.pointer.bleed < 0) {
    fail("metrics.item bleed must be >= 0");
  }
  if (spec.metrics.item.touch.bleed < spec.metrics.item.pointer.bleed) {
    fail("metrics.item.touch.bleed must be >= pointer.bleed");
  }
  if (spec.metrics.item.touch.pad < spec.metrics.item.pointer.pad) {
    fail("metrics.item.touch.pad must be >= pointer.pad");
  }
  if (
    spec.metrics.item.touch.inset + spec.metrics.item.touch.pad <
    spec.metrics.item.pointer.inset + spec.metrics.item.pointer.pad
  ) {
    fail(
      `metrics.item.touch total reach (${spec.metrics.item.touch.inset}+${spec.metrics.item.touch.pad}) must be >= pointer (${spec.metrics.item.pointer.inset}+${spec.metrics.item.pointer.pad})`,
    );
  }

  for (const tierName of ["pointer", "touch"] as const) {
    const h = spec.metrics.height[tierName];
    const ic = spec.metrics.icon[tierName];
    if (!(h.sm <= h.md && h.md <= h.lg)) fail(`${tierName} heights must not decrease`);
    if (!(ic.sm <= ic.md && ic.md <= ic.lg)) fail(`${tierName} icons must not decrease`);
    for (const [k, v] of Object.entries(h)) {
      if (v % 4 !== 0) fail(`height.${tierName}.${k}=${v} not on 4px grid`);
    }
    for (const [k, v] of Object.entries(ic)) {
      if (v % 4 !== 0) fail(`icon.${tierName}.${k}=${v} not on 4px grid`);
    }
    const citations = spec.meta?.scaleCitations ?? {};
    const spacingEntries: [string, number][] = [
      [`metrics.density.${tierName}.pad`, spec.metrics.density[tierName].pad],
      [`metrics.density.${tierName}.gap`, spec.metrics.density[tierName].gap],
      [`metrics.control.${tierName}.padding`, spec.metrics.control[tierName].padding],
      [`metrics.control.${tierName}.gap`, spec.metrics.control[tierName].gap],
      [`metrics.item.${tierName}.pad`, spec.metrics.item[tierName].pad],
      [`metrics.item.${tierName}.bleed`, spec.metrics.item[tierName].bleed],
    ];
    for (const [pathKey, val] of spacingEntries) {
      if (!ALLOWED_SPACING.has(val) && !citations[pathKey]) {
        fail(`${pathKey}=${val} is off the scale without meta.scaleCitations entry`);
      }
    }
  }

  // 3. Control geometry invariants (pointer vs touch + non-overflowing switch thumb)
  const swPtrTrack = readTier(spec.controls.switch.track, "pointer");
  const swTchTrack = readTier(spec.controls.switch.track, "touch");
  if (swTchTrack[0] <= swPtrTrack[0] || swTchTrack[1] <= swPtrTrack[1]) {
    fail("controls.switch.track.touch must be strictly > pointer on both width and height");
  }
  if (swPtrTrack[1] < 16 || swPtrTrack[1] > 28) {
    fail(`controls.switch.track.pointer height=${swPtrTrack[1]} outside [16, 28]`);
  }
  if (swTchTrack[1] < 22) {
    fail(`controls.switch.track.touch height=${swTchTrack[1]} must be >= 22`);
  }
  for (const tierName of ["pointer", "touch"] as const) {
    const tr = readTier(spec.controls.switch.track, tierName);
    const edgeOff = readTier(spec.controls.switch.edge.off, tierName);
    const thumb = asBox(readTier(spec.controls.switch.thumb.size, tierName), [16, 16]);
    if (thumb[1] > tr[1] - 2 * edgeOff) {
      fail(
        `controls.switch.thumb (${thumb[1]}px) overflows ${tierName} track height (${tr[1]}px - 2*${edgeOff}px)`,
      );
    }
    if (thumb[0] >= tr[0]) {
      fail(
        `controls.switch.thumb width (${thumb[0]}px) must be < ${tierName} track width (${tr[0]}px)`,
      );
    }
  }

  const bandPtr = readTier(spec.controls.slider.band, "pointer");
  const bandTch = readTier(spec.controls.slider.band, "touch");
  if (bandPtr < 16) fail(`controls.slider.band.pointer=${bandPtr} must be >= 16`);
  if (bandTch < 32) fail(`controls.slider.band.touch=${bandTch} must be >= 32`);
  if (bandTch < bandPtr) fail(`controls.slider.band.touch (${bandTch}) < pointer (${bandPtr})`);

  const chPtr = readTier(spec.controls.choice.size, "pointer");
  const chTch = readTier(spec.controls.choice.size, "touch");
  if (chPtr < 14 || chPtr > 24) fail(`controls.choice.size.pointer=${chPtr} outside [14, 24]`);
  if (chTch < 20) fail(`controls.choice.size.touch=${chTch} must be >= 20`);
  if (chTch <= chPtr) fail(`controls.choice.size.touch (${chTch}) must be > pointer (${chPtr})`);

  const boxPtr = readTier(spec.controls.choice.box, "pointer");
  const boxTch = readTier(spec.controls.choice.box, "touch");
  if (boxPtr < 14 || boxPtr > 24) fail(`controls.choice.box.pointer=${boxPtr} outside [14, 24]`);
  if (boxTch < 20) fail(`controls.choice.box.touch=${boxTch} must be >= 20`);
  if (boxTch <= boxPtr) fail(`controls.choice.box.touch (${boxTch}) must be > pointer (${boxPtr})`);

  const insetPtr = readTier(spec.controls.dot.inset, "pointer");
  const insetTch = readTier(spec.controls.dot.inset, "touch");
  if (insetTch <= insetPtr) {
    fail(`controls.dot.inset.touch (${insetTch}) must be > pointer (${insetPtr})`);
  }
  if (insetPtr * 2 >= chPtr) {
    fail(
      `controls.dot.inset.pointer (${insetPtr}) leaves no dot inside controls.choice.size.pointer (${chPtr})`,
    );
  }
  if (insetTch * 2 >= chTch) {
    fail(
      `controls.dot.inset.touch (${insetTch}) leaves no dot inside controls.choice.size.touch (${chTch})`,
    );
  }

  // 4. Shared type scale monotonicity
  for (const tierName of ["pointer", "touch"] as const) {
    for (let i = 1; i < TYPE_ORDER.length; i += 1) {
      const prev = SHARED_TYPE_SCALE[TYPE_ORDER[i - 1]!].fontSize[tierName];
      const cur = SHARED_TYPE_SCALE[TYPE_ORDER[i]!].fontSize[tierName];
      if (cur < prev) fail(`shared type scale ${TYPE_ORDER[i]} < ${TYPE_ORDER[i - 1]}`);
    }
  }

  // 5. Feedback invariants
  for (const key of ["scale", "compactScale"] as const) {
    const value = spec.feedback.press[key];
    if (value < 0.85 || value > 1.1) {
      fail(`feedback.press.${key}=${value} must be in [0.85, 1.10]`);
    }
  }
  if (
    spec.feedback.press.light !== undefined &&
    !(spec.feedback.press.light >= 0 && spec.feedback.press.light <= 1)
  ) {
    fail(`feedback.press.light=${spec.feedback.press.light} must be in [0, 1]`);
  }
  if (Math.abs(spec.feedback.press.translateY) > 4) {
    fail(`feedback.press.translateY=${spec.feedback.press.translateY} magnitude exceeds 4px`);
  }
  if (spec.feedback.press.stretch < 0 || spec.feedback.press.stretch > 0.5) {
    fail(`feedback.press.stretch=${spec.feedback.press.stretch} must be in [0, 0.5]`);
  }
  if (spec.feedback.press.follow < 0 || spec.feedback.press.follow > 24) {
    fail(`feedback.press.follow=${spec.feedback.press.follow} must be in [0, 24]`);
  }
  if (spec.feedback.press.accent.opacity <= 0 || spec.feedback.press.accent.opacity > 1) {
    fail(`feedback.press.accent.opacity=${spec.feedback.press.accent.opacity} must be in (0, 1]`);
  }
  if (
    spec.feedback.disabled.contentOpacity < 0.25 ||
    spec.feedback.disabled.contentOpacity > 0.75
  ) {
    fail(
      `feedback.disabled.contentOpacity=${spec.feedback.disabled.contentOpacity} outside [0.25, 0.75]`,
    );
  }

  // 6. Motion timing & physics spring invariants
  const { state, fast, default: def, slow, spring, presets } = spec.motion;
  if (state.duration < 40 || state.duration > 220) {
    fail(`motion.state.duration=${state.duration} outside [40, 220]`);
  }
  if (fast.duration < 60 || fast.duration > 250) {
    fail(`motion.fast.duration=${fast.duration} outside [60, 250]`);
  }
  if (def.duration < 100 || def.duration > 350) {
    fail(`motion.default.duration=${def.duration} outside [100, 350]`);
  }
  if (slow.duration < 150 || slow.duration > 500) {
    fail(`motion.slow.duration=${slow.duration} outside [150, 500]`);
  }
  if (
    !(
      state.duration <= fast.duration &&
      fast.duration <= def.duration &&
      def.duration <= slow.duration
    )
  ) {
    fail(
      `motion durations must satisfy state (${state.duration}) <= fast (${fast.duration}) <= default (${def.duration}) <= slow (${slow.duration})`,
    );
  }
  checkSpring("motion.spring", spring, fail);
  const named = spec.motion.springs;
  if (named) {
    for (const role of ["snappy", "smooth", "bouncy"] as const) {
      checkSpring(`motion.springs.${role}`, named[role], fail);
    }
  }
  for (const key of ["popoverEnter", "dialogEnter"] as const) {
    const p = presets[key];
    if (p.fromScale < 0.8 || p.fromScale > 1.15) {
      fail(`motion.presets.${key}.fromScale=${p.fromScale} outside [0.8, 1.15]`);
    }
    if (Math.abs(p.fromY) > 32) {
      fail(`motion.presets.${key}.fromY=${p.fromY} magnitude exceeds 32px`);
    }
  }
  if (presets.themeSwitch.duration < 0 || presets.themeSwitch.duration > 500) {
    fail(`motion.presets.themeSwitch.duration=${presets.themeSwitch.duration} outside [0, 500]`);
  }
  if (presets.themeSwitch.kind === "none" && presets.themeSwitch.duration !== 0) {
    fail('motion.presets.themeSwitch.duration must be 0 when kind is "none"');
  }

  // 7a. Readability, computed: a reading panel must read on the no-GPU path and, unless it blurs
  // enough to hide the backdrop, on its live path too (worst of pure black and pure white behind).
  for (const mode of ["light", "dark"] as const) {
    for (const m of materialReadability(entry, mode)) {
      if (READING_ROLES.has(m.role) && !m.readable) {
        fail(
          `surfaces.${m.role}.${mode} material is not readable: fallback contrast ${m.fallback.toFixed(2)} (needs 4.5), live ${m.live.toFixed(2)} at blur ${m.blur} (needs 4.5 or blur >= ${READABLE_BLUR})`,
        );
      }
    }
  }

  // 7b. A glass edge is a light hairline: composited over the glass face (worst of black and white
  // behind) it is never darker than the face.
  for (const mode of ["light", "dark"] as const) {
    for (const e of glassEdges(entry, mode)) {
      if (e.dark) {
        fail(
          `surfaces.${e.role}.${mode} glass edge is darker than its face: ${e.source} ${e.edge} over ${e.fill} (luminance ${e.delta.toFixed(3)}); use a light hairline such as GLASS_EDGE`,
        );
      }
    }
  }

  // 7c. A content divider (`line`) is visible but quiet: contrast over the page, a card, a popover
  // and the chrome face stays inside DIVIDER_BAND.
  for (const mode of ["light", "dark"] as const) {
    for (const d of dividerContrasts(entry, mode)) {
      if (d.ratio < DIVIDER_BAND.min || d.ratio > DIVIDER_BAND.max) {
        fail(
          `cssVars.${mode}.line over ${d.ground} is ${d.ratio.toFixed(2)}:1, outside the divider band ${DIVIDER_BAND.min} to ${DIVIDER_BAND.max}`,
        );
      }
    }
  }

  // 7. Materials: bounds, the no-GPU opacity floor of reading panels, and texture strength
  for (const role of SURFACE_ROLES) {
    const s = spec.surfaces[role];
    for (const mode of ["light", "dark"] as const) {
      const merged = { ...s, ...s[mode] };
      if (merged.material) {
        const label = materialLabel(merged.material);
        const at = `surfaces.${role}.${mode} material ${label}`;
        const resolved = resolveMaterial(merged.material, mode);
        if (typeof merged.material === "object") {
          const { backdrop, fallbackOpacity } = merged.material;
          const blur = backdrop?.blur;
          const saturate = backdrop?.saturate;
          if (blur !== undefined && (blur < 4 || blur > 60)) {
            fail(`${at} blur=${blur} outside [4, 60]`);
          }
          if (saturate !== undefined && (saturate < 0.8 || saturate > 2.5)) {
            fail(`${at} saturate=${saturate} outside [0.8, 2.5]`);
          }
          if (fallbackOpacity !== undefined) {
            const value =
              typeof fallbackOpacity === "number" ? fallbackOpacity : fallbackOpacity[mode];
            if (value < 0.55 || value > 1) {
              fail(`${at} fallbackOpacity=${value} outside [0.55, 1]`);
            }
          }
        }
        if (READING_ROLES.has(role)) {
          if (resolved.preset === "liquid-glass/clear") {
            fail(
              `${at} is liquid-glass clear; a reading panel needs the regular variant or another material`,
            );
          }
          if (resolved.fallbackOpacity < 0.75) {
            fail(
              `${at} fallbackOpacity=${resolved.fallbackOpacity} below 0.75; a reading panel must read without the GPU`,
            );
          }
        }
        if (resolved.grain && !(resolved.grain.amount > 0 && resolved.grain.amount <= 0.3)) {
          fail(`${at} grain.amount=${resolved.grain.amount} outside (0, 0.3]`);
        }
        if (resolved.backdrop === null && typeof merged.backdropFilter === "string") {
          fail(`${at} cannot carry a backdropFilter; a material without a backdrop does not blur`);
        }
        if (resolved.optics) {
          const optics = resolved.optics;
          // Optics refracts the backdrop around a translucent solid fill: a gradient or a material
          // that does not blur has nothing for it to sit on.
          if (Array.isArray(resolved.fill)) {
            fail(
              `${at} has optics and a gradient fill; optics runs only over a solid translucent fill`,
            );
          }
          if (resolved.backdrop === null) {
            fail(
              `${at} has optics and no backdrop; optics runs only over a blurred, translucent fill`,
            );
          }
          if (!(optics.bevel > 0)) fail(`${at} optics.bevel=${optics.bevel} must be positive`);
          if (!(optics.bend >= 0)) fail(`${at} optics.bend=${optics.bend} must not be negative`);
          if (!(optics.dispersion >= 0 && optics.dispersion <= 1)) {
            fail(`${at} optics.dispersion=${optics.dispersion} outside [0, 1]`);
          }
          if (!(optics.rim.width >= 0)) {
            fail(`${at} optics.rim.width=${optics.rim.width} must not be negative`);
          }
          for (const shine of [optics.rim.shine.light, optics.rim.shine.dark]) {
            if (!(shine >= 0 && shine <= 1)) fail(`${at} optics.rim.shine=${shine} outside [0, 1]`);
          }
        }
      }
      if (merged.texture) {
        const intensity = merged.texture.intensity;
        if (!(intensity === undefined || (intensity > 0 && intensity <= 1))) {
          fail(
            `surfaces.${role}.${mode} texture ${merged.texture.kind} intensity=${String(intensity)} outside (0, 1]`,
          );
        }
      }
    }
  }

  // 8. Chrome frames the page: its fill must differ from `background` in every appearance
  for (const mode of ["light", "dark"] as const) {
    const chrome = spec.surfaces.chrome;
    const merged = { ...chrome, ...chrome[mode] };
    const fill = layerColor(merged.background, entry, mode);
    const page = layerColor("background", entry, mode);
    if (!fill || !page) {
      fail(`surfaces.chrome.${mode} needs a resolvable background`);
    } else if (sameColour(fill, page)) {
      fail(
        `surfaces.chrome.${mode} background matches background; the frame must sit off the page`,
      );
    }
  }

  // 9. Lenses: refraction belongs to one layer over the page: the `glass` surface and a switch's or
  // slider's thumb. A lens anywhere else is a second layer inside a material, so it draws a tint
  // there; the theme states blur and tint instead (`docs/theme.md`).
  const controls = spec.controls;
  const lensAt = (role: SurfaceRole, mode: "light" | "dark"): boolean => {
    const layer = spec.surfaces[role];
    const merged = { ...layer, ...layer[mode] };
    return merged.material != null && isLens(resolveMaterial(merged.material, mode));
  };
  const faceSlots: readonly [string, unknown][] = [
    ["controls.button.selected.face", controls.button.selected.face],
    ["controls.button.secondary.face", controls.button.secondary.face],
    ["controls.button.outline.face", controls.button.outline.face],
    ["controls.choice.face", controls.choice.face],
    ["controls.choice.checked.face", controls.choice.checked.face],
    ["controls.choice.radioChecked.face", controls.choice.radioChecked.face],
    ["controls.switch.trackOffFace", controls.switch.trackOffFace],
    ["controls.switch.thumb.background", controls.switch.thumb.background],
    ["controls.switch.thumb.checkedBackground", controls.switch.thumb.checkedBackground],
    ["controls.track.face", controls.track.face],
    ["controls.slider.thumb.background", controls.slider.thumb.background],
    ["controls.slider.thumb.pressedBackground", controls.slider.thumb.pressedBackground],
    ["controls.tabs.track.face", controls.tabs.track.face],
    ["controls.toolbar.track.face", controls.toolbar.track.face],
  ];
  const thumbSlots = new Set([
    "controls.switch.thumb.background",
    "controls.switch.thumb.checkedBackground",
    "controls.slider.thumb.background",
    "controls.slider.thumb.pressedBackground",
  ]);
  for (const mode of ["light", "dark"] as const) {
    for (const role of SURFACE_ROLES) {
      if (role !== "glass" && lensAt(role, mode)) {
        fail(
          `surfaces.${role}.${mode} wears a lens; only surfaces.glass may refract (a second layer inside a material degrades to a tint)`,
        );
      }
    }
    for (const [path, expr] of faceSlots) {
      const role = faceRole(atMode(expr as ModeOrFlat<unknown>, mode));
      if (role && lensAt(role, mode) && !thumbSlots.has(path)) {
        fail(
          `${path}.${mode} wears the lens of surfaces.${role}; a lens is only for surfaces.glass and the switch and slider thumbs`,
        );
      }
    }
    const indicator = { ...controls.tabs.indicator, ...controls.tabs.indicator[mode] };
    if (indicator.material != null && isLens(resolveMaterial(indicator.material, mode))) {
      fail(
        `controls.tabs.indicator.${mode} wears a lens; the selected tab's plate is not a thumb, so it blurs and tints only`,
      );
    }
  }

  return failures;
}
