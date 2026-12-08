import { describe, expect, test } from "bun:test";

import {
  DECORATIVE_MATERIALS,
  isDecorativeMaterial,
  presetReadability,
  resolveMaterial,
} from "../materials";
import { defineTheme, type MaterialSpec, type SurfaceLayer, type SurfaceMaterial } from "../schema";
import { baseSpec } from "../themes/nsh-gallery";

/** A spec is written where a surface layer is (`material`), so the type test goes through one. */
const layer = (material: SurfaceMaterial): SurfaceLayer => ({ material });

const themed = (surfaces: Record<string, SurfaceLayer>) =>
  defineTheme({ id: "spec", label: "Spec", extends: baseSpec, surfaces });

describe("MaterialSpec", () => {
  test("a material replaces the inherited one as a whole, beside the layer's other fields", () => {
    const theme = themed({
      overlay: { material: { preset: "vibrancy/thin", backdrop: { blur: 20 } } },
    });
    expect(theme.spec.surfaces.overlay).toEqual({
      ...baseSpec.surfaces.overlay,
      material: { preset: "vibrancy/thin", backdrop: { blur: 20 } },
    });
    expect(theme.spec.surfaces.glass).toEqual(baseSpec.surfaces.glass);
  });

  test("a patch stating a preset cannot leave the fields of the inherited material", () => {
    const base = themed({
      overlay: { material: { preset: "vibrancy/regular", backdrop: { blur: 20, saturate: 1.6 } } },
    });
    const patched = defineTheme({
      id: "spec",
      label: "Spec",
      extends: base.spec,
      surfaces: { overlay: { material: { preset: "fluent-acrylic/regular" } } },
    });
    expect(patched.spec.surfaces.overlay.material).toEqual({ preset: "fluent-acrylic/regular" });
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

  test("each preset resolves its channels, platform props and fallback floor", () => {
    const vibrancy = resolveMaterial(
      { preset: "vibrancy/thin", native: { macos: "sidebar" } },
      "light",
    );
    expect(vibrancy).toMatchObject({
      preset: "vibrancy/thin",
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

    const glass = resolveMaterial({ preset: "liquid-glass/clear", native: true }, "dark");
    expect(glass).toMatchObject({ glassEffect: "clear", props: {}, fallbackOpacity: 0.75 });
    expect(glass.optics?.rim.shine.dark).toBe(0.62);
    expect(resolveMaterial("liquid-glass/regular", "light").glassEffect).toBeUndefined();

    expect(
      resolveMaterial({ preset: "fluent-acrylic/regular", native: true }, "light"),
    ).toMatchObject({
      props: { windows: { backdrop: { material: "blur" } } },
      blur: 30,
      fallbackOpacity: 0.9,
    });
    expect(resolveMaterial("fluent-acrylic/regular", "dark").props).toEqual({});

    const mica = resolveMaterial("fluent-mica/alt", "light");
    expect(mica).toMatchObject({ blur: 0, backdrop: null, props: {}, grain: { amount: 0.0025 } });
    // The wash is a gradient fill (two brand-coloured ellipses), not a shader program.
    expect(Array.isArray(mica.fill)).toBe(true);
    expect(mica).not.toHaveProperty("shader");
    expect(mica).not.toHaveProperty("program");
  });

  test("a spec overrides a preset channel and a per-appearance value picks its mode", () => {
    const spec: MaterialSpec = {
      preset: "vibrancy/regular",
      backdrop: { blur: 14, saturate: 1.2 },
      fallbackOpacity: { light: 0.8, dark: 0.9 },
      sheen: [{ y: 1, blur: 0, color: "border" }],
    };
    expect(resolveMaterial(spec, "light")).toMatchObject({
      blur: 14,
      saturate: 1.2,
      fallbackOpacity: 0.8,
      sheen: [{ y: 1, blur: 0, color: "border" }],
    });
    expect(resolveMaterial(spec, "dark").fallbackOpacity).toBe(0.9);
    // Backdrop fields merge over the preset's.
    expect(
      resolveMaterial({ preset: "vibrancy/regular", backdrop: { blur: 8 } }, "light"),
    ).toMatchObject({
      blur: 8,
      saturate: 1.8,
    });
  });

  test("a material without a preset states its own channels and defaults to opaque", () => {
    expect(resolveMaterial({ sheen: [{ y: 1, blur: 0, color: "border" }] }, "light")).toMatchObject(
      {
        blur: 0,
        backdrop: null,
        tintAlpha: 1,
        fallbackOpacity: 1,
        grain: null,
        optics: null,
      },
    );
  });

  test("an unknown preset is rejected", () => {
    // @ts-expect-error — not a preset id.
    expect(() => resolveMaterial("vibrancy", "light")).toThrow("Unknown material preset");
    // @ts-expect-error — channels take no vendor kind.
    layer({ kind: "vibrancy" });
  });
});

describe("decorative presets", () => {
  test("every decorative id is a preset with channels, and system ids are not decorative", () => {
    expect(DECORATIVE_MATERIALS).toHaveLength(10);
    for (const id of DECORATIVE_MATERIALS) {
      expect(isDecorativeMaterial(id)).toBe(true);
      expect(resolveMaterial(id, "dark").preset).toBe(id);
    }
    expect(isDecorativeMaterial("vibrancy/thin")).toBe(false);
  });

  test("channels follow the design values", () => {
    expect(resolveMaterial("frosted", "dark")).toMatchObject({
      fill: "#FFFFFF59",
      backdrop: { blur: 24, saturate: 1.4 },
      edge: "#FFFFFF8C",
    });
    expect(resolveMaterial("liquid", "dark").sheen).toHaveLength(3);
    expect(resolveMaterial("smoked", "light")).toMatchObject({ fill: "#14141473", ink: "#F5F5F5" });
    expect(resolveMaterial("chrome-metal", "light")).toMatchObject({ backdrop: null, blur: 0 });
    // Following presets differ by mode; fixed ones do not.
    expect(resolveMaterial("satin", "light").fill).not.toBe(resolveMaterial("satin", "dark").fill);
    expect(resolveMaterial("satin", "dark").ink).toBe("#1A1A1A");
    expect(resolveMaterial("amber", "light").fill).toBe(resolveMaterial("amber", "dark").fill);
  });

  test("readability is computed from the channels", () => {
    // Opaque metals: live equals the fallback path.
    const aluminium = presetReadability("aluminium", "light");
    expect(aluminium.live).toBeCloseTo(aluminium.fallback, 5);
    expect(aluminium.readable).toBe(true);
    // A dark band in the chrome stops takes the dark ink under 4.5.
    expect(presetReadability("chrome-metal", "light").readable).toBe(false);
    // Blur >= 12 rescues a low live ratio, but only when the fallback path reads.
    const smoked = presetReadability("smoked", "dark");
    expect(smoked.live).toBeLessThan(4.5);
    expect(smoked.blur).toBeGreaterThanOrEqual(12);
    expect(smoked.readable).toBe(true);
    // White glass with light ink cannot read on white in dark mode.
    expect(presetReadability("frosted", "dark").readable).toBe(false);
    expect(presetReadability("frosted", "light").readable).toBe(true);
  });
});
