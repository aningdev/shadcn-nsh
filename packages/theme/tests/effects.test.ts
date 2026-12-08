import { describe, expect, test } from "bun:test";

import { CAPSULE_RADIUS, resolveFrameCorners } from "../corners";
import {
  frameUniforms,
  parseCssColorToRgba,
  resolveMaterialEffect,
  resolveSurfaceEffect,
  resolveTransitionShader,
  resolveGrainEffect,
  SURFACE_SHADERS,
  TRANSITION_SHADERS,
  type SurfaceShaderKind,
  type Vec4,
} from "../effects";
import { resolveMaterial } from "../materials";

const COLORS = { tint: [1, 1, 1, 0.25] as Vec4, accent: [0, 0.4, 1, 1] as Vec4 };

const SURFACE_KINDS: readonly SurfaceShaderKind[] = ["optics", "grain"];

describe("built-in surface and transition shaders", () => {
  test("every surface shader declares Uniforms and shade, and samples the pictures it needs", () => {
    for (const kind of SURFACE_KINDS) {
      const shader = SURFACE_SHADERS[kind];
      expect(shader.source, kind).toContain("struct Uniforms");
      expect(shader.source, kind).toContain("fn shade(uv: vec2f) -> vec4f");
      expect(shader.source, kind).not.toContain("sample_content");
      // Only the refraction shader reads the backdrop, and none reads the clock.
      expect(shader.source.includes("sample_backdrop"), kind).toBe(kind === "optics");
      expect(shader.sample, kind).toBe(kind === "optics" ? "backdrop" : "none");
      expect(shader.source, kind).not.toContain("nsh.time");
    }
    const optics = SURFACE_SHADERS.optics.source;
    expect(optics).toContain("nsh.size");
    expect(optics).toContain("sd_round_box");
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
      expect(optics).toContain(`uniforms.${uniform}`);
    }
    // The corner comes from the frame, not from a guess at the size.
    expect(SURFACE_SHADERS.optics.readsCorner).toBe(true);
    expect(SURFACE_SHADERS.grain.maxSampleOffset).toBe(0);
    // The old per-look programs are gone: a look is channels, not a shader.
    expect(Object.keys(SURFACE_SHADERS).sort()).toEqual(["grain", "optics"]);
  });

  test("optics reads the backdrop alpha-weighted and leaves the flat middle clear", () => {
    const optics = SURFACE_SHADERS.optics.source;
    // The only read of the picture is the premultiplying `tap`: no `.rgb` is taken from
    // sample_backdrop without its alpha, which is what painted the glass black.
    const reads = optics.match(/sample_backdrop\(/g) ?? [];
    expect(reads.length).toBe(1);
    expect(optics).toContain("let s = sample_backdrop(uv);");
    expect(optics).toContain("vec4f(s.rgb * s.a, s.a)");
    expect(optics).not.toMatch(/sample_backdrop\([^)]*\)\.rgb/);
    expect(optics).not.toContain("frost12");
    // The output alpha is the refracted band times coverage plus light: zero in the flat middle.
    expect(optics).toContain("let refract_a = clamp(band * cover, 0.0, 1.0);");
    expect(optics).not.toContain("inside)");
    expect(optics).not.toMatch(/return vec4f\([^;]*, inside\)/);
  });

  test("grain reads nothing and takes its amount and tone as uniforms", () => {
    const grain = resolveGrainEffect(0.03, "dark", [0.8, 0.7, 0.5, 1]);
    expect(grain).toMatchObject({
      kind: "grain",
      sample: "none",
      maxSampleOffset: 0,
      frameCorner: true,
      uniforms: { amount: 0.03, isDark: 1, pressLight: 0, tone: [0.8, 0.7, 0.5, 1] },
    });
    expect(resolveGrainEffect(0.0025, "light").uniforms).toMatchObject({
      tone: [0, 0, 0, 0],
      isDark: 0,
    });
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

  test("resolveSurfaceEffect is only a custom wgsl, and treats null as absent", () => {
    expect(resolveSurfaceEffect(null)).toBeNull();
    expect(resolveSurfaceEffect(undefined)).toBeNull();
    // A built-in texture has no shader of its own: it compiles to channels.
    expect(resolveSurfaceEffect({ kind: "paper-grain" })).toBeNull();
    expect(resolveSurfaceEffect({ kind: "specular-rim", intensity: 0.6 })).toBeNull();

    const wgsl = "fn shade(uv: vec2f) -> vec4f { return sample_content(uv); }";
    expect(resolveSurfaceEffect({ kind: "specular-rim", wgsl, sample: "content" })).toEqual({
      kind: "custom",
      source: wgsl,
      uniforms: { intensity: 1 },
      maxSampleOffset: 0,
      sample: "content",
      frameCorner: false,
    });
    // A custom wgsl states its own budget.
    expect(
      resolveSurfaceEffect({ kind: "specular-rim", wgsl, maxSampleOffset: 10 })?.maxSampleOffset,
    ).toBe(10);
  });

  test("a material's channels pick the shader: optics, else grain, else none", () => {
    const glass = resolveMaterialEffect(
      resolveMaterial("liquid-glass/regular", "dark"),
      "dark",
      COLORS,
    )!;
    expect(glass).toMatchObject({
      kind: "optics",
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

    // Grain-only materials run the grain shader at their amount; the rest of the look is CSS.
    const vibrancy = resolveMaterialEffect(
      resolveMaterial("vibrancy/regular", "light"),
      "light",
      COLORS,
    )!;
    expect(vibrancy).toMatchObject({ kind: "grain", sample: "none", maxSampleOffset: 0 });
    expect(vibrancy.uniforms).toMatchObject({ amount: 0.0025, isDark: 0, pressLight: 0 });

    const acrylic = resolveMaterialEffect(
      resolveMaterial({ preset: "fluent-acrylic/regular", grain: { amount: 0.05 } }, "light"),
      "light",
      COLORS,
    )!;
    expect(acrylic).toMatchObject({ kind: "grain", uniforms: { amount: 0.05 } });

    // No optics and no grain: nothing runs on the GPU.
    expect(
      resolveMaterialEffect(resolveMaterial("fluent-acrylic/thin", "light"), "light", COLORS)
        ?.kind ?? null,
    ).not.toBe("optics");
    expect(
      resolveMaterialEffect(
        resolveMaterial({ preset: "vibrancy/regular", grain: null }, "light"),
        "light",
        COLORS,
      ),
    ).toBeNull();

    // Both channels: optics wins.
    expect(
      resolveMaterialEffect(
        resolveMaterial({ preset: "liquid-glass/regular", grain: { amount: 0.03 } }, "light"),
        "light",
        COLORS,
      )?.kind,
    ).toBe("optics");
  });

  test("reduced motion keeps the glass but stills its bend, dispersion and zoom", () => {
    const calm = resolveMaterialEffect(
      resolveMaterial("liquid-glass/regular", "light"),
      "light",
      COLORS,
      true,
    )!;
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
    )!;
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
    )!;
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
    const custom = resolveSurfaceEffect({
      kind: "paper-grain",
      wgsl: "fn shade(uv: vec2f) -> vec4f { return vec4f(0.0); }",
    })!;
    expect(frameUniforms(custom, { borderRadius: 12 })).toBe(custom.uniforms);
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
