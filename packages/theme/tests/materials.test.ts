import { describe, expect, test } from "bun:test";

import {
  defineMaterials,
  hasMaterial,
  materialOf,
  materials,
  tintOf,
  type MaterialDefinition,
} from "../materials";
import { defineTheme } from "../schema";
import { ALL_THEMES } from "../themes";
import { baseSpec } from "../themes/nsh-gallery";

describe("materials", () => {
  test("the built-in table has the eight materials and their system fields", () => {
    expect(Object.keys(materials)).toEqual([
      "clear",
      "regular",
      "thick",
      "glass",
      "glass-clear",
      "glass-tinted",
      "glass-frosted",
      "glass-bar",
    ]);
    expect(materials.clear.ios).toBe("thin");
    expect(materials.regular.ios).toBe("regular");
    expect(materials.thick.ios).toBe("thick");
    expect(materials.glass.ios).toBe("regular");
    expect(materials.glass.glass).toBe("regular");
    expect(materials["glass-clear"].glass).toBe("clear");
    expect(materials["glass-clear"].ios).toBe("ultraThin");
    expect(materials["glass-clear"].tint).toBeUndefined();
    expect(materials["glass-tinted"].ios).toBe("regular");
    expect(tintOf(materials["glass-tinted"], "light")).toEqual({ color: "card", alpha: 0.336 });
    expect(tintOf(materials["glass-tinted"], "dark")).toEqual({ color: "card", alpha: 0.36 });
    expect(materials["glass-frosted"].ios).toBe("thick");
    expect(tintOf(materials["glass-frosted"], "light")).toEqual({ color: "card", alpha: 0.493 });
    expect(tintOf(materials["glass-frosted"], "dark")).toEqual({ color: "card", alpha: 0.527 });
    expect(materials["glass-bar"].ios).toBe("chrome");
    expect(tintOf(materials["glass-bar"], "light")).toEqual({ color: "card", alpha: 0.452 });
    expect(tintOf(materials["glass-bar"], "dark")).toEqual({ color: "card", alpha: 0.484 });
    for (const material of Object.values(materials)) {
      expect(material.windows.opacity).toEqual({ light: 0.85, dark: 0.96 });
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
      materials: { regular: { ios: "chrome" } },
    });
    const plain = defineTheme({ id: "override-plain", label: "Plain", extends: baseSpec });
    expect(materialOf(overridden, "regular").ios).toBe("chrome");
    expect(materialOf(plain, "regular").ios).toBe("regular");
    expect(materials.regular.ios).toBe("regular");
  });

  test("a custom material with a tint resolves in every shipped theme", () => {
    const custom = defineMaterials({
      base: { ios: "regular" },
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
        materials: { custom: { ios: "regular" } } as never,
      }),
    ).toThrow('unknown material "custom"');
    expect(() =>
      defineTheme({
        extends: baseSpec,
        id: "test-bad-field",
        label: "Test Bad Field",
        materials: { regular: { blur: 4 } } as never,
      }),
    ).toThrow('unknown field "blur"');
    expect(() =>
      defineTheme({
        extends: baseSpec,
        id: "test-bad-ios",
        label: "Test Bad iOS",
        materials: { regular: { ios: 4 } } as never,
      }),
    ).toThrow("ios needs a material name");
  });
});
