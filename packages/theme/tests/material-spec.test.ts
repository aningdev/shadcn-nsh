import { describe, expect, test } from "bun:test";

import { type NativeOs, resolveMaterial } from "../materials";
import { defineTheme, type MaterialSpec, type SurfaceLayer, type SurfaceMaterial } from "../schema";
import { baseSpec } from "../themes/nsh-gallery";

/** A spec is written where a surface layer is (`material`), so the type test goes through one. */
const layer = (material: SurfaceMaterial): SurfaceLayer => ({ material });

const themed = (surfaces: Record<string, SurfaceLayer>) =>
  defineTheme({ id: "spec", label: "Spec", extends: baseSpec, surfaces });

describe("MaterialSpec", () => {
  test("a material replaces the inherited one as a whole, beside the layer's other fields", () => {
    const theme = themed({
      overlay: { material: { preset: "system/menu", backdrop: { blur: 20 } } },
    });
    expect(theme.spec.surfaces.overlay).toEqual({
      ...baseSpec.surfaces.overlay,
      material: { preset: "system/menu", backdrop: { blur: 20 } },
    });
    expect(theme.spec.surfaces.glass).toEqual(baseSpec.surfaces.glass);
  });

  test("a patch stating a preset cannot leave the fields of the inherited material", () => {
    const base = themed({
      overlay: { material: { preset: "system/menu", backdrop: { blur: 20, saturate: 1.6 } } },
    });
    const patched = defineTheme({
      id: "spec",
      label: "Spec",
      extends: base.spec,
      surfaces: { overlay: { material: { preset: "system/sheet" } } },
    });
    expect(patched.spec.surfaces.overlay.material).toEqual({ preset: "system/sheet" });
  });

  test("a preset resolves its channels, platform props and fallback floor", () => {
    const menu = resolveMaterial({ preset: "system/menu", native: true }, "light");
    expect(menu).toMatchObject({
      preset: "system/menu",
      blur: 20,
      saturate: 1.5,
      fallbackOpacity: 1,
      props: {
        ios: { backdropMaterial: "regular" },
        macos: {
          backdrop: {
            material: "menu",
            blending: "withinWindow",
            state: "followsWindowActiveState",
          },
        },
        windows: { backdrop: { material: "blur" } },
        android: { elevation: 3 },
      },
    });
    expect(menu.sheen).toEqual([]);
    expect(menu.edge).toBeNull();

    const glass = resolveMaterial({ preset: "system/glass", native: true }, "dark");
    expect(glass).toMatchObject({ glassEffect: "regular", fallbackOpacity: 1 });
    expect(glass.tintAlpha).toBe(0.16);
  });

  test("a spec overrides a preset channel and a per-appearance value picks its mode", () => {
    const spec: MaterialSpec = {
      preset: "system/sheet",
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
      resolveMaterial({ preset: "system/sheet", backdrop: { blur: 8 } }, "light"),
    ).toMatchObject({
      blur: 8,
      saturate: 1.5,
    });
  });

  test("a material without a preset states its own channels and defaults to opaque", () => {
    expect(resolveMaterial({ sheen: [{ y: 1, blur: 0, color: "border" }] }, "light")).toMatchObject(
      {
        blur: 0,
        backdrop: null,
        tintAlpha: 1,
        fallbackOpacity: 1,
      },
    );
  });

  test("an unknown preset is rejected", () => {
    // @ts-expect-error — not a preset id.
    expect(() => resolveMaterial("system/unknown", "light")).toThrow("Unknown material preset");
    // @ts-expect-error — channels take no vendor kind.
    layer({ kind: "system/sidebar" });
  });
});

describe("system presets", () => {
  const table = [
    {
      id: "system/sidebar",
      ios: "chrome",
      macos: "sidebar",
      windows: false,
      android: undefined,
    },
    {
      id: "system/header",
      ios: "thin",
      macos: "headerView",
      windows: false,
      android: 1,
    },
    {
      id: "system/menu",
      ios: "regular",
      macos: "menu",
      windows: true,
      android: 3,
    },
    {
      id: "system/sheet",
      ios: "thick",
      macos: "sheet",
      windows: true,
      android: 6,
    },
    {
      id: "system/tooltip",
      ios: "regular",
      macos: "toolTip",
      windows: true,
      android: 6,
    },
    {
      id: "system/glass",
      ios: "regular",
      macos: "popover",
      windows: true,
      android: 6,
    },
  ] as const;

  for (const row of table) {
    test(`${row.id} resolves each platform's material beside a blur and tint fallback`, () => {
      const resolved = resolveMaterial({ preset: row.id, native: true }, "light", {
        macosVersion: "26.0",
      });
      expect(resolved.props.ios).toEqual({ backdropMaterial: row.ios });
      expect(resolved.props.windows).toEqual(
        row.windows ? { backdrop: { material: "blur" } } : undefined,
      );
      expect(resolved.props.android).toEqual(
        row.android === undefined ? undefined : { elevation: row.android },
      );
      // The sidebar and header are opaque; the reading roles keep a low-alpha base or tint.
      expect(resolved.fallbackOpacity).toBe(1);
      expect(resolved.blur).toBeGreaterThan(0);
      expect(resolved.sheen).toEqual([]);
      expect(JSON.stringify(resolved)).not.toContain("glassTintColor");
      const expectedNative: NativeOs[] = [
        "ios",
        "macos",
        ...(row.windows ? ["windows" as const] : []),
      ];
      if (row.id === "system/glass") {
        // Apple's glass replaces the AppKit backdrop on macOS 26.
        expect(resolved.glassEffect).toBe("regular");
        expect(resolved.nativeOn).toEqual(expectedNative);
        expect(resolved.props.macos).toBeUndefined();
      } else {
        expect(resolved.glassEffect).toBeUndefined();
        expect(resolved.nativeOn).toEqual(expectedNative);
        expect(resolved.props.macos?.backdrop.material).toBe(row.macos);
      }
    });
  }

  test("system/glass takes the macOS backdrop before macOS 26", () => {
    const old = resolveMaterial("system/glass", "dark", { macosVersion: "15.6" });
    expect(old.glassEffect).toBeUndefined();
    expect(old.props.macos?.backdrop.material).toBe("popover");
    expect(old.nativeOn).toEqual(["ios", "macos", "windows"]);
  });

  test("system/glass takes Apple's glass on iOS 26 and backdropMaterial before it", () => {
    const current = resolveMaterial("system/glass", "light", {
      platform: "ios",
      iosVersion: "26.0",
    });
    expect(current.glassEffect).toBe("regular");
    expect(current.props.ios).toBeUndefined();
    const old = resolveMaterial("system/glass", "light", {
      platform: "ios",
      iosVersion: "18.6",
    });
    expect(old.glassEffect).toBeUndefined();
    expect(old.props.ios).toEqual({ backdropMaterial: "regular" });
  });

  test("native:false forces the fallback everywhere, including the iOS recipe", () => {
    for (const row of table) {
      const resolved = resolveMaterial({ preset: row.id, native: false }, "light");
      expect(resolved.props).toEqual({});
      expect(resolved.nativeOn).toEqual([]);
      expect(resolved.glassEffect).toBeUndefined();
      expect(resolved.fallbackOpacity).toBe(1);
    }
  });

  test("a platform set to false opts only that platform out", () => {
    const off = resolveMaterial(
      { preset: "system/menu", native: { windows: false, ios: false } },
      "light",
    );
    expect(off.props.windows).toBeUndefined();
    expect(off.props.ios).toBeUndefined();
    expect(off.props.macos?.backdrop.material).toBe("menu");
    expect(off.nativeOn).toEqual(["macos"]);
    const glass = resolveMaterial(
      { preset: "system/glass", native: { ios: false, macos: false } },
      "light",
    );
    expect(glass.glassEffect).toBeUndefined();
    expect(glass.props.ios).toBeUndefined();
    expect(glass.props.macos).toBeUndefined();
    expect(glass.nativeOn).toEqual(["windows"]);
  });
});
