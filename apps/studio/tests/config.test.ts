import { describe, expect, test } from "nsh/test";

import { readableForeground, toOklchText } from "../../../packages/theme/relative-color";
import { defineTheme } from "../../../packages/theme/schema";
import {
  BASE_THEMES,
  baseIntensityOf,
  baseMaterialOf,
  baseParadigmOf,
  baseSeedsOf,
  baseSpecOf,
  type ConfigSection,
  defaultConfig,
  effectiveIntensityOf,
  effectiveMaterialOf,
  intensityChanged,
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
} from "../lib/config";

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
      paradigm: { corner: "full", speed: "fast", size: "sm" },
      seeds: { radius: 4, controlHeight: 32, duration: 200 },
      colors: {
        light: { primary: "oklch(0.546 0.245 262.881)", background: "oklch(0.98 0 0)" },
        dark: { primary: "#3b82f6", background: "oklch(0.19 0 0)" },
      },
      font: { sans: "Inter", mono: "Menlo" },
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

    const theme = defineTheme(patch);
    expect(theme.spec.tokens.light.primary).toBe(config.colors.light.primary);
    expect(theme.spec.tokens.light["primary-foreground"]).toBe("oklch(1 0 0)");
    expect(theme.spec.tokens.radius.control).toBe(4);
    expect(theme.spec.controls.button.corner.md).toBe("full");
    expect(theme.spec.metrics.height.pointer.md).toBe(32);
    expect(theme.spec.motion.base.duration).toBe(200);
    expect(theme.spec.tokens.font).toEqual({ sans: "Inter", mono: "Menlo" });

    const source = toSource(parsed);
    expect(source).toContain('import appleTheme from "shadcn-nsh/themes/apple";');
    expect(source).toContain("extends: appleTheme.spec,");
    expect(source).toContain('corner: "full",');
    expect(source).toContain('speed: "fast",');
    expect(source).toContain('size: "sm",');
    expect(source).toContain("radius: 4,");
    expect(source).toContain("controlHeight: 32,");
    expect(source).toContain("duration: 200,");
    expect(source).toContain('sans: "Inter",');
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
    expect(pickerColor("#3b82f6")).toBe("#3b82f6");
    expect(pickerColor("#3b82f680")).toBe("#3b82f680");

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
      paradigm: { corner: "full", speed: "warp", bogus: "x" },
      seeds: { radius: 99, controlHeight: 30, duration: -5 },
      colors: {
        light: { primary: "not-a-color", background: "#fff", bogus: "#000" },
        dark: "nope",
      },
      font: { sans: "Comic Sans MS", mono: "Menlo" },
    });
    expect(parsed.base).toBe("nsh-gallery");
    expect(parsed.accent).toBeUndefined();
    expect(parsed.linkModes).toBe(true);
    expect(parsed.paradigm).toEqual({ corner: "full" });
    expect(parsed.seeds).toBeUndefined();
    expect(parsed.colors).toEqual({ light: { background: "oklch(1 0 0)" } });
    expect(parsed.font).toEqual({ mono: "Menlo" });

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
      corner: "md",
      size: "md",
      shadow: "md",
      speed: "normal",
      bounce: "none",
    });
    expect(baseParadigmOf("apple")).toMatchObject({
      border: "thin",
      shadow: "sm",
      bounce: "high",
    });
    expect(baseParadigmOf("winui")).toMatchObject({
      border: "regular",
      interaction: "underline",
      bounce: "none",
    });
  });

  test("material summary names the material or none", () => {
    expect(materialSummary("acrylic")).toBe("acrylic");
    expect(materialSummary("glass-clear")).toBe("glass-clear");
    expect(materialSummary(null)).toBe("no material");
    expect(materialSummary(undefined)).toBe("no material");
  });

  test("a role's intensity is kept only where it differs from the base's", () => {
    const base = baseSpecOf("apple");
    expect(baseIntensityOf("apple", "modal")).toBe(1);
    expect(baseIntensityOf("apple", "overlay")).toBe(0.5);
    const config = parseConfig({
      v: 1,
      base: "apple",
      intensities: { modal: 0.8, overlay: 0.5 },
    });
    expect(config.intensities).toEqual({ modal: 0.8, overlay: 0.5 });
    expect(effectiveIntensityOf(config, "modal")).toBe(0.8);
    expect(effectiveIntensityOf(config, "overlay")).toBe(0.5);
    expect(intensityChanged(config, "modal")).toBe(true);
    expect(intensityChanged(config, "overlay")).toBe(false);
    expect(sectionChanged(config, "surfaces")).toBe(true);
    const patch = toPatch(config, base);
    expect(patch.surfaces).toEqual({ modal: { intensity: 0.8 } });
    expect(defineTheme(patch).spec.surfaces.modal.intensity).toBe(0.8);
    expect(toSource(config)).toContain("intensity: 0.8,");
    expect(resetSection(config, "surfaces").intensities).toBeUndefined();
    const same = parseConfig({ v: 1, base: "apple", intensities: { modal: 1 } });
    expect(intensityChanged(same, "modal")).toBe(false);
    expect(toPatch(same, base).surfaces).toBeUndefined();
    expect(toSource(same)).not.toContain("intensity:");
  });

  test("a material override emits a sparse surface patch and source", () => {
    const config = parseConfig({
      v: 1,
      base: "apple",
      materials: { overlay: "glass-regular" },
    });
    expect(config.materials).toEqual({ overlay: "glass-regular" });
    expect(materialChanged(config, "overlay")).toBe(true);
    expect(materialChanged(config, "modal")).toBe(false);
    expect(effectiveMaterialOf(config, "overlay")).toBe("glass-regular");
    expect(baseMaterialOf("apple", "overlay")).toBe("acrylic");

    const patch = toPatch(config, baseSpecOf("apple"));
    expect(patch.surfaces).toEqual({ overlay: { material: "glass-regular" } });
    expect(defineTheme(patch).spec.surfaces.overlay.material).toBe("glass-regular");
    const source = toSource(config);
    expect(source).toContain("surfaces: {");
    expect(source).toContain("overlay: {");
    expect(source).toContain('material: "glass-regular",');
  });

  test("material equal to the base is left out of both outputs", () => {
    const config = parseConfig({
      v: 1,
      base: "nsh-gallery",
      materials: { dock: "glass-regular", overlay: null },
    });
    expect(materialChanged(config, "dock")).toBe(false);
    expect(materialChanged(config, "overlay")).toBe(false);
    const patch = toPatch(config, baseSpecOf("nsh-gallery"));
    expect(patch.surfaces).toBeUndefined();
    expect(toSource(config)).not.toContain("surfaces:");
  });

  test("unknown roles, old names and invalid intensities are dropped", () => {
    const config = parseConfig({
      v: 1,
      base: "nsh-gallery",
      materials: {
        dock: "glass-regular",
        glass: "glass-regular",
        overlay: "mica",
        modal: "not-a-material",
        chrome: { blur: 4 },
      },
      intensities: {
        dock: 0.25,
        glass: 0.4,
        chrome: 2,
        modal: "0.5",
        overlay: Number.NaN,
        hint: -0.1,
        bogus: 0.6,
      },
    });
    expect(config.materials).toEqual({ dock: "glass-regular" });
    expect(config.intensities).toEqual({ dock: 0.25 });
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

  test("a material override replaces the base role's material name", () => {
    const config = parseConfig({
      v: 1,
      base: "apple",
      materials: { overlay: "glass-clear" },
    });
    const patch = toPatch(config, baseSpecOf("apple"));
    expect(patch.surfaces).toEqual({ overlay: { material: "glass-clear" } });
    expect(defineTheme(patch).spec.surfaces.overlay.material).toBe("glass-clear");
  });

  test("invalid material names are dropped and null is kept", () => {
    const parsed = parseConfig({
      v: 1,
      base: "nsh-gallery",
      materials: {
        bogus: "thin",
        chrome: "huge",
        overlay: "acrylic",
        modal: null,
        hint: "glass-clear",
        dock: 1,
      },
    });
    expect(parsed.materials).toEqual({
      overlay: "acrylic",
      modal: null,
      hint: "glass-clear",
    });
  });

  test("section Reset clears only its section and leaves the rest alone", () => {
    const full = parseConfig({
      v: 1,
      base: "apple",
      linkModes: false,
      accent: "system",
      paradigm: { corner: "full" },
      seeds: { radius: 4, controlHeight: 32, duration: 200 },
      colors: { light: { primary: "oklch(0.546 0.245 262.881)" } },
      font: { sans: "Inter" },
      materials: { overlay: "glass-regular" },
      intensities: { modal: 0.8 },
    });
    const sections: ConfigSection[] = ["theme", "seeds", "colors", "paradigm", "surfaces", "fonts"];
    for (const section of sections) expect(sectionChanged(full, section)).toBe(true);

    const afterTheme = resetSection(full, "theme");
    expect(afterTheme.base).toBe("nsh-gallery");
    expect(afterTheme.accent).toBeUndefined();
    expect(afterTheme.seeds?.radius).toBe(4);
    expect(afterTheme.colors?.light?.primary).toBe(full.colors?.light?.primary);
    expect(afterTheme.paradigm?.corner).toBe("full");
    expect(afterTheme.font?.sans).toBe("Inter");
    expect(afterTheme.materials).toEqual(full.materials);

    const afterSeeds = resetSection(full, "seeds");
    expect(afterSeeds.seeds).toBeUndefined();
    expect(afterSeeds.paradigm?.corner).toBe("full");
    expect(afterSeeds.font?.sans).toBe("Inter");

    const afterColors = resetSection(full, "colors");
    expect(afterColors.colors).toBeUndefined();
    expect(afterColors.linkModes).toBe(false);
    expect(afterColors.seeds?.radius).toBe(4);
    expect(afterColors.paradigm?.corner).toBe("full");
    expect(afterColors.font?.sans).toBe("Inter");

    const afterParadigm = resetSection(full, "paradigm");
    expect(afterParadigm.paradigm).toBeUndefined();
    expect(afterParadigm.font?.sans).toBe("Inter");

    const afterSurfaces = resetSection(full, "surfaces");
    expect(afterSurfaces.materials).toBeUndefined();
    expect(afterSurfaces.intensities).toBeUndefined();
    expect(afterSurfaces.seeds?.radius).toBe(4);
    expect(afterSurfaces.paradigm?.corner).toBe("full");
    expect(afterSurfaces.font?.sans).toBe("Inter");

    const afterFonts = resetSection(full, "fonts");
    expect(afterFonts.font).toBeUndefined();
    expect(afterFonts.paradigm?.corner).toBe("full");
    expect(afterFonts.materials).toEqual(full.materials);
    expect(afterFonts.intensities).toEqual(full.intensities);
  });
});
