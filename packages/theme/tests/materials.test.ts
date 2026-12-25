import { describe, expect, test } from "bun:test";

import {
  clampIntensity,
  DEFAULT_MATERIAL_INTENSITY,
  effectiveMaterialOpacity,
  MATERIAL_LINUX_FLOOR,
  MATERIAL_READ_FLOOR,
  materialOf,
  materials,
  resolveMaterialIntensity,
} from "../materials";
import { defineTheme } from "../schema";
import { nshGallery } from "../themes";
import { baseSpec } from "../themes/nsh-gallery";

const theme = (overrides?: unknown, surfaces?: unknown) =>
  defineTheme({
    id: "test-materials",
    label: "Test Materials",
    extends: baseSpec,
    ...(overrides === undefined ? {} : { materials: overrides }),
    ...(surfaces === undefined ? {} : { surfaces }),
  } as never);

describe("materials", () => {
  test("the built-in table has the three materials and their fields", () => {
    expect(Object.keys(materials)).toEqual(["glass-regular", "glass-clear", "acrylic"]);
    expect(materials["glass-regular"]).toEqual({
      glass: "regular",
      ios: "regular",
      blur: 12,
      saturate: 1.33,
      opacity: { light: 0.62, dark: 0.75 },
    });
    expect(materials["glass-clear"]).toEqual({
      glass: "clear",
      ios: "ultraThin",
      blur: 4,
      saturate: 1.25,
      opacity: { light: 0.5, dark: 0.75 },
    });
    expect(materials.acrylic).toEqual({
      ios: "regular",
      blur: 24,
      saturate: 1.36,
      opacity: { light: 0.7, dark: 0.78 },
    });
    expect("glass" in materials.acrylic).toBe(false);
    expect(DEFAULT_MATERIAL_INTENSITY).toBe(0.5);
  });

  test("a theme override replaces only the fields it writes and leaves the table alone", () => {
    const overridden = theme({
      acrylic: { blur: 30, opacity: { light: 0.5, dark: 0.6 } },
    });
    const plain = theme();
    const resolved = materialOf(overridden, "acrylic");
    expect(resolved).toMatchObject({
      name: "acrylic",
      blur: 30,
      saturate: 1.36,
      opacity: { light: 0.5, dark: 0.6 },
      ios: "regular",
      intensity: 0.5,
    });
    expect(materialOf(plain, "acrylic")).toEqual(materialOf(nshGallery, "acrylic"));
    expect(materials.acrylic).toMatchObject({
      blur: 24,
      saturate: 1.36,
      opacity: { light: 0.7, dark: 0.78 },
    });
  });

  test("materialOf rejects an unknown name", () => {
    expect(() => materialOf(nshGallery, "glass")).toThrow('unknown material "glass"');
    expect(() => materialOf(nshGallery, "mica")).toThrow('unknown material "mica"');
  });

  test("resolveMaterialIntensity scales below 0.5 and blends above it", () => {
    for (const own of [0.5, 0.2, 1]) {
      for (const global of [0, 0.25, 0.5, 0.75, 1]) {
        expect(resolveMaterialIntensity(global, own)).toBeCloseTo(
          global <= 0.5 ? own * 2 * global : own + (1 - own) * (2 * global - 1),
          10,
        );
      }
      expect(resolveMaterialIntensity(0, own)).toBe(0);
      expect(resolveMaterialIntensity(1, own)).toBe(1);
      expect(resolveMaterialIntensity(0.5, own)).toBe(own);
      const steps = [0, 0.25, 0.5, 0.75, 1].map((global) => resolveMaterialIntensity(global, own));
      if (own === 1) expect(steps).toEqual([0, 0.5, 1, 1, 1]);
      else
        for (let i = 1; i < steps.length; i++) {
          expect(steps[i]!).toBeGreaterThan(steps[i - 1]!);
        }
    }
  });

  test("clampIntensity keeps values in 0..1 and falls back for non-finite numbers", () => {
    expect(clampIntensity(0)).toBe(0);
    expect(clampIntensity(1)).toBe(1);
    expect(clampIntensity(0.3)).toBe(0.3);
    expect(clampIntensity(-1)).toBe(0);
    expect(clampIntensity(2)).toBe(1);
    expect(clampIntensity(Number.NaN)).toBe(0.5);
    expect(clampIntensity(Number.POSITIVE_INFINITY)).toBe(0.5);
    expect(clampIntensity(Number.NEGATIVE_INFINITY)).toBe(0.5);
  });

  test("glass-class materials follow the glass curve at 0 and 1", () => {
    const at = (name: "glass-regular" | "glass-clear", intensity: number) =>
      materialOf(nshGallery, name, intensity);

    expect(at("glass-regular", 0)).toMatchObject({
      blur: 4.444,
      opacity: { light: 0.248, dark: 0.3 },
      glass: "regular",
      saturate: 1.33,
    });
    expect(at("glass-regular", 1)).toMatchObject({
      blur: 32.4,
      opacity: { light: 0.905, dark: 0.938 },
      glass: "regular",
    });

    expect(at("glass-clear", 0)).toMatchObject({
      blur: 1.481,
      opacity: { light: 0.2, dark: 0.3 },
      glass: "clear",
      saturate: 1.25,
    });
    expect(at("glass-clear", 1)).toMatchObject({
      blur: 10.8,
      opacity: { light: 0.875, dark: 0.938 },
      glass: "clear",
    });
  });

  test("acrylic follows its own curve and stays acrylic", () => {
    const at = (intensity: number) => materialOf(nshGallery, "acrylic", intensity);
    expect(at(0)).toMatchObject({
      blur: 16,
      opacity: { light: 0.28, dark: 0.312 },
      ios: "ultraThin",
    });
    expect(at(1)).toMatchObject({
      blur: 36,
      opacity: { light: 0.88, dark: 0.912 },
      ios: "thick",
    });
    expect("glass" in at(1)).toBe(false);
  });

  test("saturate does not move with intensity", () => {
    for (const name of ["glass-regular", "glass-clear", "acrylic"] as const) {
      for (const intensity of [0, 0.25, 0.5, 0.75, 1]) {
        expect(materialOf(nshGallery, name, intensity).saturate).toBe(materials[name].saturate);
      }
    }
  });

  test("iOS steps by intensity and keeps reading layers at least regular", () => {
    const ios = (
      name: "glass-regular" | "glass-clear" | "acrylic",
      intensity: number,
      reading = false,
    ) => materialOf(nshGallery, name, intensity, { reading }).ios;

    expect(ios("glass-regular", 0.19)).toBe("ultraThin");
    expect(ios("glass-regular", 0.2)).toBe("thin");
    expect(ios("glass-regular", 0.39)).toBe("thin");
    expect(ios("glass-regular", 0.4)).toBe("regular");
    expect(ios("glass-regular", 0.75)).toBe("regular");
    expect(ios("glass-regular", 0.76)).toBe("thick");

    expect(ios("glass-clear", 0)).toBe("ultraThin");
    expect(ios("glass-clear", 0.2)).toBe("ultraThin");
    expect(ios("glass-clear", 0.75)).toBe("ultraThin");
    expect(ios("glass-clear", 0.76)).toBe("thin");
    expect(ios("glass-clear", 1)).toBe("thin");

    expect(ios("glass-clear", 1, true)).toBe("regular");
    expect(ios("glass-regular", 0, true)).toBe("regular");
    expect(ios("acrylic", 1, true)).toBe("thick");
  });

  test("reading layers and Linux raise the effective CSS opacity to their floors", () => {
    const clear0 = materialOf(nshGallery, "glass-clear", 0);
    expect(effectiveMaterialOpacity(clear0, "light")).toBe(0.2);
    expect(effectiveMaterialOpacity(clear0, "light", { reading: true })).toBe(
      MATERIAL_READ_FLOOR.light,
    );
    expect(effectiveMaterialOpacity(clear0, "light", { linux: true })).toBe(
      MATERIAL_LINUX_FLOOR.light,
    );
    expect(effectiveMaterialOpacity(clear0, "dark", { linux: true })).toBe(
      MATERIAL_LINUX_FLOOR.dark,
    );
    const acrylic1 = materialOf(nshGallery, "acrylic", 1);
    expect(effectiveMaterialOpacity(acrylic1, "light")).toBe(0.88);
    expect(effectiveMaterialOpacity(acrylic1, "dark")).toBe(0.912);
    expect(effectiveMaterialOpacity(acrylic1, "dark", { reading: true })).toBe(
      MATERIAL_READ_FLOOR.dark,
    );
  });

  test("the schema rejects unknown materials, old material fields and old names", () => {
    expect(() => theme({ custom: { blur: 10 } })).toThrow('unknown material "custom"');
    expect(() => theme({ glass: { blur: 10 } })).toThrow('unknown material "glass"');
    expect(() => theme({ mica: { blur: 10 } })).toThrow('unknown material "mica"');
    expect(() => theme({ acrylic: { ios: "regular" } })).toThrow(
      'material "acrylic" has unknown field "ios"',
    );
    expect(() => theme({ acrylic: { tint: { color: "primary", alpha: 0.1 } } })).toThrow(
      'material "acrylic" has unknown field "tint"',
    );
    expect(() => theme({ acrylic: { blur: 0 } })).toThrow(
      'material "acrylic" blur must be a positive number',
    );
    expect(() => theme({ acrylic: { saturate: -1 } })).toThrow(
      'material "acrylic" saturate must be a non-negative number',
    );
    expect(() => theme({ acrylic: { opacity: { light: 1.5, dark: 0.5 } } })).toThrow(
      'material "acrylic" opacity needs light and dark between 0 and 1',
    );
    expect(() => theme(undefined, { card: { material: "glass-regular" } })).toThrow(
      "surfaces.card.material is only allowed on chrome, overlay, modal, hint and dock",
    );
    expect(() => theme(undefined, { card: { intensity: 0.5 } })).toThrow(
      "surfaces.card.intensity is only allowed on chrome, overlay, modal, hint and dock",
    );
    expect(() => theme(undefined, { dock: { material: "glass" } })).toThrow(
      'surface "dock" uses unknown material "glass"',
    );
  });

  test("the schema bounds surface intensity at every level", () => {
    expect(() => theme(undefined, { chrome: { intensity: -0.1 } })).toThrow(
      "surfaces.chrome.intensity must be between 0 and 1",
    );
    expect(() => theme(undefined, { chrome: { intensity: 1.1 } })).toThrow(
      "surfaces.chrome.intensity must be between 0 and 1",
    );
    expect(() => theme(undefined, { chrome: { light: { intensity: 2 } } })).toThrow(
      "surfaces.chrome.light.intensity must be between 0 and 1",
    );
    expect(() => theme(undefined, { dock: { dark: { intensity: -1 } } })).toThrow(
      "surfaces.dock.dark.intensity must be between 0 and 1",
    );
    expect(() => theme(undefined, { dock: { intensity: 0.75 } })).not.toThrow();
  });
});
