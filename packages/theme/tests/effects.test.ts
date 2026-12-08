import { describe, expect, test } from "bun:test";

import { CAPSULE_RADIUS, resolveFrameCorners } from "../corners";
import {
  frameUniforms,
  parseCssColorToRgba,
  resolveMaterialEffect,
  resolveSurfaceEffect,
  resolveTransitionShader,
  SURFACE_SHADERS,
  TRANSITION_SHADERS,
  type SurfaceShaderKind,
  type Vec4,
} from "../effects";
import { resolveMaterial } from "../materials";

const COLORS = { tint: [1, 1, 1, 0.25] as Vec4, accent: [0, 0.4, 1, 1] as Vec4 };

const SURFACE_KINDS: readonly SurfaceShaderKind[] = [
  "liquid-glass",
  "vibrancy",
  "fluent-acrylic",
  "fluent-mica",
  "specular-rim",
  "paper-grain",
];

describe("built-in surface and transition shaders", () => {
  test("every surface shader declares Uniforms and shade, and samples the pictures it needs", () => {
    for (const kind of SURFACE_KINDS) {
      const shader = SURFACE_SHADERS[kind];
      expect(shader.source, kind).toContain("struct Uniforms");
      expect(shader.source, kind).toContain("fn shade(uv: vec2f) -> vec4f");
      expect(shader.source, kind).not.toContain("sample_content");
      // Only a shader that asks for the backdrop reads it, and none reads the clock.
      expect(shader.source.includes("sample_backdrop"), kind).toBe(kind === "liquid-glass");
      expect(shader.sample, kind).toBe(kind === "liquid-glass" ? "backdrop" : "none");
      expect(shader.source, kind).not.toContain("nsh.time");
    }
    const liquid = SURFACE_SHADERS["liquid-glass"].source;
    expect(liquid).toContain("nsh.size");
    expect(liquid).toContain("sd_round_box");
    for (const uniform of [
      "bevel",
      "bend",
      "convexity",
      "zoom",
      "dispersion",
      "frost",
      "saturation",
      "tint",
      "rimWidth",
      "rimShine",
      "pressLight",
      "corner",
    ]) {
      expect(liquid).toContain(`uniforms.${uniform}`);
    }
    // The corner comes from the frame, not from a guess at the size.
    expect(SURFACE_SHADERS["liquid-glass"].readsCorner).toBe(true);
    expect(SURFACE_SHADERS["fluent-mica"].readsCorner).toBeFalsy();
    expect(SURFACE_SHADERS["specular-rim"].defaultIntensity).toBe(0.4);
    expect(SURFACE_SHADERS["specular-rim"].maxSampleOffset).toBe(0);
    expect(SURFACE_SHADERS["paper-grain"].defaultIntensity).toBe(0.03);
    expect(SURFACE_SHADERS["paper-grain"].maxSampleOffset).toBe(0);
  });

  test("dissolve and radial-wipe read progress and both sides, and clamp endpoints cleanly", () => {
    for (const kind of ["dissolve", "radial-wipe"] as const) {
      const source = TRANSITION_SHADERS[kind].source;
      expect(source, kind).toContain("fn shade(uv: vec2f) -> vec4f");
      expect(source, kind).toContain("nsh.progress");
      expect(source, kind).toContain("sample_from");
      expect(source, kind).toContain("sample_to");
    }

    const dissolve = TRANSITION_SHADERS.dissolve.source;
    expect(dissolve).toContain("let edge = mix(-0.06, 1.06, nsh.progress);");
    expect(dissolve).toContain("smoothstep(edge - 0.06, edge + 0.06, n)");

    const radial = TRANSITION_SHADERS["radial-wipe"].source;
    expect(radial).toContain("let max_d = length(vec2f(aspect * 0.5, 0.5));");
    expect(radial).toContain("let reach = mix(-0.12, max_d, nsh.progress);");
    expect(radial).toContain("smoothstep(reach, reach + 0.12, d)");

    // Mathematical endpoint verification matching the WGSL formulas across arbitrary aspect ratios.
    const smoothstep = (e0: number, e1: number, x: number) => {
      const u = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1);
      return u * u * (3 - 2 * u);
    };
    const mix = (a: number, b: number, p: number) => a + (b - a) * p;

    for (const n of [0, 0.5, 1]) {
      const e0 = mix(-0.06, 1.06, 0);
      expect(1 - smoothstep(e0 - 0.06, e0 + 0.06, n)).toBe(0);
      const e1 = mix(-0.06, 1.06, 1);
      expect(1 - smoothstep(e1 - 0.06, e1 + 0.06, n)).toBe(1);
    }

    for (const aspect of [0.5, 1, 16 / 9, 21 / 9, 4]) {
      const maxD = Math.hypot(aspect * 0.5, 0.5);
      const r0 = mix(-0.12, maxD, 0);
      expect(1 - smoothstep(r0, r0 + 0.12, 0)).toBe(0);
      const r1 = mix(-0.12, maxD, 1);
      expect(1 - smoothstep(r1, r1 + 0.12, maxD)).toBe(1);
    }
  });

  test("resolveSurfaceEffect applies defaults, overrides and wgsl, and treats null as absent", () => {
    expect(resolveSurfaceEffect(null)).toBeNull();
    expect(resolveSurfaceEffect(undefined)).toBeNull();

    expect(resolveSurfaceEffect({ kind: "paper-grain" })).toEqual({
      kind: "paper-grain",
      source: SURFACE_SHADERS["paper-grain"].source,
      uniforms: { intensity: 0.03 },
      maxSampleOffset: 0,
      sample: "none",
      frameCorner: false,
    });
    expect(resolveSurfaceEffect({ kind: "specular-rim", intensity: 0.6 })?.uniforms).toEqual({
      intensity: 0.6,
    });

    const wgsl = "fn shade(uv: vec2f) -> vec4f { return sample_content(uv); }";
    expect(resolveSurfaceEffect({ kind: "specular-rim", wgsl, sample: "content" })).toEqual({
      kind: "specular-rim",
      source: wgsl,
      uniforms: { intensity: 0.4 },
      maxSampleOffset: 0,
      sample: "content",
      frameCorner: false,
    });
    // A custom wgsl states its own budget; a built-in shader ignores one.
    expect(
      resolveSurfaceEffect({ kind: "specular-rim", wgsl, maxSampleOffset: 10 })?.maxSampleOffset,
    ).toBe(10);
    expect(
      resolveSurfaceEffect({ kind: "specular-rim", maxSampleOffset: 10 })?.maxSampleOffset,
    ).toBe(0);
  });

  test("a material's shader carries its preset, per appearance, with the tint it mixes in", () => {
    const glass = resolveMaterialEffect(
      resolveMaterial("liquid-glass/regular", "dark"),
      "dark",
      COLORS,
    );
    expect(glass).toMatchObject({
      kind: "liquid-glass",
      sample: "backdrop",
      frameCorner: true,
      uniforms: {
        bend: 20,
        dispersion: 0.32,
        zoom: 1.03,
        rimShine: 0.52,
        isDark: 1,
        tint: COLORS.tint,
      },
    });
    // Bend 20 + dispersion 32% (ceil 27), frost 5.5 x 1.5 (ceil 9), and 24 for the zoom.
    expect(glass.maxSampleOffset).toBe(27 + 9 + 24);

    const vibrancy = resolveMaterialEffect(
      resolveMaterial("vibrancy/regular", "light"),
      "light",
      COLORS,
    );
    expect(vibrancy).toMatchObject({ kind: "vibrancy", sample: "none", maxSampleOffset: 0 });
    expect(vibrancy.uniforms).toMatchObject({ dither: 0.5, isDark: 0, pressLight: 0 });

    const acrylic = resolveMaterialEffect(
      resolveMaterial({ preset: "fluent-acrylic/regular", grain: { amount: 0.05 } }, "light"),
      "light",
      COLORS,
    );
    expect(acrylic.uniforms).toMatchObject({ noise: 0.05, luminosity: 0.5 });

    const mica = resolveMaterialEffect(
      resolveMaterial("fluent-mica/alt", "light"),
      "light",
      COLORS,
    );
    expect(mica.uniforms).toMatchObject({
      baseColor: COLORS.tint,
      accentColor: COLORS.accent,
      tintStrength: 0.4,
    });
  });

  test("reduced motion keeps the glass but stills its bend, dispersion and zoom", () => {
    const calm = resolveMaterialEffect(
      resolveMaterial("liquid-glass/regular", "light"),
      "light",
      COLORS,
      true,
    );
    expect(calm.uniforms).toMatchObject({ bend: 0, dispersion: 0, zoom: 1, frost: 5.5 });
    expect(calm.maxSampleOffset).toBe(9);
  });

  test("optics stated by a spec override the preset", () => {
    const effect = resolveMaterialEffect(
      resolveMaterial(
        {
          preset: "liquid-glass/regular",
          optics: { bend: 12, dispersion: 0.25, rim: { width: 2 } },
        },
        "light",
      ),
      "light",
      COLORS,
    );
    expect(effect.uniforms).toMatchObject({
      bend: 12,
      dispersion: 0.25,
      rimWidth: 2,
      rimShine: 0.72,
    });
  });

  test("a frame's corner reaches the shader as its radii, or as the capsule sentinel", () => {
    const glass = resolveMaterialEffect(
      resolveMaterial("liquid-glass/regular", "light"),
      "light",
      COLORS,
    );
    const corner = (style: Parameters<typeof resolveFrameCorners>[0]) =>
      frameUniforms(glass, style).corner;

    // A flat radius is every corner.
    expect(corner({ borderRadius: 12 })).toEqual([12, 12, 12, 12]);
    // A per-corner value beats the flat one; the corners it does not name keep it.
    expect(
      corner({
        borderRadius: 6,
        borderTopLeftRadius: 26,
        borderBottomRightRadius: 0,
      }),
    ).toEqual([26, 6, 0, 6]);
    // Nested styles are read in order, a later one winning (including flat overriding per-corner).
    expect(corner([{ borderRadius: 6 }, { borderTopRightRadius: 12 }])).toEqual([6, 12, 6, 6]);
    expect(corner([{ borderTopLeftRadius: 20 }, { borderRadius: 8 }])).toEqual([8, 8, 8, 8]);
    expect(
      corner([{ borderTopLeftRadius: 20 }, { borderRadius: 8, borderBottomRightRadius: 4 }]),
    ).toEqual([8, 8, 4, 8]);
    // A capsule crosses as the sentinel; the shader takes half the frame's shorter side.
    expect(corner({ borderRadius: CAPSULE_RADIUS })).toEqual([-1, -1, -1, -1]);
    expect(corner({ borderRadius: 12, borderTopLeftRadius: CAPSULE_RADIUS })).toEqual([
      -1, 12, 12, 12,
    ]);
    expect(corner(undefined)).toEqual([0, 0, 0, 0]);
    expect(resolveFrameCorners({ borderRadius: -4 })).toEqual([0, 0, 0, 0]);
    // Non-finite radii fall back to 0 rather than NaN or triggering capsule sentinel.
    expect(resolveFrameCorners({ borderRadius: Number.NaN })).toEqual([0, 0, 0, 0]);
    expect(resolveFrameCorners({ borderRadius: Number.POSITIVE_INFINITY })).toEqual([0, 0, 0, 0]);
    expect(resolveFrameCorners({ borderRadius: Number.NEGATIVE_INFINITY })).toEqual([0, 0, 0, 0]);
    expect(
      resolveFrameCorners({
        borderRadius: 10,
        borderTopRightRadius: Number.NaN,
        borderBottomLeftRadius: Number.POSITIVE_INFINITY,
      }),
    ).toEqual([10, 0, 10, 0]);

    // An effect that does not read the corner keeps exactly its uniforms.
    const mica = resolveMaterialEffect(
      resolveMaterial("fluent-mica/base", "light"),
      "light",
      COLORS,
    );
    expect(frameUniforms(mica, { borderRadius: 12 })).toBe(mica.uniforms);
    // Extra uniforms (a press moving the light) go on top of the effect's own.
    expect(frameUniforms(glass, { borderRadius: 12 }, { pressLight: 0.5 })).toMatchObject({
      corner: [12, 12, 12, 12],
      pressLight: 0.5,
      bend: glass.uniforms.bend,
    });
  });

  test("resolveTransitionShader returns source only for dissolve and radial-wipe", () => {
    expect(resolveTransitionShader("none")).toBeNull();
    expect(resolveTransitionShader("fade")).toBeNull();
    expect(resolveTransitionShader("dissolve")).toBe(TRANSITION_SHADERS.dissolve.source);
    expect(resolveTransitionShader("radial-wipe")).toBe(TRANSITION_SHADERS["radial-wipe"].source);
  });
});

describe("parseCssColorToRgba", () => {
  const near = (actual: Vec4, expected: Vec4) => {
    actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i]!, 2));
  };

  test("reads hex in every length, taking the fallback alpha when none is stated", () => {
    near(parseCssColorToRgba("#fff"), [1, 1, 1, 1]);
    near(parseCssColorToRgba("#f008"), [1, 0, 0, 0.533]);
    near(parseCssColorToRgba("#00ff00", 0.5), [0, 1, 0, 0.5]);
    near(parseCssColorToRgba("#0000ff80"), [0, 0, 1, 0.502]);
  });

  test("reads rgb and hsl in comma and space syntax, with percent and slash alpha", () => {
    near(parseCssColorToRgba("rgb(255, 0, 0)"), [1, 0, 0, 1]);
    near(parseCssColorToRgba("rgba(0 128 0 / 50%)"), [0, 0.502, 0, 0.5]);
    near(parseCssColorToRgba("hsl(120 100% 50%)"), [0, 1, 0, 1]);
    near(parseCssColorToRgba("hsla(240, 100%, 50%, 0.25)"), [0, 0, 1, 0.25]);
  });

  test("reads oklab and oklch, including the alpha the theme tokens state", () => {
    near(parseCssColorToRgba("oklch(1 0 0)"), [1, 1, 1, 1]);
    near(parseCssColorToRgba("oklch(0 0 0 / 0.4)"), [0, 0, 0, 0.4]);
    near(parseCssColorToRgba("oklab(0.628 0.2249 0.1258)"), [1, 0, 0, 1]);
  });

  test("treats transparent as clear and an unreadable color as black at the fallback alpha", () => {
    expect(parseCssColorToRgba("transparent")).toEqual([0, 0, 0, 0]);
    expect(parseCssColorToRgba("not-a-color", 0.3)).toEqual([0, 0, 0, 0.3]);
    expect(parseCssColorToRgba("#12", 0.3)).toEqual([0, 0, 0, 0.3]);
  });
});
