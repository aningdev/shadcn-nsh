import { describe, expect, test } from "bun:test";

import {
  parseCssColorToRgba,
  resolveTransitionShader,
  TRANSITION_SHADERS,
  type Vec4,
} from "../effects";

describe("transition shaders", () => {
  test("dissolve and radial-wipe read progress and both sides, and clamp endpoints cleanly", () => {
    for (const kind of ["dissolve", "radial-wipe"] as const) {
      const source = TRANSITION_SHADERS[kind].source;
      expect(source, kind).toContain("fn shade(uv: vec2f) -> vec4f");
      expect(source, kind).toContain("nsh.progress");
      expect(source, kind).toContain("sample_from");
      expect(source, kind).toContain("sample_to");
      expect(source, kind).not.toContain("nsh.time");
    }

    const dissolve = TRANSITION_SHADERS.dissolve.source;
    expect(dissolve).toContain("let edge = mix(-0.06, 1.06, nsh.progress);");
    expect(dissolve).toContain("smoothstep(edge - 0.06, edge + 0.06, n)");

    const radial = TRANSITION_SHADERS["radial-wipe"].source;
    expect(radial).toContain("let max_d = length(vec2f(aspect * 0.5, 0.5));");
    expect(radial).toContain("let reach = mix(-0.12, max_d, nsh.progress);");
    expect(radial).toContain("smoothstep(reach, reach + 0.12, d)");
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
