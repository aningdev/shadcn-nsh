import { describe, expect, test } from "bun:test";

import { validateThemeInvariants } from "../../../scripts/theme/invariants";
import { expandParadigm, type ThemeParadigm } from "../paradigm";
import { defineTheme } from "../schema";
import { baseSpec } from "../themes/nsh-gallery";

const base = baseSpec;

const themed = (id: string, paradigm: ThemeParadigm) =>
  defineTheme({
    id,
    label: id,
    extends: base,
    paradigm,
  });

const ELEVATIONS = ["flat", "hairline", "soft-shadow"] as const;
const MATERIALS = ["none", "vibrancy", "liquid-glass", "fluent-acrylic", "fluent-mica"] as const;
const SHAPES = ["sharp", "rounded", "soft", "pill"] as const;
const STROKES = ["crisp", "hairline", "translucent"] as const;
const MOTIONS = ["snappy", "fluid", "springy", "instant"] as const;
const FEEDBACKS = ["tint", "underline", "lift", "ring"] as const;
const DENSITIES = ["compact", "balanced", "airy"] as const;

describe("expandParadigm", () => {
  test("every single axis value passes the theme invariants", () => {
    const cases: ThemeParadigm[] = [
      ...ELEVATIONS.map((elevation) => ({ elevation })),
      ...MATERIALS.map((material) => ({ material })),
      ...SHAPES.map((shape) => ({ shape })),
      ...STROKES.map((stroke) => ({ stroke })),
      ...MOTIONS.map((motion) => ({ motion })),
      ...FEEDBACKS.map((feedback) => ({ feedback })),
      ...DENSITIES.map((density) => ({ density })),
    ];
    for (const paradigm of cases) {
      const theme = themed(`axis-${Object.values(paradigm)[0]}`, paradigm);
      expect(validateThemeInvariants(theme), JSON.stringify(paradigm)).toEqual([]);
      expect("paradigm" in theme.spec).toBe(false);
    }
  });

  test("mixed axes pass the theme invariants", () => {
    const mixes: ThemeParadigm[] = [
      {
        elevation: "soft-shadow",
        material: "liquid-glass",
        shape: "pill",
        stroke: "translucent",
        motion: "springy",
        feedback: "lift",
        density: "airy",
      },
      {
        elevation: "flat",
        material: "none",
        shape: "sharp",
        stroke: "crisp",
        motion: "instant",
        feedback: "underline",
        density: "compact",
      },
      {
        elevation: "hairline",
        material: "fluent-acrylic",
        shape: "rounded",
        stroke: "hairline",
        motion: "fluid",
        feedback: "ring",
        density: "balanced",
      },
    ];
    for (const paradigm of mixes) {
      const theme = themed(`mix-${paradigm.material}`, paradigm);
      expect(validateThemeInvariants(theme), JSON.stringify(paradigm)).toEqual([]);
    }
  });

  test("material lays its foundation on the five roles and its physics under the explicit axes", () => {
    const glass = themed("m-glass", { material: "liquid-glass" });
    expect(glass.spec.surfaces.glass.material).toEqual({ kind: "liquid-glass", variant: "clear" });
    // A reading surface never wears clear glass.
    expect(glass.spec.surfaces.overlay.material).toEqual({
      kind: "liquid-glass",
      variant: "regular",
    });
    expect(glass.spec.surfaces.chrome.material).toEqual({ kind: "vibrancy", variant: "chrome" });
    expect(glass.spec.feedback.press).toMatchObject({ scale: 0.98, light: 0.35 });
    expect(glass.spec.motion.presets.popoverEnter).toMatchObject({
      fromBlur: 4,
      exitTiming: "fast",
    });

    const acrylic = themed("m-acrylic", { material: "fluent-acrylic" });
    expect(acrylic.spec.surfaces.overlay.material).toEqual({
      kind: "fluent-acrylic",
      variant: "regular",
    });
    expect(acrylic.spec.surfaces.chrome.material).toEqual({ kind: "fluent-mica", variant: "base" });
    expect(acrylic.spec.feedback.press).toMatchObject({ scale: 1, light: 0 });

    // An explicit feedback axis wins over the material's physics.
    const lift = themed("m-lift", { material: "liquid-glass", feedback: "lift" });
    expect(lift.spec.feedback.press.light).toBe(0.35);
  });

  test("elevation never touches a material, and the order is elevation, material, then the rest", () => {
    expect(
      expandParadigm({ elevation: "soft-shadow" }).surfaces?.overlay?.material,
    ).toBeUndefined();
    expect(expandParadigm({ material: "vibrancy" }).surfaces?.card).toBeUndefined();
    const both = themed("both", { elevation: "flat", material: "vibrancy" });
    expect(both.spec.surfaces.overlay.material).toEqual({ kind: "vibrancy", variant: "regular" });
    expect(both.spec.surfaces.overlay.shadow).toBe(
      themed("flat", { elevation: "flat" }).spec.surfaces.overlay.shadow,
    );
  });

  test("maps the other axes onto the L2 fields they own", () => {
    expect(themed("sharp", { shape: "sharp" }).spec.tokens.radius).toEqual({
      control: 4,
      container: 4,
      modal: 6,
      curve: "circular",
    });
    expect(themed("pill", { shape: "pill" }).spec.controls.button.corner.md).toBe("full");
    expect(themed("pill", { shape: "pill" }).spec.tokens.radius).toEqual(base.tokens.radius);

    const instant = themed("instant", { motion: "instant" });
    expect(instant.spec.motion.state.duration).toBe(40);
    expect(instant.spec.motion.presets.themeSwitch).toEqual({ kind: "none", duration: 0 });
    expect(themed("fluid", { motion: "fluid" }).spec.motion.presets.themeSwitch.kind).toBe(
      "dissolve",
    );
    expect(themed("springy", { motion: "springy" }).spec.motion.spring).toEqual({
      stiffness: 420,
      damping: 34,
      mass: 1,
    });

    expect(themed("underline", { feedback: "underline" }).spec.controls.field.focus.line).toBe(
      true,
    );
    expect(themed("airy", { density: "airy" }).spec.metrics.height.touch.md).toBe(52);
    expect(themed("compact", { density: "compact" }).spec.metrics.hit).toEqual({
      pointer: 0,
      touch: 44,
    });
  });

  test("explicit L2 fields win over the paradigm", () => {
    const theme = defineTheme({
      id: "override",
      label: "Override",
      extends: base,
      paradigm: { shape: "soft", motion: "springy" },
      tokens: { radius: { control: 4 } },
      motion: { fast: { duration: 99, easing: "out-cubic" } },
    });
    expect(theme.spec.tokens.radius.control).toBe(4);
    expect(theme.spec.tokens.radius.container).toBe(16);
    expect(theme.spec.motion.fast).toEqual({ duration: 99, easing: "out-cubic" });
    expect(theme.spec.motion.spring).toEqual({ stiffness: 420, damping: 34, mass: 1 });
    expect(validateThemeInvariants(theme)).toEqual([]);
    expect("paradigm" in theme.spec).toBe(false);
  });

  test("omitting paradigm keeps the previous merge", () => {
    const full = defineTheme(base);
    expect(full.spec).toBe(base);

    const copy = defineTheme({ id: "copy", label: "Copy", extends: base });
    expect(copy.spec.tokens).toBe(base.tokens);
    expect(copy.spec.metrics).toBe(base.metrics);
    expect(copy.spec.elevation).toBe(base.elevation);
    expect(copy.spec.surfaces).toBe(base.surfaces);
    expect(copy.spec.feedback).toBe(base.feedback);
    expect(copy.spec.motion).toBe(base.motion);
    expect(copy.spec.controls).toBe(base.controls);
    expect(copy.spec.meta).toBeUndefined();
    expect("paradigm" in copy.spec).toBe(false);

    const empty = defineTheme({ id: "empty", label: "Empty", extends: base, paradigm: {} });
    expect(empty.spec.tokens).toEqual(base.tokens);
    expect(empty.spec.metrics).toEqual(base.metrics);
    expect(empty.spec.surfaces).toEqual(base.surfaces);
    expect(empty.spec.motion).toEqual(base.motion);
    expect(expandParadigm({})).toEqual({});
  });

  test("Editorial Paper keeps paper grain on top of the hairline paradigm", () => {
    const editorial = defineTheme({
      id: "editorial-paper",
      label: "Editorial Paper",
      extends: base,
      paradigm: {
        elevation: "hairline",
        shape: "sharp",
        stroke: "crisp",
        motion: "fluid",
        feedback: "underline",
        density: "airy",
      },
      surfaces: {
        card: { texture: { kind: "paper-grain" } },
        plate: { texture: { kind: "paper-grain" } },
      },
    });
    expect(validateThemeInvariants(editorial)).toEqual([]);
    expect(editorial.spec.surfaces.card.texture).toEqual({ kind: "paper-grain" });
    expect(editorial.spec.surfaces.plate.texture).toEqual({ kind: "paper-grain" });
    expect(editorial.spec.tokens.radius.control).toBe(4);
    expect(editorial.spec.motion.presets.themeSwitch).toEqual({ kind: "dissolve", duration: 280 });
    expect(editorial.spec.metrics.height.touch.md).toBe(52);
    expect(editorial.spec.controls.field.focus.line).toBe(true);
    expect("paradigm" in editorial.spec).toBe(false);
  });
});
