/**
 * Built-in WGSL surface and theme-switch shaders.
 *
 * Pure TypeScript and shader source: this file does not import `nsh`, so the CLI, Node and Bun
 * tests can read it. NSH supplies `nsh`, `uniforms`, `sample_content`, `sample_backdrop`,
 * `sample_from` and `sample_to` when it compiles a source.
 *
 * Four foundation materials draw here (`liquid-glass` reads the backdrop; `vibrancy`,
 * `fluent-acrylic` and `fluent-mica` draw one still frame and read nothing), beside the two
 * non-translucent textures. Drop shadows are never drawn here: they are CSS `boxShadow`. No shader
 * reads `nsh.time`.
 *
 * The liquid-glass bevel profile, dispersion and rim light descend from glisse (MIT, © Kelvin
 * Zhang) and the Liquid Glass reference kit (MIT). See NOTICE.
 */
import type { AnimatedNode, StyleProp, ViewStyle } from "nsh";

import { resolveFrameCorners } from "./corners";
import type { ResolvedMaterial } from "./materials";
import type {
  Mode,
  SurfaceSample,
  SurfaceTextureKind,
  SurfaceTextureSpec,
  ThemeSwitchKind,
} from "./schema";

const HASH = /* wgsl */ `
fn hash(p: vec2f) -> f32 {
  let q = bitcast<vec2u>(vec2i(floor(p)));
  var h = (q.x * 1597334677u) ^ (q.y * 3812015801u);
  h = h * 1664525u + 1013904223u;
  h = (h ^ (h >> 16u)) * 2246822519u;
  h = h ^ (h >> 13u);
  return f32(h >> 8u) / 16777216.0;
}`;

const NOISE = /* wgsl */ `${HASH}
fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2f(1.0, 0.0)), u.x),
    mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), u.x),
    u.y
  );
}`;

/** Rounded-box geometry shared by every shader that reads the frame's corner (`uniforms.corner`). */
const GEOMETRY = /* wgsl */ `
fn corner_radius(p: vec2f, half: vec2f, corners: vec4f) -> f32 {
  let cap = min(half.x, half.y);
  let stated = clamp(corners, vec4f(0.0), vec4f(cap));
  let r = select(stated, vec4f(cap), corners < vec4f(0.0));
  let top = select(r.x, r.y, p.x > 0.0);
  let bottom = select(r.w, r.z, p.x > 0.0);
  return select(top, bottom, p.y > 0.0);
}

fn sd_round_box(p: vec2f, half: vec2f, corners: vec4f) -> f32 {
  let rad = corner_radius(p, half, corners);
  let q = abs(p) - half + vec2f(rad);
  return length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - rad;
}

fn box_normal(p: vec2f, half: vec2f, corners: vec4f) -> vec2f {
  let rad = corner_radius(p, half, corners);
  let q = abs(p) - half + vec2f(rad);
  let outside = max(q, vec2f(0.0));
  let len = length(outside);
  let corner = q.x > 0.0 && q.y > 0.0 && len > 0.0001;
  let along_x = q.x >= q.y;
  let sx = select(-1.0, 1.0, p.x > 0.0);
  let sy = select(-1.0, 1.0, p.y > 0.0);
  let axis = select(vec2f(0.0, sy), vec2f(sx, 0.0), along_x);
  let curved = vec2f((outside.x / max(len, 0.0001)) * sx, (outside.y / max(len, 0.0001)) * sy);
  return select(axis, curved, corner);
}

`;

/** The kinds a built-in surface shader exists for: the four materials and the two textures. */
export type SurfaceShaderKind = NonNullable<ResolvedMaterial["program"]> | SurfaceTextureKind;

/**
 * Built-in surface shaders. Every source declares `fn shade(uv: vec2f) -> vec4f`. `maxSampleOffset`
 * is stated only by a shader whose reach is a constant; `liquid-glass` derives it from its optics.
 */
export const SURFACE_SHADERS: Record<
  SurfaceShaderKind,
  {
    readonly source: string;
    readonly defaultIntensity: number;
    readonly maxSampleOffset?: number;
    readonly sample: SurfaceSample;
    /** The shader reads the frame's corner radii in `uniforms.corner`. */
    readonly readsCorner?: boolean;
  }
> = {
  "liquid-glass": {
    defaultIntensity: 1,
    sample: "backdrop",
    readsCorner: true,
    source: /* wgsl */ `
struct Uniforms {
  bevel: f32,
  bend: f32,
  convexity: f32,
  zoom: f32,
  dispersion: f32,
  frost: f32,
  frostEdge: f32,
  saturation: f32,
  inner: f32,
  rimWidth: f32,
  rimShine: f32,
  fresnel: f32,
  caustic: f32,
  // 0 = bezel, 1 = radial.
  mode: f32,
  isDark: f32,
  // Dynamic: light let in by a press, and how clear the glass turns while it is held.
  pressLight: f32,
  clearMix: f32,
  // The frame's corner radii: top-left, top-right, bottom-right, bottom-left in points.
  corner: vec4f,
  // The semantic fill, straight alpha: transmitted over the refracted backdrop.
  tint: vec4f,
}
${GEOMETRY}

fn luma_of(c: vec3f) -> f32 {
  return dot(c, vec3f(0.2126, 0.7152, 0.0722));
}

// Twelve-tap Vogel disk (golden-angle spiral) avoids cross ghosting at larger frost radii.
fn frost12(uv: vec2f, r: vec2f) -> vec3f {
  var acc = vec3f(0.0);
  let golden = 2.39996323;
  for (var i = 0; i < 12; i = i + 1) {
    let fi = f32(i);
    let radius = sqrt((fi + 0.5) / 12.0);
    let angle = fi * golden;
    let tap_uv = uv + vec2f(cos(angle), sin(angle)) * radius * r;
    acc = acc + sample_backdrop(tap_uv).rgb;
  }
  return acc / 12.0;
}

fn shade(uv: vec2f) -> vec4f {
  let size = max(nsh.size, vec2f(1.0));
  let half = size * 0.5;
  let p = (uv - vec2f(0.5)) * size;
  let sd = sd_round_box(p, half, uniforms.corner);
  let inside = smoothstep(0.5, -0.5, sd);
  let nrm = box_normal(p, half, uniforms.corner);
  let depth = max(-sd, 0.0);
  // How far in from the edge, as a share of the bevel: 0 at the rim, 1 at the flat.
  let x = clamp(depth / max(uniforms.bevel, 0.001), 0.0, 1.0);

  // When held/dragged (clearMix -> 1), frost clears, tint thins, and refraction tightens.
  let eff_bend = uniforms.bend * (1.0 + uniforms.clearMix * 0.25);
  let eff_frost = uniforms.frost * (1.0 - uniforms.clearMix * 0.85);
  let eff_tint_a = uniforms.tint.a * (1.0 - uniforms.clearMix * 0.75);

  // Height field -> the offset each point reads from, in points.
  var offset = vec2f(0.0);
  if (uniforms.mode > 0.5) {
    // Radial: each point looks toward the centre, most near the rim.
    let r = clamp(length(p / half), 0.0, 1.0);
    offset = -p * (pow(r, 2.0 + 2.0 * uniforms.convexity) * eff_bend / max(min(half.x, half.y), 1.0));
  } else {
    // Bezel: glisse's profile, eased between linear and convex.
    let convex = 1.0 - sqrt((2.0 - x) * x);
    let linear = 1.0 - x;
    offset = -nrm * (mix(linear, convex, uniforms.convexity) * eff_bend) * inside;
  }
  let centre = uv + (p / max(uniforms.zoom, 0.001) - p) / size;

  // Dispersion: seven taps across the bend; a bend that barely splits reads once.
  let spread = offset * uniforms.dispersion;
  var lens: vec3f;
  if (length(spread) < 0.2) {
    lens = sample_backdrop(centre + offset / size).rgb;
  } else {
    let a = sample_backdrop(centre + (offset + spread) / size).rgb;
    let b = sample_backdrop(centre + (offset + spread * 0.6667) / size).rgb;
    let c = sample_backdrop(centre + (offset + spread * 0.3333) / size).rgb;
    let d = sample_backdrop(centre + offset / size).rgb;
    let e = sample_backdrop(centre + (offset - spread * 0.3333) / size).rgb;
    let f = sample_backdrop(centre + (offset - spread * 0.6667) / size).rgb;
    let g = sample_backdrop(centre + (offset - spread) / size).rgb;
    lens = vec3f(
      (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
      (b.g * 0.3333 + c.g * 0.6667 + d.g + e.g * 0.6667 + f.g * 0.3333) / 3.0,
      (e.b * 0.3333 + f.b * 0.6667 + g.b) * 0.5
    );
  }

  // Frost: wider at the rim than in the middle.
  let frost_r = eff_frost * mix(uniforms.frostEdge, 1.0, x);
  if (frost_r > 0.05) {
    let blurred = frost12(centre + offset / size, vec2f(frost_r) / size);
    lens = mix(lens, blurred, clamp(frost_r * 0.45, 0.0, 0.92));
  }

  // What shows through is more vivid, then tinted by the glass's own colour.
  let lum = luma_of(lens);
  var col = clamp(mix(vec3f(lum), lens, uniforms.saturation), vec3f(0.0), vec3f(1.0));
  col = mix(col, uniforms.tint.rgb, eff_tint_a);

  // Inner volume: top light, bottom shade, and a soft band along the bevel.
  let dark = uniforms.isDark;
  let lit_top = smoothstep(0.6, 0.0, uv.y);
  let shade_bottom = smoothstep(0.55, 1.0, uv.y);
  let band = 1.0 - smoothstep(0.0, max(uniforms.bevel * 1.5, 1.0), depth);
  col = col + vec3f(1.0) * lit_top * uniforms.inner * mix(0.10, 0.06, dark);
  col = col - vec3f(1.0) * shade_bottom * uniforms.inner * mix(0.10, 0.16, dark);
  col = col + vec3f(1.0) * band * clamp(-nrm.y * 0.5 + 0.5, 0.0, 1.0) * uniforms.inner * 0.08;

  // Studio rim: soft bevel band plus a 1.5pt anti-aliased specular lip.
  let towards = normalize(vec2f(-0.6, -0.8));
  let key = clamp(dot(nrm, towards), 0.0, 1.0);
  let echo = clamp(dot(nrm, -towards), 0.0, 1.0);
  let rim_band = (1.0 - smoothstep(0.0, max(uniforms.rimWidth, 0.001), depth)) * inside;
  let rim_light = rim_band * (key + echo * 0.45) * uniforms.rimShine * 0.35;
  let sharp_lip = (1.0 - smoothstep(0.0, 1.6, depth)) * inside * (0.35 + 0.65 * (key + echo * 0.5)) * uniforms.rimShine;
  col = col + vec3f(rim_light + sharp_lip);
  // Fresnel: a soft glow that gathers on the lit side of the bevel.
  let fres = pow(1.0 - x, 3.0) * key * uniforms.fresnel * 0.25;
  col = col + vec3f(fres);
  // Caustic: warm light pooling along the bottom edge.
  let pool = smoothstep(0.8, 1.0, uv.y) * (1.0 - smoothstep(0.0, max(uniforms.bevel * 2.0, 1.0), depth));
  col = col + vec3f(1.0, 0.85, 0.6) * pool * uniforms.caustic * 0.2;

  // A press lets light in.
  let radial = 1.0 - clamp(length((uv - vec2f(0.5)) * 2.0) * 0.5, 0.0, 1.0);
  col = mix(col, vec3f(1.0), uniforms.pressLight * 0.22 * radial);

  return vec4f(clamp(col, vec3f(0.0), vec3f(1.0)), inside);
}`,
  },
  vibrancy: {
    defaultIntensity: 1,
    sample: "none",
    readsCorner: true,
    maxSampleOffset: 0,
    // The blur and tint live on the host layer; this is the optical top edge and a micro bevel.
    source: /* wgsl */ `${HASH}
struct Uniforms {
  dither: f32,
  edge: f32,
  isDark: f32,
  pressLight: f32,
  corner: vec4f,
}
${GEOMETRY}

fn shade(uv: vec2f) -> vec4f {
  let size = max(nsh.size, vec2f(1.0));
  let p = (uv - vec2f(0.5)) * size;
  let sd = sd_round_box(p, size * 0.5, uniforms.corner);
  let inside = smoothstep(0.5, -0.5, sd);
  let nrm = box_normal(p, size * 0.5, uniforms.corner);
  let depth = max(-sd, 0.0);
  let top = clamp(-nrm.y * 0.5 + 0.5, 0.0, 1.0);
  // A one-point anti-aliased line along the top of the rim, and a wider soft bevel under it.
  let line = (1.0 - smoothstep(0.0, 1.0, depth)) * top * inside;
  let bevel = (1.0 - smoothstep(0.0, 3.0, depth)) * top * inside;
  let light_a = clamp((line * 0.5 + bevel * 0.12) * uniforms.edge * mix(1.0, 0.6, uniforms.isDark), 0.0, 1.0);
  let radial = 1.0 - clamp(length((uv - vec2f(0.5)) * 2.0) * 0.5, 0.0, 1.0);
  let press_a = uniforms.pressLight * 0.12 * radial * inside;
  let white_a = clamp(light_a + press_a * (1.0 - light_a), 0.0, 1.0);
  // Dither breaks the banding a smooth blur leaves.
  let n = hash(uv * size * max(nsh.scale, 1.0)) - 0.5;
  let dither_a = abs(n) * uniforms.dither * (2.0 / 255.0) * inside;
  let dither_rgb = select(0.0, 1.0, n > 0.0);
  let total_a = clamp(white_a + dither_a * (1.0 - white_a), 0.0, 1.0);
  let rgb = select(vec3f(0.0), mix(vec3f(dither_rgb) * dither_a, vec3f(1.0), white_a) / total_a, total_a > 0.001);
  return vec4f(clamp(rgb, vec3f(0.0), vec3f(1.0)), total_a);
}`,
  },
  "fluent-acrylic": {
    defaultIntensity: 1,
    sample: "none",
    readsCorner: true,
    maxSampleOffset: 0,
    // Frosted grain on physical pixels, a luminosity wash and a one-point top highlight; the blur
    // and tint live on the host layer.
    source: /* wgsl */ `${HASH}
struct Uniforms {
  noise: f32,
  luminosity: f32,
  isDark: f32,
  corner: vec4f,
}
${GEOMETRY}

fn shade(uv: vec2f) -> vec4f {
  let size = max(nsh.size, vec2f(1.0));
  let scale = max(nsh.scale, 1.0);
  let p = (uv - vec2f(0.5)) * size;
  let sd = sd_round_box(p, size * 0.5, uniforms.corner);
  let inside = smoothstep(0.5, -0.5, sd);
  let depth = max(-sd, 0.0);
  // Whole physical pixels: the grain does not shimmer between pixel boundaries.
  let grain = hash(floor(uv * size * scale)) - 0.5;
  let grain_rgb = select(0.0, 1.0, grain > 0.0);
  let grain_a = clamp(abs(grain) * uniforms.noise * 1.6, 0.0, 1.0) * inside;
  let wash_a = clamp(uniforms.luminosity * 0.06, 0.0, 1.0) * inside;
  let wash_rgb = mix(1.0, 0.0, uniforms.isDark);
  let top_a = clamp((1.0 - smoothstep(0.0, 1.0, depth)) * smoothstep(0.5, 0.0, uv.y) * 0.18, 0.0, 1.0) * inside;
  let under_a = clamp(wash_a + grain_a * (1.0 - wash_a), 0.0, 1.0);
  let under_rgb = select(vec3f(0.0), (vec3f(wash_rgb) * wash_a * (1.0 - grain_a) + vec3f(grain_rgb) * grain_a) / under_a, under_a > 0.001);
  let total_a = clamp(top_a + under_a * (1.0 - top_a), 0.0, 1.0);
  let rgb = select(vec3f(0.0), mix(under_rgb * under_a, vec3f(1.0), top_a) / total_a, total_a > 0.001);
  return vec4f(clamp(rgb, vec3f(0.0), vec3f(1.0)), total_a);
}`,
  },
  "fluent-mica": {
    defaultIntensity: 1,
    sample: "none",
    readsCorner: false,
    maxSampleOffset: 0,
    // Mica is the wallpaper's brand wash: two soft ellipses of the accent over a flat base. It reads
    // nothing and draws one still frame.
    source: /* wgsl */ `${HASH}
struct Uniforms {
  baseColor: vec4f,
  accentColor: vec4f,
  tintStrength: f32,
}

fn glow(uv: vec2f, centre: vec2f, radius: vec2f) -> f32 {
  let d = length((uv - centre) / radius);
  return 1.0 - smoothstep(0.0, 1.0, d);
}

fn shade(uv: vec2f) -> vec4f {
  let size = max(nsh.size, vec2f(1.0));
  let aspect = size.x / size.y;
  let q = vec2f(uv.x * aspect, uv.y);
  let tl = glow(q, vec2f(0.15 * aspect, 0.1), vec2f(0.7 * aspect, 0.6));
  let br = glow(q, vec2f(0.9 * aspect, 0.95), vec2f(0.6 * aspect, 0.5));
  let wash = clamp((tl + br * 0.6) * uniforms.tintStrength * 0.30, 0.0, 1.0);
  var rgb = mix(uniforms.baseColor.rgb, uniforms.accentColor.rgb, wash * uniforms.accentColor.a);
  // Dither of plus or minus 0.6/255 breaks the banding of a long soft gradient.
  let n = hash(uv * size * max(nsh.scale, 1.0)) - 0.5;
  rgb = rgb + vec3f(n * 1.2 / 255.0);
  return vec4f(clamp(rgb, vec3f(0.0), vec3f(1.0)), uniforms.baseColor.a);
}`,
  },
  "specular-rim": {
    defaultIntensity: 0.4,
    sample: "none",
    maxSampleOffset: 0,
    source: /* wgsl */ `
struct Uniforms { intensity: f32 }
fn shade(uv: vec2f) -> vec4f {
  let top = smoothstep(0.22, 0.0, uv.y);
  let edge = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
  let rim = smoothstep(0.06, 0.0, edge);
  let bottom = smoothstep(0.76, 1.0, uv.y);

  let light_a = clamp((top * 0.32 + rim * 0.28) * uniforms.intensity, 0.0, 1.0);
  let dark_a = clamp(bottom * uniforms.intensity * 0.22, 0.0, 1.0);
  let total_a = clamp(dark_a + light_a * (1.0 - dark_a), 0.0, 1.0);
  let rgb = select(vec3f(0.0), vec3f(light_a / total_a), total_a > 0.001);
  return vec4f(clamp(rgb, vec3f(0.0), vec3f(1.0)), total_a);
}`,
  },
  "paper-grain": {
    defaultIntensity: 0.03,
    sample: "none",
    maxSampleOffset: 0,
    source: /* wgsl */ `${NOISE}
struct Uniforms { intensity: f32 }
fn shade(uv: vec2f) -> vec4f {
  let p = uv * nsh.size * max(nsh.scale, 1.0);
  let low = noise(p / 42.0);
  let high = noise(p / 3.5);
  let grain = (low - 0.5) * 0.65 + (high - 0.5) * 0.35;
  let warm_rgb = vec3f(0.88, 0.82, 0.72);
  let warm_a = clamp(uniforms.intensity * 0.65, 0.0, 1.0);
  let grain_rgb = select(vec3f(0.25, 0.22, 0.18), vec3f(1.0), grain > 0.0);
  let grain_a = clamp(abs(grain) * uniforms.intensity * 1.4, 0.0, 1.0);
  let total_a = clamp(warm_a + grain_a * (1.0 - warm_a), 0.0, 1.0);
  let rgb = select(vec3f(0.0), (warm_rgb * warm_a * (1.0 - grain_a) + grain_rgb * grain_a) / total_a, total_a > 0.001);
  return vec4f(clamp(rgb, vec3f(0.0), vec3f(1.0)), total_a);
}`,
  },
};

/**
 * Theme-switch shaders for the kinds that are not a plain fade.
 * Every source defines `fn shade(uv: vec2f) -> vec4f` and reads `nsh.progress`, `sample_from` and `sample_to`.
 */
export const TRANSITION_SHADERS: Record<
  Exclude<ThemeSwitchKind, "none" | "fade">,
  { readonly source: string }
> = {
  dissolve: {
    source: /* wgsl */ `${HASH}
fn shade(uv: vec2f) -> vec4f {
  let n = hash(uv * nsh.size * max(nsh.scale, 1.0));
  let edge = mix(-0.06, 1.06, nsh.progress);
  let t = 1.0 - smoothstep(edge - 0.06, edge + 0.06, n);
  return mix(sample_from(uv), sample_to(uv), t);
}`,
  },
  "radial-wipe": {
    source: /* wgsl */ `
fn shade(uv: vec2f) -> vec4f {
  let aspect = nsh.size.x / max(nsh.size.y, 1.0);
  let p = (uv - vec2f(0.5)) * vec2f(aspect, 1.0);
  let d = length(p);
  let max_d = length(vec2f(aspect * 0.5, 0.5));
  let reach = mix(-0.12, max_d, nsh.progress);
  let t = 1.0 - smoothstep(reach, reach + 0.12, d);
  return mix(sample_from(uv), sample_to(uv), t);
}`,
  },
};

/** A four-component uniform: `vec4f` in WGSL. */
export type Vec4 = readonly [number, number, number, number];

/** The uniforms a built-in surface shader reads: numbers and `vec4f` tuples by struct field name. */
export type SurfaceUniforms = { readonly [field: string]: number | Vec4 };

/** Surface uniforms with reactive `AnimatedNode` values overlaid at render time (`pressLight`, `clearMix`). */
export type DynamicSurfaceUniforms = { readonly [field: string]: number | Vec4 | AnimatedNode };

/** A surface shader ready to hand to a surface renderer (`SurfaceFrame` in `lib/surface`). */
export interface ResolvedSurfaceEffect {
  readonly kind: SurfaceShaderKind;
  /** WGSL source (`fn shade`). */
  readonly source: string;
  /** Uniforms the source's `struct Uniforms` reads. */
  readonly uniforms: SurfaceUniforms;
  /** How far, in points, samples may reach outside the view. */
  readonly maxSampleOffset: number;
  /** What the shader reads: its children, what is behind the view, or nothing. */
  readonly sample: SurfaceSample;
  /** The shader reads the frame's corner (`uniforms.corner`); `frameUniforms` fills it in. */
  readonly frameCorner: boolean;
}

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

/** sRGB-encoded component from a linear one. */
const encode = (c: number): number =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

function oklabToRgb(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [clamp01(encode(r)), clamp01(encode(g)), clamp01(encode(bl))];
}

/** One channel or alpha token: `50%`, `0.5`, or (for 0–255 channels) `128`. */
function component(token: string, scale: number): number {
  const t = token.trim();
  return t.endsWith("%") ? (Number.parseFloat(t) / 100) * scale : Number.parseFloat(t);
}

/** Split top-level comma-separated arguments inside `color-mix(...)` without splitting nested `rgb(...)` / `oklch(...)`. */
function splitTopLevelCommas(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    else if (ch === "," && depth === 0) {
      parts.push(input.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(input.slice(start).trim());
  return parts;
}

function parseColorMixStop(stop: string): { color: string; pct: number | null } {
  const match = /^(.+?)\s+([0-9.]+)%$/.exec(stop.trim());
  if (!match) return { color: stop.trim(), pct: null };
  const pct = Number.parseFloat(match[2]!);
  return Number.isFinite(pct)
    ? { color: match[1]!.trim(), pct }
    : { color: stop.trim(), pct: null };
}

/**
 * Parse a CSS color into straight 0–1 RGBA, in pure TypeScript (no `nsh`, no DOM). Reads `#rgb`,
 * `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`/`rgba()`, `hsl()`/`hsla()`, `oklch()`, `oklab()`,
 * `color-mix()`, and `transparent`, with comma or space syntax. A color that states no alpha takes
 * `fallbackAlpha`; one that cannot be read is black at `fallbackAlpha`.
 */
export function parseCssColorToRgba(css: string, fallbackAlpha = 1): Vec4 {
  const s = css.trim().toLowerCase();
  const black: Vec4 = [0, 0, 0, fallbackAlpha];
  if (s === "transparent") return [0, 0, 0, 0];
  if (s.startsWith("color-mix(") && s.endsWith(")")) {
    const inner = s.slice("color-mix(".length, -1);
    const args = splitTopLevelCommas(inner);
    if (args.length === 3) {
      const a = parseColorMixStop(args[1]!);
      const b = parseColorMixStop(args[2]!);
      const p1 = a.pct ?? (b.pct === null ? 50 : Math.max(0, 100 - b.pct));
      const p2 = b.pct ?? (a.pct === null ? 50 : Math.max(0, 100 - a.pct));
      const sum = p1 + p2;
      if (sum <= 0) return [0, 0, 0, 0];
      const w1 = p1 / sum;
      const w2 = p2 / sum;
      const alphaScale = Math.min(1, sum / 100);
      const c1 = parseCssColorToRgba(a.color, 1);
      const c2 = parseCssColorToRgba(b.color, 1);
      const outA = (c1[3] * w1 + c2[3] * w2) * alphaScale;
      if (outA <= 0.0001) return [0, 0, 0, 0];
      const r = ((c1[0] * c1[3] * w1 + c2[0] * c2[3] * w2) * alphaScale) / outA;
      const g = ((c1[1] * c1[3] * w1 + c2[1] * c2[3] * w2) * alphaScale) / outA;
      const bl = ((c1[2] * c1[3] * w1 + c2[2] * c2[3] * w2) * alphaScale) / outA;
      return [clamp01(r), clamp01(g), clamp01(bl), clamp01(outA)];
    }
  }
  if (s.startsWith("#")) {
    const hex = s.slice(1);
    if (!/^[0-9a-f]+$/.test(hex) || ![3, 4, 6, 8].includes(hex.length)) return black;
    const full = hex.length <= 4 ? hex.replace(/./g, (c) => c + c) : hex;
    const n = (i: number) => Number.parseInt(full.slice(i, i + 2), 16) / 255;
    return [n(0), n(2), n(4), full.length === 8 ? n(6) : fallbackAlpha];
  }
  const m = /^([a-z]+)\(([^)]*)\)$/.exec(s);
  if (!m) return black;
  const parts = m[2]!
    .replace(/\//g, " / ")
    .split(/[\s,]+/)
    .filter(Boolean);
  const slash = parts.indexOf("/");
  const colorParts = slash === -1 ? parts : parts.slice(0, slash);
  const alphaToken =
    slash === -1 ? (colorParts.length === 4 ? colorParts[3] : undefined) : parts[slash + 1];
  const alpha = alphaToken === undefined ? fallbackAlpha : clamp01(component(alphaToken, 1));
  const v = colorParts.slice(0, 3);
  if (v.length < 3 || v.some((t) => Number.isNaN(Number.parseFloat(t)))) return black;
  switch (m[1]) {
    case "rgb":
    case "rgba":
      return [
        clamp01(component(v[0]!, 255) / 255),
        clamp01(component(v[1]!, 255) / 255),
        clamp01(component(v[2]!, 255) / 255),
        alpha,
      ];
    case "hsl":
    case "hsla": {
      const [r, g, b] = hslToRgb(
        ((Number.parseFloat(v[0]!) % 360) + 360) % 360,
        clamp01(component(v[1]!, 1) / (v[1]!.endsWith("%") ? 1 : 100)),
        clamp01(component(v[2]!, 1) / (v[2]!.endsWith("%") ? 1 : 100)),
      );
      return [r, g, b, alpha];
    }
    case "oklab": {
      const [r, g, b] = oklabToRgb(
        component(v[0]!, 1),
        component(v[1]!, 0.4),
        component(v[2]!, 0.4),
      );
      return [r, g, b, alpha];
    }
    case "oklch": {
      const hue = (Number.parseFloat(v[2]!) * Math.PI) / 180;
      const chroma = component(v[1]!, 0.4);
      const [r, g, b] = oklabToRgb(
        component(v[0]!, 1),
        chroma * Math.cos(hue),
        chroma * Math.sin(hue),
      );
      return [r, g, b, alpha];
    }
    default:
      return black;
  }
}

/**
 * Resolve a texture spec to shader source and uniforms, or `null` when unset. A custom `wgsl`
 * states its own sample budget (default `0`).
 */
export function resolveSurfaceEffect(
  spec: SurfaceTextureSpec | null | undefined,
): ResolvedSurfaceEffect | null {
  if (spec == null) return null;
  const built = SURFACE_SHADERS[spec.kind];
  const isCustom = spec.wgsl !== undefined;
  return {
    kind: spec.kind,
    source: spec.wgsl ?? built.source,
    uniforms: { intensity: spec.intensity ?? built.defaultIntensity },
    maxSampleOffset: isCustom ? (spec.maxSampleOffset ?? 0) : (built.maxSampleOffset ?? 0),
    sample: spec.sample ?? built.sample,
    frameCorner: false,
  };
}

/** What a material shader needs beyond the material itself: the colors it mixes in. */
export interface MaterialEffectColors {
  /** The layer's semantic fill, alpha already `tintAlpha`. `liquid-glass` transmits it, `fluent-mica` is based on it. */
  readonly tint: Vec4;
  /** The brand accent `fluent-mica` washes with. */
  readonly accent?: Vec4;
}

/**
 * The built-in shader of a resolved material for one appearance. `calm` is the reduced-motion tier:
 * the static frame stays, and a `liquid-glass` bend, dispersion and zoom go to nothing.
 */
export function resolveMaterialEffect(
  material: ResolvedMaterial,
  mode: Mode,
  colors: MaterialEffectColors,
  calm = false,
): ResolvedSurfaceEffect {
  const program = material.program;
  if (program === null) throw new Error("A material without a shader program has no GPU effect");
  const built = SURFACE_SHADERS[program];
  const isDark = mode === "dark" ? 1 : 0;
  const base = {
    kind: program,
    source: built.source,
    sample: built.sample,
    frameCorner: built.readsCorner === true,
  } as const;
  switch (program) {
    case "liquid-glass": {
      const o = material.optics!;
      const bend = calm ? 0 : o.bend;
      const dispersion = calm ? 0 : o.dispersion;
      const zoom = calm ? 1 : o.zoom;
      return {
        ...base,
        uniforms: {
          bevel: o.bevel,
          bend,
          convexity: o.convexity,
          zoom,
          dispersion,
          frost: o.frost,
          frostEdge: o.frostEdge,
          saturation: o.saturation,
          inner: o.inner,
          rimWidth: o.rim.width,
          rimShine: o.rim.shine[mode],
          fresnel: o.fresnel,
          caustic: o.caustic,
          mode: o.mode === "radial" ? 1 : 0,
          isDark,
          pressLight: 0,
          clearMix: 0,
          corner: [0, 0, 0, 0],
          tint: colors.tint,
        },
        maxSampleOffset:
          Math.ceil(bend * (1 + dispersion)) +
          Math.ceil(o.frost * Math.max(o.frostEdge, 1)) +
          (zoom === 1 ? 0 : 24),
      };
    }
    case "vibrancy":
      return {
        ...base,
        uniforms: {
          dither: material.grain?.amount ?? 0,
          edge: 1,
          isDark,
          pressLight: 0,
          corner: [0, 0, 0, 0],
        },
        maxSampleOffset: 0,
      };
    case "fluent-acrylic":
      return {
        ...base,
        uniforms: {
          noise: material.grain?.amount ?? 0,
          luminosity: material.shader?.luminosity ?? 0.5,
          isDark,
          corner: [0, 0, 0, 0],
        },
        maxSampleOffset: 0,
      };
    case "fluent-mica":
      return {
        ...base,
        uniforms: {
          baseColor: colors.tint,
          accentColor: colors.accent ?? [0, 0, 0, 0],
          tintStrength: material.shader?.tintStrength ?? 0.6,
        },
        maxSampleOffset: 0,
      };
  }
}

/**
 * The uniforms a frame hands its shader: the effect's own, the radii the frame draws when the
 * shader reads its corner, and `extraUniforms` — the dynamic ones a press moves (`pressLight`,
 * `clearMix`) — on top.
 */
export function frameUniforms(
  effect: ResolvedSurfaceEffect,
  style: StyleProp<ViewStyle> | undefined,
  extraUniforms?: DynamicSurfaceUniforms,
): DynamicSurfaceUniforms {
  const withCorner: DynamicSurfaceUniforms = effect.frameCorner
    ? { ...effect.uniforms, corner: resolveFrameCorners(style) }
    : effect.uniforms;
  return extraUniforms ? { ...withCorner, ...extraUniforms } : withCorner;
}

/** WGSL for a theme-switch kind, or `null` for `"none"` and `"fade"`. */
export function resolveTransitionShader(kind: ThemeSwitchKind): string | null {
  switch (kind) {
    case "none":
    case "fade":
      return null;
    case "dissolve":
    case "radial-wipe":
      return TRANSITION_SHADERS[kind].source;
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}
