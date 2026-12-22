/**
 * Tests for the stacking layer table and its material ladder
 * (`packages/theme/runtime/layers.ts`, `docs/theme-materials.md`).
 */
import { describe, expect, test } from "bun:test";

import { materials } from "../materials";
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
const glassSpec = materials.glass;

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
      for (const role of ["card", "inset"] as const) {
        expect(theme.spec.surfaces?.[role]?.material ?? null).toBeNull();
      }
      for (const face of ["primary", "raised"] as const) {
        expect("material" in theme.spec.controls.face[face]).toBe(false);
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
        backdrops[`${layer} ${touch ? "touch" : "pointer"}`] = macosMaterial(layer, host, touch);
      }
    }
    expect(backdrops).toMatchSnapshot();
  });

  test("the window rung draws the system window material behind chrome only", () => {
    const both = { declaredWindowBackdrop: "sidebar", themeWindowBackdrop: "window" } as const;
    const mode = (os: string, layer: Layer, options: object = both, nested = false) =>
      materialMode(os, "26.0", layer, nested, glassSpec, options);

    for (const os of ["macos", "windows"] as const) {
      expect(mode(os, "chrome")).toBe("window");
      for (const [layer] of layers) {
        if (layer !== "chrome") expect(mode(os, layer)).not.toBe("window");
      }
      expect(mode(os, "chrome", both, true)).toBe("opaque");
      expect(mode(os, "chrome", { ...both, terminal: true })).toBe("opaque");
    }
    for (const os of ["ios", "android", "linux", "web"]) {
      expect(mode(os, "chrome")).not.toBe("window");
    }

    // Either side alone leaves the ordinary ladder in charge.
    for (const options of [
      { declaredWindowBackdrop: "none" as const, themeWindowBackdrop: "window" as const },
      { declaredWindowBackdrop: "sidebar" as const, themeWindowBackdrop: "none" as const },
      { declaredWindowBackdrop: "sidebar" as const },
      { themeWindowBackdrop: "sidebar" as const },
      {},
    ]) {
      expect(mode("macos", "chrome", options)).not.toBe("window");
      expect(mode("windows", "chrome", options)).not.toBe("window");
    }
  });
});
