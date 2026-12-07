import { describe, expect, test } from "bun:test";

import { resolveMaterial } from "../materials";
import { defineTheme, type MaterialSpec, type SurfaceLayer } from "../schema";
import { baseSpec } from "../themes/nsh-gallery";

/** A spec is written where a surface layer is (`material`), so the type test goes through one. */
const layer = (material: MaterialSpec): SurfaceLayer => ({ material });

const themed = (surfaces: Record<string, SurfaceLayer>) =>
  defineTheme({ id: "spec", label: "Spec", extends: baseSpec, surfaces });

describe("MaterialSpec", () => {
  test("a material replaces the inherited one as a whole, beside the layer's other fields", () => {
    const theme = themed({
      overlay: { material: { kind: "vibrancy", variant: "thin", blur: 20 } },
    });
    expect(theme.spec.surfaces.overlay).toEqual({
      ...baseSpec.surfaces.overlay,
      material: { kind: "vibrancy", variant: "thin", blur: 20 },
    });
    expect(theme.spec.surfaces.glass).toEqual(baseSpec.surfaces.glass);
  });

  test("a patch stating a kind cannot leave the fields of the inherited one", () => {
    const base = themed({
      overlay: { material: { kind: "vibrancy", blur: 20, saturate: 1.6 } },
    });
    const patched = defineTheme({
      id: "spec",
      label: "Spec",
      extends: base.spec,
      surfaces: { overlay: { material: { kind: "fluent-acrylic" } } },
    });
    expect(patched.spec.surfaces.overlay.material).toEqual({ kind: "fluent-acrylic" });
  });

  test("a texture replaces the inherited one as a whole", () => {
    const base = themed({ glass: { texture: { kind: "specular-rim", intensity: 0.4 } } });
    const patched = defineTheme({
      id: "spec",
      label: "Spec",
      extends: base.spec,
      surfaces: { glass: { texture: { kind: "paper-grain" } } },
    });
    expect(patched.spec.surfaces.glass.texture).toEqual({ kind: "paper-grain" });
  });

  test("each kind resolves its preset, platform props and fallback floor", () => {
    const vibrancy = resolveMaterial(
      { kind: "vibrancy", variant: "thin", macos: "sidebar", native: true },
      "light",
    );
    expect(vibrancy).toMatchObject({
      kind: "vibrancy",
      variant: "thin",
      blur: 16,
      fallbackOpacity: 0.84,
      props: {
        ios: { backdropMaterial: "thin" },
        macos: {
          backdrop: {
            material: "sidebar",
            blending: "withinWindow",
            state: "followsWindowActiveState",
          },
        },
      },
    });

    const glass = resolveMaterial({ kind: "liquid-glass", variant: "clear", native: true }, "dark");
    expect(glass).toMatchObject({ glassEffect: "clear", props: {}, fallbackOpacity: 0.75 });
    expect(glass.optics?.rim.shine.dark).toBe(0.62);
    expect(resolveMaterial("liquid-glass", "light").glassEffect).toBeUndefined();

    expect(resolveMaterial({ kind: "fluent-acrylic", native: true }, "light")).toMatchObject({
      props: { windows: { backdrop: { material: "blur" } } },
      blur: 30,
      fallbackOpacity: 0.9,
    });
    expect(resolveMaterial({ kind: "fluent-acrylic" }, "dark").props).toEqual({});

    const mica = resolveMaterial({ kind: "fluent-mica", variant: "alt", blur: 30 }, "light");
    expect(mica).toMatchObject({ blur: 0, props: {}, tintStrength: 0.4 });
  });

  test("a spec overrides a preset field and a per-appearance value picks its mode", () => {
    const spec: MaterialSpec = {
      kind: "vibrancy",
      blur: 14,
      saturate: 1.2,
      fallbackOpacity: { light: 0.8, dark: 0.9 },
      specular: "border",
    };
    expect(resolveMaterial(spec, "light")).toMatchObject({
      blur: 14,
      saturate: 1.2,
      fallbackOpacity: 0.8,
      specular: "border",
    });
    expect(resolveMaterial(spec, "dark").fallbackOpacity).toBe(0.9);
  });

  test("a kind states only the fields it reads", () => {
    // @ts-expect-error — acrylic carries no liquid-glass optics.
    layer({ kind: "fluent-acrylic", optics: {} });
    // @ts-expect-error — mica has no iOS-style variant.
    layer({ kind: "fluent-mica", variant: "thin" });
    // @ts-expect-error — liquid glass has no AppKit backdrop.
    layer({ kind: "liquid-glass", macos: "sidebar" });
  });
});
