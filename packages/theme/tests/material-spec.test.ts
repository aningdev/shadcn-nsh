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
    const theme = themed({ overlay: { material: { kind: "blur", ios: "thin", blur: 20 } } });
    expect(theme.spec.surfaces.overlay).toEqual({
      ...baseSpec.surfaces.overlay,
      material: { kind: "blur", ios: "thin", blur: 20 },
    });
    expect(theme.spec.surfaces.glass).toEqual(baseSpec.surfaces.glass);
  });

  test("a patch stating a kind cannot leave the fields of the inherited one", () => {
    const base = themed({ overlay: { material: { kind: "blur", blur: 20, saturate: 1.6 } } });
    const patched = defineTheme({
      id: "spec",
      label: "Spec",
      extends: base.spec,
      surfaces: { overlay: { material: { kind: "acrylic" } } },
    });
    expect(patched.spec.surfaces.overlay.material).toEqual({ kind: "acrylic" });
  });

  test("each kind merges and resolves as before", () => {
    const theme = themed({
      glass: { material: { kind: "glass", glass: "clear", blur: 24 } },
      raised: { material: { kind: "acrylic", minOpacity: 0.9 } },
      overlay: { material: { kind: "blur", ios: "thin", macos: "sidebar" } },
    });
    const { glass, raised, overlay } = theme.spec.surfaces;

    expect(resolveMaterial(glass.material!)).toEqual({
      glassEffect: "clear",
      props: {},
      blur: 24,
      minOpacity: 0.72,
    });
    expect(resolveMaterial(raised.material!)).toEqual({
      props: { windows: { backdrop: { material: "blur" } } },
      blur: 30,
      minOpacity: 0.9,
    });
    expect(resolveMaterial(overlay.material!)).toEqual({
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
      blur: 16,
      minOpacity: 0.68,
    });
  });

  test("a kind states only the fields the platform that draws it reads", () => {
    // @ts-expect-error — acrylic draws the window's backdrop; a glass style is not read under it.
    layer({ kind: "acrylic", glass: "clear" });
    // @ts-expect-error — acrylic states no iOS backdrop material either.
    layer({ kind: "acrylic", ios: "thin" });
    // @ts-expect-error — glass draws a `glassEffect`, so an iOS backdrop is never read under it.
    layer({ kind: "glass", ios: "thin" });
  });
});
