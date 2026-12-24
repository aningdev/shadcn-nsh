import { describe, expect, test } from "bun:test";

import {
  defineMaterials,
  hasMaterial,
  type MaterialDefinition,
  materialOf,
  materials,
  tintOf,
} from "../materials";
import { defineTheme } from "../schema";
import { ALL_THEMES } from "../themes";
import { baseSpec } from "../themes/nsh-gallery";

describe("materials", () => {
  test("the built-in table has the seven materials and their system fields", () => {
    expect(Object.keys(materials)).toEqual([
      "clear",
      "glass",
      "mist",
      "frosted",
      "acrylic",
      "smoked",
      "mica",
    ]);
    expect(materials.clear).toMatchObject({
      glass: "clear",
      ios: "ultraThin",
      blur: 4,
      saturate: 1.25,
    });
    expect(materials.glass).toMatchObject({
      glass: "regular",
      ios: "regular",
      blur: 12,
      saturate: 1.33,
    });
    expect(materials.mist).toMatchObject({
      glass: "regular",
      ios: "chrome",
      blur: 18,
      saturate: 1.31,
    });
    expect(materials.frosted).toMatchObject({
      glass: "regular",
      ios: "thick",
      blur: 22,
      saturate: 1.35,
    });
    expect(materials.acrylic).toMatchObject({ ios: "regular", blur: 24, saturate: 1.36 });
    expect(materials.smoked).toMatchObject({ ios: "thick", blur: 20, saturate: 1.24 });
    expect(materials.mica).toMatchObject({ ios: "thick", blur: 36, saturate: 1.2 });
    expect(materials.clear.tint).toBeUndefined();
    expect(materials.acrylic.glass).toBeUndefined();
    expect(tintOf(materials.mist, "light")).toEqual({ fill: 0.452 });
    expect(tintOf(materials.mist, "dark")).toEqual({ fill: 0.484 });
    expect(tintOf(materials.frosted, "light")).toEqual({ fill: 0.493 });
    expect(tintOf(materials.frosted, "dark")).toEqual({ fill: 0.527 });
    expect(tintOf(materials.smoked, "light")).toEqual({ color: "foreground", alpha: 0.14 });
    expect(tintOf(materials.smoked, "dark")).toEqual({ color: "background", alpha: 0.3 });
    for (const material of Object.values(materials)) {
      expect(material.opacity.light).toBeGreaterThan(0);
      expect(material.opacity.dark).toBeGreaterThan(0);
    }
  });

  test("extends rejects unknown parents, cycles and a root without ios", () => {
    expect(() => defineMaterials({ orphan: { extends: "missing" } })).toThrow(
      'unknown material parent "missing"',
    );
    expect(() =>
      defineMaterials({
        first: { extends: "second" },
        second: { extends: "first" },
      }),
    ).toThrow(/cycle/);
    expect(() => defineMaterials({ bare: {} as unknown as MaterialDefinition })).toThrow(
      'material "bare" needs ios',
    );
  });

  test("a theme override changes only that theme", () => {
    const overridden = defineTheme({
      id: "override-only",
      label: "Override Only",
      extends: baseSpec,
      materials: { glass: { ios: "chrome" } },
    });
    const plain = defineTheme({ id: "override-plain", label: "Plain", extends: baseSpec });
    expect(materialOf(overridden, "glass").ios).toBe("chrome");
    expect(materialOf(plain, "glass").ios).toBe("regular");
    expect(materials.glass.ios).toBe("regular");
  });

  test("a custom material with a tint resolves in every shipped theme", () => {
    const custom = defineMaterials({
      base: { ios: "regular", blur: 10, saturate: 1.2, opacity: { light: 0.6, dark: 0.7 } },
      "test-custom": {
        extends: "base",
        tint: { color: "primary", alpha: 0.12 },
      },
    });
    // Defining another table leaves the library's own alone.
    expect(hasMaterial("test-custom")).toBe(false);
    expect(hasMaterial("toString")).toBe(false);
    expect(custom["test-custom"].tint).toEqual({ color: "primary", alpha: 0.12 });

    for (const theme of ALL_THEMES) {
      const resolved = materialOf(theme, "test-custom", custom);
      expect(resolved.name).toBe("test-custom");
      expect(resolved.ios).toBe("regular");
      expect(tintOf(resolved, "light")).toEqual({ color: "primary", alpha: 0.12 });
    }
  });

  test("a theme override rejects unknown fields and malformed platform values", () => {
    expect(() =>
      defineTheme({
        extends: baseSpec,
        id: "test-extra-material",
        label: "Test Extra Material",
        materials: {
          custom: { ios: "regular", blur: 10, saturate: 1.2, opacity: { light: 0.6, dark: 0.7 } },
        } as never,
      }),
    ).toThrow('unknown material "custom"');
    expect(() =>
      defineTheme({
        extends: baseSpec,
        id: "test-bad-field",
        label: "Test Bad Field",
        materials: { glass: { glow: 4 } } as never,
      }),
    ).toThrow('unknown field "glow"');
    expect(() =>
      defineTheme({
        extends: baseSpec,
        id: "test-bad-ios",
        label: "Test Bad iOS",
        materials: { glass: { ios: 4 } } as never,
      }),
    ).toThrow("ios needs a material name");
  });
});
