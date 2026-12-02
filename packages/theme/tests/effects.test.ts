import { describe, expect, test } from "bun:test";

import { CAPSULE_RADIUS, resolveFrameCorners } from "../corners";
import {
  frameUniforms,
  resolveSurfaceEffect,
  resolveTransitionShader,
  SURFACE_SHADERS,
  TRANSITION_SHADERS,
} from "../effects";
import { resolveMaterial } from "../materials";
import type { SurfaceEffectKind } from "../schema";

const SURFACE_KINDS: readonly SurfaceEffectKind[] = [
  "liquid-glass",
  "acrylic-noise",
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
    }
    const liquid = SURFACE_SHADERS["liquid-glass"].source;
    expect(liquid).toContain("sample_backdrop");
    expect(liquid).toContain("nsh.size");
    expect(liquid).toContain("sd_round_box");
    expect(liquid.split("sample_backdrop").length - 1).toBe(7);
    for (const uniform of [
      "bevel",
      "bend",
      "dispersion",
      "profile",
      "rimWidth",
      "rimShine",
      "corner",
    ]) {
      expect(liquid).toContain(`uniforms.${uniform}`);
    }
    // The corner comes from the frame, not from a guess at the size.
    expect(liquid).not.toContain("0.28");
    expect(liquid).not.toContain("18.0");
    expect(SURFACE_SHADERS["liquid-glass"].readsCorner).toBe(true);
    expect(SURFACE_SHADERS["liquid-glass"].defaultIntensity).toBe(0.35);
    expect(SURFACE_SHADERS["liquid-glass"].maxSampleOffset).toBeUndefined();
    expect(SURFACE_SHADERS["liquid-glass"].sample).toBe("backdrop");
    expect(SURFACE_SHADERS["acrylic-noise"].defaultIntensity).toBe(0.04);
    expect(SURFACE_SHADERS["acrylic-noise"].maxSampleOffset).toBe(0);
    expect(SURFACE_SHADERS["acrylic-noise"].sample).toBe("none");
    expect(SURFACE_SHADERS["specular-rim"].defaultIntensity).toBe(0.4);
    expect(SURFACE_SHADERS["specular-rim"].maxSampleOffset).toBe(0);
    expect(SURFACE_SHADERS["specular-rim"].sample).toBe("none");
    expect(SURFACE_SHADERS["paper-grain"].defaultIntensity).toBe(0.03);
    expect(SURFACE_SHADERS["paper-grain"].maxSampleOffset).toBe(0);
    expect(SURFACE_SHADERS["paper-grain"].sample).toBe("none");
    const acrylic = SURFACE_SHADERS["acrylic-noise"].source;
    expect(acrylic).not.toContain("sample_backdrop");
    expect(acrylic).toContain("hash(uv * nsh.size * max(nsh.scale, 1.0)) - 0.5");
    expect(acrylic).not.toContain("split_r");
    expect(acrylic).not.toContain("dispersed");
    expect(acrylic).not.toContain("chroma");
    expect(acrylic).not.toContain("sd_round_box");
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
    expect(resolveSurfaceEffect(null, "light")).toBeNull();
    expect(resolveSurfaceEffect(undefined, "light")).toBeNull();

    const defaults = resolveSurfaceEffect({ kind: "paper-grain" }, "light");
    expect(defaults).toEqual({
      source: SURFACE_SHADERS["paper-grain"].source,
      uniforms: { intensity: 0.03 },
      maxSampleOffset: 0,
      sample: "none",
      frameCorner: false,
    });

    // Glass with no `optics` keeps the shader's original constants, and derives the old 6-point
    // sample budget from the 4.5-point bend and the 0.7-point chroma.
    const glass = resolveSurfaceEffect({ kind: "liquid-glass" }, "light");
    expect(glass).toEqual({
      source: SURFACE_SHADERS["liquid-glass"].source,
      uniforms: {
        intensity: 0.35,
        bevel: 16,
        bend: 4.5,
        dispersion: 0.7 / 4.5,
        profile: 0,
        rimWidth: 16,
        rimShine: 0.65,
      },
      maxSampleOffset: 6,
      sample: "backdrop",
      frameCorner: true,
    });

    const custom = resolveSurfaceEffect({ kind: "liquid-glass", intensity: 0.6 }, "light");
    expect(custom?.uniforms.intensity).toBe(0.6);
    expect(custom?.maxSampleOffset).toBe(6);
    expect(custom?.source).toBe(SURFACE_SHADERS["liquid-glass"].source);
    expect(custom?.sample).toBe("backdrop");

    const wgsl = "fn shade(uv: vec2f) -> vec4f { return sample_content(uv); }";
    const overridden = resolveSurfaceEffect(
      { kind: "specular-rim", wgsl, sample: "content" },
      "light",
    );
    expect(overridden).toEqual({
      source: wgsl,
      uniforms: { intensity: 0.4 },
      maxSampleOffset: 0,
      sample: "content",
      // A custom source states its own `struct Uniforms`, so it is handed none it did not ask for.
      frameCorner: false,
    });

    // A custom wgsl on liquid-glass must not receive built-in optics uniforms or the 6pt budget.
    const customGlass = resolveSurfaceEffect({ kind: "liquid-glass", wgsl }, "light");
    expect(customGlass).toEqual({
      source: wgsl,
      uniforms: { intensity: 0.35 },
      maxSampleOffset: 0,
      sample: "backdrop",
      frameCorner: false,
    });

    // A custom wgsl can state its own maxSampleOffset; built-in shaders ignore it.
    const customWithOffset = resolveSurfaceEffect(
      { kind: "liquid-glass", wgsl, maxSampleOffset: 10 },
      "light",
    );
    expect(customWithOffset?.maxSampleOffset).toBe(10);
    expect(customWithOffset?.uniforms).toEqual({ intensity: 0.35 });

    const builtInWithOffset = resolveSurfaceEffect(
      { kind: "specular-rim", maxSampleOffset: 10 },
      "light",
    );
    expect(builtInWithOffset?.maxSampleOffset).toBe(0);
  });

  test("optics resolve per appearance, pick the profile, and set the sample budget", () => {
    const spec = {
      kind: "liquid-glass",
      intensity: 0.5,
      optics: {
        bevel: 20,
        bend: 12,
        profile: "convex",
        dispersion: 0.25,
        rim: { width: 2, shine: { light: 0.4, dark: 0.2 } },
      },
    } as const;
    const dark = resolveSurfaceEffect(spec, "dark");
    expect(dark?.uniforms).toEqual({
      intensity: 0.5,
      bevel: 20,
      bend: 12,
      dispersion: 0.25,
      profile: 1,
      rimWidth: 2,
      rimShine: 0.2,
    });
    // Bend 12pt + dispersion 3pt, in whole points.
    expect(dark?.maxSampleOffset).toBe(15);
    expect(resolveSurfaceEffect(spec, "light")?.uniforms.rimShine).toBe(0.4);

    // Sparse optics keep each omitted value and stay linear.
    const sparse = resolveSurfaceEffect({ kind: "liquid-glass", optics: { bend: 2 } }, "light");
    expect(sparse?.uniforms).toEqual({
      intensity: 0.35,
      bevel: 16,
      bend: 2,
      dispersion: 0.7 / 4.5,
      profile: 0,
      rimWidth: 16,
      rimShine: 0.65,
    });
    expect(sparse?.maxSampleOffset).toBe(3);
  });

  test("a frame's corner reaches the shader as its radii, or as the capsule sentinel", () => {
    const glass = resolveSurfaceEffect({ kind: "liquid-glass" }, "light")!;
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
    const acrylic = resolveSurfaceEffect({ kind: "acrylic-noise" }, "light")!;
    expect(frameUniforms(acrylic, { borderRadius: 12 })).toBe(acrylic.uniforms);
  });

  test("resolveTransitionShader returns source only for dissolve and radial-wipe", () => {
    expect(resolveTransitionShader("none")).toBeNull();
    expect(resolveTransitionShader("fade")).toBeNull();
    expect(resolveTransitionShader("dissolve")).toBe(TRANSITION_SHADERS.dissolve.source);
    expect(resolveTransitionShader("radial-wipe")).toBe(TRANSITION_SHADERS["radial-wipe"].source);
  });
});

describe("resolveMaterial", () => {
  test("presets keep their platform recipe and fallback floors", () => {
    expect(resolveMaterial("glass")).toEqual({
      glassEffect: "regular",
      props: {},
      blur: 30,
      minOpacity: 0.72,
    });
    expect(resolveMaterial("acrylic")).toEqual({
      props: { windows: { backdrop: { material: "blur" } } },
      blur: 30,
      minOpacity: 0.85,
    });
  });

  test("a spec overrides blur and minOpacity and keeps saturate and specular", () => {
    expect(
      resolveMaterial({
        kind: "glass",
        blur: 14,
        minOpacity: 0.6,
        saturate: 1.8,
        specular: "border",
      }),
    ).toEqual({
      glassEffect: "regular",
      props: {},
      blur: 14,
      minOpacity: 0.6,
      saturate: 1.8,
      specular: "border",
    });
    expect(resolveMaterial({ kind: "blur", saturate: 1.2 })).toEqual({
      props: {},
      blur: 16,
      minOpacity: 0.68,
      saturate: 1.2,
    });
  });

  test("glass drops the iOS backdrop, and macos, acrylic and blur keep theirs", () => {
    expect(
      resolveMaterial({
        kind: "glass",
        glass: "clear",
        ios: "ultraThin",
        macos: "hudWindow",
      }),
    ).toEqual({
      glassEffect: "clear",
      props: {
        macos: {
          backdrop: {
            material: "hudWindow",
            blending: "withinWindow",
            state: "followsWindowActiveState",
          },
        },
      },
      blur: 30,
      minOpacity: 0.72,
    });
    expect(
      resolveMaterial({
        kind: "acrylic",
        macos: { material: "sidebar", blending: "behindWindow", state: "active" },
      }),
    ).toEqual({
      props: {
        windows: { backdrop: { material: "blur" } },
        macos: {
          backdrop: { material: "sidebar", blending: "behindWindow", state: "active" },
        },
      },
      blur: 30,
      minOpacity: 0.85,
    });
    expect(
      resolveMaterial({
        kind: "blur",
        ios: "thin",
        macos: { blending: "behindWindow" },
      }),
    ).toEqual({
      props: {
        ios: { backdropMaterial: "thin" },
        macos: {
          backdrop: { blending: "behindWindow", state: "followsWindowActiveState" },
        },
      },
      blur: 16,
      minOpacity: 0.68,
    });
  });
});
