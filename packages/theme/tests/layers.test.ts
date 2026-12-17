/**
 * Tests for the stacking layer table and its material ladder
 * (`packages/theme/runtime/layers.ts`, `docs/theme-materials.md`).
 */
import { describe, expect, test } from "bun:test";

import { LAYERS, macosMaterial, materialMode, type Layer, type LayerSpec } from "../runtime/layers";
import type { SurfaceRole } from "../schema";
import { ALL_THEMES } from "../themes";

const layers = Object.entries(LAYERS) as Array<[Layer, LayerSpec]>;
const versions: Record<string, string> = {
  ios: "26.0",
  macos: "26.0",
  windows: "11",
  android: "33",
  linux: "1",
  web: "1",
};
const glassSpec = { glass: "regular", blur: "regular" } as const;

describe("layers", () => {
  test("keep the stacking order and structural invariants", () => {
    expect(layers.map(([, spec]) => spec.order)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(new Set(layers.map(([, spec]) => spec.order)).size).toBe(8);
    expect(layers.filter(([, spec]) => spec.scrim).map(([layer]) => layer)).toEqual(["modal"]);
    expect(layers.filter(([, spec]) => spec.windowLevel).map(([layer]) => layer)).toEqual([
      "chrome",
    ]);
    expect(Object.fromEntries(layers.map(([layer, spec]) => [layer, spec.shadow]))).toEqual({
      base: null,
      sticky: null,
      chrome: null,
      dock: "md",
      modal: "xl",
      popover: "lg",
      toast: "lg",
      tooltip: "sm",
    });

    const layerRoles: readonly SurfaceRole[] = ["chrome", "glass", "overlay", "modal", "hint"];
    for (const [, spec] of layers) {
      for (const role of [spec.role, spec.touchRole]) {
        if (role !== null) expect(layerRoles).toContain(role);
      }
    }
    expect(
      [
        ...new Set(
          layers.flatMap(([, spec]) => [spec.role, spec.touchRole]).filter((role) => role !== null),
        ),
      ].sort(),
    ).toEqual([...layerRoles].sort());
  });

  test("in-flow roles carry no material in any theme", () => {
    for (const theme of ALL_THEMES) {
      for (const role of ["card", "raised", "inset", "primary"] as const) {
        expect(theme.spec.surfaces?.[role]?.material ?? null).toBeNull();
      }
    }
  });

  test("materialMode across layer × platform × pointer/touch", () => {
    const modes: Record<string, string> = {};
    for (const [layer] of layers) {
      for (const touch of [false, true]) {
        for (const [os, version] of Object.entries(versions)) {
          modes[`${layer} ${touch ? "touch" : "pointer"} ${os}`] = materialMode(
            os,
            version,
            layer,
            false,
            glassSpec,
            { touch },
          );
        }
      }
    }
    expect(modes).toMatchSnapshot();
  });

  test("macOS backdrop material, blending and state by layer", () => {
    const backdrops: Record<string, unknown> = {};
    for (const [layer, spec] of layers) {
      for (const touch of [false, true]) {
        const host = touch ? spec.host.touch : spec.host.desktop;
        backdrops[`${layer} ${touch ? "touch" : "pointer"}`] = macosMaterial(layer, host);
      }
    }
    expect(backdrops).toMatchSnapshot();
  });

  test("slot keeps the inline slot ladder", () => {
    expect(materialMode("ios", "26.0", "slot", false, glassSpec)).toBe("native");
    expect(materialMode("macos", "26.0", "slot", false, glassSpec)).toBe("opaque");
    expect(materialMode("windows", "11", "slot", false, glassSpec)).toBe("opaque");
    expect(materialMode("android", "33", "slot", false, glassSpec)).toBe("opaque");
    expect(materialMode("web", "1", "slot", false, glassSpec)).toBe("css");
    expect(materialMode("linux", "1", "slot", false, glassSpec)).toBe("css");
  });
});
