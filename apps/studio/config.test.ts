import { describe, expect, test } from "nsh/test";

import { readableForeground, toOklchText } from "../../packages/theme/relative-color";
import { defineTheme } from "../../packages/theme/schema";
import {
  BASE_THEMES,
  baseMaterialOf,
  baseParadigmOf,
  baseSeedsOf,
  baseSpecOf,
  defaultConfig,
  effectiveMaterialOf,
  materialChanged,
  materialSummary,
  PARADIGM_AXES,
  PARADIGM_AXIS_NAMES,
  parseConfig,
  pickerColor,
  resetSection,
  resolvedColors,
  sectionChanged,
  toPatch,
  toSource,
  type ConfigSection,
} from "./config";

describe("Theme Studio config", () => {
  test("the default config only extends its base theme", () => {
    const config = defaultConfig();
    expect(config.base).toBe("nsh-gallery");
    expect(config.paradigm).toBeUndefined();
    expect(config.seeds).toBeUndefined();
    expect(config.colors).toBeUndefined();

    const source = toSource(config);
    expect(source).toContain('import { defineTheme } from "shadcn-nsh/theme";');
    expect(source).toContain('import nshGalleryTheme from "shadcn-nsh/themes/nsh-gallery";');
    expect(source).toContain("extends: nshGalleryTheme.spec,");
    expect(source).not.toContain("paradigm:");
    expect(source).not.toContain("seeds:");
    expect(source).not.toContain("tokens:");
    expect(source).not.toContain("font:");

    const patch = toPatch(config, baseSpecOf(config.base));
    expect(patch.extends).toBe(BASE_THEMES["nsh-gallery"].spec);
    expect(patch.paradigm).toBeUndefined();
    expect(patch.seeds).toBeUndefined();
    expect(patch.tokens).toBeUndefined();
  });

  test("unset seed sliders follow the base theme's actual values", () => {
    expect(baseSeedsOf("nsh-gallery")).toEqual({
      radius: 8,
      controlHeight: 28,
      duration: 240,
    });
    expect(baseSeedsOf("material")).toEqual({
      radius: 4,
      controlHeight: 32,
      duration: 250,
    });
    const parsed = parseConfig({ v: 1, base: "material" });
    expect(parsed.seeds).toBeUndefined();
    const source = toSource(parsed);
    expect(source).toContain('import materialTheme from "shadcn-nsh/themes/material";');
    expect(source).not.toContain("seeds:");
  });

  test("a full config round-trips, resolves through defineTheme, and emits its source", () => {
    const config = {
      v: 1,
      base: "apple" as const,
      linkModes: false,
      paradigm: { shape: "pill", motion: "snappy", density: "compact" },
      seeds: { radius: 4, controlHeight: 32, duration: 200 },
      colors: {
        light: { primary: "oklch(0.546 0.245 262.881)", background: "oklch(0.98 0 0)" },
        dark: { primary: "#3b82f6", background: "oklch(0.19 0 0)" },
      },
      font: { sans: "Inter", mono: "Menlo" },
      curve: "circular" as const,
    };
    const parsed = parseConfig(JSON.parse(JSON.stringify(config)));
    expect(parsed).toEqual({
      ...config,
      colors: {
        light: config.colors.light,
        dark: { ...config.colors.dark, primary: toOklchText("#3b82f6") },
      },
    });

    const base = baseSpecOf(config.base);
    const patch = toPatch(parsed, base);
    expect(patch.id).toBe("custom");
    expect(patch.label).toBe("Custom");
    expect(patch.extends).toBe(base);
    expect(patch.paradigm).toEqual(config.paradigm);
    expect(patch.seeds).toEqual(config.seeds);
    expect(patch.tokens?.light?.primary).toBe(config.colors.light.primary);
    // primary moved alone in light mode: its foreground is filled by contrast (a blue → white).
    expect(resolvedColors(parsed).light?.["primary-foreground"]).toBe("oklch(1 0 0)");
    expect(patch.tokens?.dark?.primary).toBe(toOklchText("#3b82f6"));
    expect(resolvedColors(parsed).dark?.["primary-foreground"]).toBe("oklch(0.205 0 0)");
    expect(patch.tokens?.font).toEqual({ sans: "Inter", mono: "Menlo" });
    expect(patch.tokens?.radius).toEqual({ curve: "circular" });

    const theme = defineTheme(patch);
    expect(theme.spec.tokens.light.primary).toBe(config.colors.light.primary);
    expect(theme.spec.tokens.light["primary-foreground"]).toBe("oklch(1 0 0)");
    expect(theme.spec.tokens.radius.control).toBe(4);
    expect(theme.spec.tokens.radius.curve).toBe("circular");
    expect(theme.spec.metrics.height.pointer.md).toBe(32);
    expect(theme.spec.motion.base.duration).toBe(200);
    expect(theme.spec.tokens.font).toEqual({ sans: "Inter", mono: "Menlo" });

    const source = toSource(parsed);
    expect(source).toContain('import appleTheme from "shadcn-nsh/themes/apple";');
    expect(source).toContain("extends: appleTheme.spec,");
    expect(source).toContain('shape: "pill",');
    expect(source).toContain("radius: 4,");
    expect(source).toContain("controlHeight: 32,");
    expect(source).toContain("duration: 200,");
    expect(source).toContain('sans: "Inter",');
    expect(source).toContain('curve: "circular",');
  });

  test("primary foreground is chosen by contrast and an explicit one is kept", () => {
    expect(readableForeground("#000000")).toBe("oklch(1 0 0)");
    expect(readableForeground("#ffffff")).toBe("oklch(0.205 0 0)");
    expect(readableForeground("oklch(0.9 0.15 95)")).toBe("oklch(0.205 0 0)");
    expect(readableForeground("oklch(0.35 0.15 265)")).toBe("oklch(1 0 0)");

    const config = parseConfig({
      v: 1,
      base: "shadcn",
      colors: {
        light: { primary: "#000000", "primary-foreground": "oklch(0.7 0.1 30)" },
        dark: { primary: "#ffffff" },
      },
    });
    const resolved = resolvedColors(config);
    expect(resolved.light?.["primary-foreground"]).toBe("oklch(0.7 0.1 30)");
    expect(resolved.dark?.["primary-foreground"]).toBe("oklch(0.205 0 0)");
    const patch = toPatch(config, baseSpecOf("shadcn"));
    expect(patch.tokens?.light?.primary).toBe("oklch(0 0 0)");
    expect(patch.tokens?.light?.["primary-foreground"]).toBe("oklch(0.7 0.1 30)");
    expect(patch.tokens?.dark?.primary).toBe("oklch(1 0 0)");
    // The shadcn dark base already states the same foreground, so the sparse patch omits it.
    expect(patch.tokens?.dark?.["primary-foreground"]).toBeUndefined();
    expect(defineTheme(patch).spec.tokens.dark["primary-foreground"]).toBe("oklch(0.205 0 0)");
    expect(pickerColor("#3b82f6")).toBe("#3b82f6ff");

    const yellow = parseConfig({ v: 1, base: "shadcn", colors: { light: { primary: "#ffd60a" } } });
    expect(toSource(yellow)).toContain('"primary-foreground": "oklch(0.205 0 0)",');
  });

  test("fields equal to the base theme are left out of both outputs", () => {
    const base = baseSpecOf("shadcn");
    const config = parseConfig({
      v: 1,
      base: "shadcn",
      seeds: { radius: base.tokens.radius.control, duration: base.motion.base.duration },
      colors: {
        light: {
          primary: base.tokens.light.primary,
          "primary-foreground": base.tokens.light["primary-foreground"],
          background: base.tokens.light.background,
        },
      },
      font: { sans: base.tokens.font?.sans },
      curve: base.tokens.radius.curve,
    });
    const patch = toPatch(config, base);
    expect(patch.seeds).toBeUndefined();
    expect(patch.tokens).toBeUndefined();
    const source = toSource(config);
    expect(source).not.toContain("seeds:");
    expect(source).not.toContain("tokens:");
  });

  test("accent inherits by default and only emits when the config overrides it", () => {
    const inherited = parseConfig({ v: 1, base: "apple" });
    expect(inherited.accent).toBeUndefined();
    expect(toSource(inherited)).not.toContain("accent:");
    expect(toPatch(inherited, baseSpecOf("apple")).accent).toBeUndefined();

    const system = parseConfig({ v: 1, base: "shadcn", accent: "system" });
    expect(system.accent).toBe("system");
    expect(toSource(system)).toContain('accent: "system",');
    expect(toPatch(system, baseSpecOf("shadcn")).accent).toBe("system");

    const theme = parseConfig({ v: 1, base: "apple", accent: "theme" });
    expect(theme.accent).toBe("theme");
    expect(toSource(theme)).toContain('accent: "theme",');

    const equal = parseConfig({ v: 1, base: "shadcn", accent: "theme" });
    expect(equal.accent).toBe("theme");
    expect(toSource(equal)).not.toContain("accent:");
  });

  test("invalid fields are dropped and missing fields fall back", () => {
    const parsed = parseConfig({
      v: 1,
      base: "unknown-theme",
      accent: "rainbow",
      linkModes: "yes",
      paradigm: { shape: "pill", motion: "warp", bogus: "x" },
      seeds: { radius: 99, controlHeight: 30, duration: -5 },
      colors: {
        light: { primary: "not-a-color", background: "#fff", bogus: "#000" },
        dark: "nope",
      },
      font: { sans: "Comic Sans MS", mono: "Menlo" },
      curve: "square",
    });
    expect(parsed.base).toBe("nsh-gallery");
    expect(parsed.accent).toBeUndefined();
    expect(parsed.linkModes).toBe(true);
    expect(parsed.paradigm).toEqual({ shape: "pill" });
    expect(parsed.seeds).toBeUndefined();
    expect(parsed.colors).toEqual({ light: { background: "oklch(1 0 0)" } });
    expect(parsed.font).toEqual({ mono: "Menlo" });
    expect(parsed.curve).toBeUndefined();

    expect(parseConfig(null)).toEqual(defaultConfig());
    expect(parseConfig([])).toEqual(defaultConfig());
    expect(parseConfig({ v: 2, base: "apple" })).toEqual(defaultConfig());
    expect(parseConfig({ base: "apple" })).toMatchObject({ base: "apple", linkModes: true });
  });

  test("seed ranges keep defineTheme from throwing", () => {
    // shadcn's touch tier is close to its pointer tier: a high pointer-only seed raises touch.
    for (const radius of [0, 8, 24]) {
      for (const height of [24, 28, 36, 48]) {
        for (const duration of [10, 100, 400]) {
          const config = parseConfig({
            v: 1,
            base: "shadcn",
            seeds: { radius, controlHeight: height, duration },
          });
          expect(() => defineTheme(toPatch(config, baseSpecOf("shadcn")))).not.toThrow();
        }
      }
    }
  });

  test("controlHeight accepts an object seed for the two tiers", () => {
    const config = parseConfig({
      v: 1,
      base: "shadcn",
      seeds: { controlHeight: { pointer: 32, touch: 44 } },
    });
    expect(config.seeds?.controlHeight).toEqual({ pointer: 32, touch: 44 });
    const theme = defineTheme(toPatch(config, baseSpecOf("shadcn")));
    expect(theme.spec.metrics.height.pointer.md).toBe(32);
    expect(theme.spec.metrics.height.touch.md).toBe(44);
  });

  test("each base theme infers a valid paradigm option per axis", () => {
    for (const id of Object.keys(BASE_THEMES)) {
      const base = baseParadigmOf(id as keyof typeof BASE_THEMES);
      for (const axis of PARADIGM_AXIS_NAMES) {
        expect(PARADIGM_AXES[axis]).toContain(base[axis]);
      }
    }
    expect(baseParadigmOf("nsh-gallery")).toMatchObject({
      shape: "rounded",
      elevation: "soft-shadow",
      density: "balanced",
    });
    expect(baseParadigmOf("apple")).toMatchObject({
      stroke: "hairline",
      physics: "droplet",
    });
    expect(baseParadigmOf("winui")).toMatchObject({ physics: "settled", motion: "springy" });
  });

  test("material summary names the blur tier and derived fallback", () => {
    expect(materialSummary({ blur: "regular" })).toBe("regular, frosted fallback");
    expect(materialSummary({ glass: "regular", blur: "regular" })).toBe("regular, liquid fallback");
    expect(materialSummary(undefined)).toBe("no material");
  });

  test("a material override emits a sparse surface patch and source", () => {
    const config = parseConfig({
      v: 1,
      base: "apple",
      materials: { overlay: { blur: "thick" } },
    });
    expect(config.materials).toEqual({ overlay: { blur: "thick" } });
    expect(materialChanged(config, "overlay")).toBe(true);
    expect(materialChanged(config, "modal")).toBe(false);
    expect(effectiveMaterialOf(config, "overlay")).toEqual({ blur: "thick" });
    expect(baseMaterialOf("apple", "overlay")).toEqual({ blur: "regular" });

    const patch = toPatch(config, baseSpecOf("apple"));
    expect(patch.surfaces).toEqual({ overlay: { material: { blur: "thick" } } });
    expect(defineTheme(patch).spec.surfaces.overlay.material).toEqual({ blur: "thick" });
    const source = toSource(config);
    expect(source).toContain("surfaces: {");
    expect(source).toContain("overlay: {");
    expect(source).toContain('blur: "thick",');
  });

  test("material equal to the base is left out of both outputs", () => {
    const config = parseConfig({
      v: 1,
      base: "nsh-gallery",
      materials: { glass: { blur: "regular", glass: "regular" }, overlay: null },
    });
    expect(materialChanged(config, "glass")).toBe(false);
    expect(materialChanged(config, "overlay")).toBe(false);
    const patch = toPatch(config, baseSpecOf("nsh-gallery"));
    expect(patch.surfaces).toBeUndefined();
    expect(toSource(config)).not.toContain("surfaces:");
  });

  test("turning glass off on a glass base role resolves a material without glass", () => {
    const base = baseSpecOf("nsh-gallery");
    expect(base.surfaces.glass.material).toEqual({ glass: "regular", blur: "regular" });
    const config = parseConfig({
      v: 1,
      base: "nsh-gallery",
      materials: { glass: { blur: "regular" } },
    });
    const patch = toPatch(config, base);
    expect(patch.surfaces).toEqual({ glass: { material: { blur: "regular" } } });
    const material = defineTheme(patch).spec.surfaces.glass.material;
    expect(material).toEqual({ blur: "regular" });
    expect(material && "glass" in material).toBe(false);
  });

  test("a null material override resolves to no material", () => {
    const config = parseConfig({ v: 1, base: "apple", materials: { overlay: null } });
    expect(config.materials).toEqual({ overlay: null });
    expect(materialChanged(config, "overlay")).toBe(true);
    expect(effectiveMaterialOf(config, "overlay")).toBeNull();
    const patch = toPatch(config, baseSpecOf("apple"));
    expect(patch.surfaces).toEqual({ overlay: { material: null } });
    expect(defineTheme(patch).spec.surfaces.overlay.material).toBeNull();
    expect(toSource(config)).toContain("material: null,");
  });

  test("a material override keeps the base role's tint", () => {
    const base = baseSpecOf("apple");
    const synthetic = {
      ...base,
      surfaces: {
        ...base.surfaces,
        overlay: {
          ...base.surfaces.overlay,
          material: { blur: "regular" as const, tint: "primary" as const },
        },
      },
    };
    const config = parseConfig({
      v: 1,
      base: "apple",
      materials: { overlay: { blur: "thick", glass: "clear" } },
    });
    const patch = toPatch(config, synthetic);
    expect(patch.surfaces).toEqual({
      overlay: { material: { blur: "thick", glass: "clear", tint: "primary" } },
    });
    expect(defineTheme(patch).spec.surfaces.overlay.material).toEqual({
      blur: "thick",
      glass: "clear",
      tint: "primary",
    });
  });

  test("invalid material fields are dropped and null is kept", () => {
    const parsed = parseConfig({
      v: 1,
      base: "nsh-gallery",
      materials: {
        bogus: { blur: "thin" },
        chrome: { blur: "huge" },
        overlay: { blur: "regular", glass: "fancy" },
        modal: null,
        hint: "thin",
        glass: { blur: "thin", glass: "clear", extra: 1 },
      },
    });
    expect(parsed.materials).toEqual({
      overlay: { blur: "regular" },
      modal: null,
      glass: { blur: "thin", glass: "clear" },
    });
  });

  test("section Reset clears only its section and leaves the rest alone", () => {
    const full = parseConfig({
      v: 1,
      base: "apple",
      linkModes: false,
      accent: "system",
      paradigm: { shape: "pill" },
      seeds: { radius: 4, controlHeight: 32, duration: 200 },
      colors: { light: { primary: "oklch(0.546 0.245 262.881)" } },
      font: { sans: "Inter" },
      curve: "circular",
      materials: { overlay: { blur: "thick" } },
    });
    const sections: ConfigSection[] = [
      "theme",
      "seeds",
      "colors",
      "paradigm",
      "materials",
      "fonts",
    ];
    for (const section of sections) expect(sectionChanged(full, section)).toBe(true);

    const afterTheme = resetSection(full, "theme");
    expect(afterTheme.base).toBe("nsh-gallery");
    expect(afterTheme.accent).toBeUndefined();
    expect(afterTheme.seeds?.radius).toBe(4);
    expect(afterTheme.colors?.light?.primary).toBe(full.colors?.light?.primary);
    expect(afterTheme.paradigm?.shape).toBe("pill");
    expect(afterTheme.font?.sans).toBe("Inter");
    expect(afterTheme.curve).toBe("circular");
    expect(afterTheme.materials).toEqual(full.materials);

    const afterSeeds = resetSection(full, "seeds");
    expect(afterSeeds.seeds).toBeUndefined();
    expect(afterSeeds.curve).toBeUndefined();
    expect(afterSeeds.paradigm?.shape).toBe("pill");
    expect(afterSeeds.font?.sans).toBe("Inter");

    const afterColors = resetSection(full, "colors");
    expect(afterColors.colors).toBeUndefined();
    expect(afterColors.linkModes).toBe(false);
    expect(afterColors.seeds?.radius).toBe(4);
    expect(afterColors.paradigm?.shape).toBe("pill");
    expect(afterColors.font?.sans).toBe("Inter");

    const afterParadigm = resetSection(full, "paradigm");
    expect(afterParadigm.paradigm).toBeUndefined();
    expect(afterParadigm.font?.sans).toBe("Inter");

    const afterMaterials = resetSection(full, "materials");
    expect(afterMaterials.materials).toBeUndefined();
    expect(afterMaterials.seeds?.radius).toBe(4);
    expect(afterMaterials.paradigm?.shape).toBe("pill");
    expect(afterMaterials.font?.sans).toBe("Inter");

    const afterFonts = resetSection(full, "fonts");
    expect(afterFonts.font).toBeUndefined();
    expect(afterFonts.paradigm?.shape).toBe("pill");
    expect(afterFonts.materials).toEqual(full.materials);
  });
});
