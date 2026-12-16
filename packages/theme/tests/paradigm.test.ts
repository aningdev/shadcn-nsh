import { describe, expect, test } from "bun:test";

import { validateThemeInvariants } from "../../../scripts/theme/invariants";
import { expandParadigm, type ParadigmPhysics, type ThemeParadigm } from "../paradigm";
import { defineTheme, EASING_BEZIERS } from "../schema";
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
const PHYSICS: ParadigmPhysics[] = ["plain", "droplet", "smooth", "settled"];
const SHAPES = ["sharp", "rounded", "soft", "pill"] as const;
const STROKES = ["crisp", "hairline", "translucent"] as const;
const MOTIONS = ["snappy", "fluid", "springy", "instant"] as const;
const FEEDBACKS = ["tint", "underline", "lift", "ring"] as const;
const DENSITIES = ["compact", "balanced", "airy"] as const;

describe("expandParadigm", () => {
  test("every single axis value passes the theme invariants", () => {
    const cases: ThemeParadigm[] = [
      ...ELEVATIONS.map((elevation) => ({ elevation })),
      ...PHYSICS.map((physics) => ({ physics })),
      ...SHAPES.map((shape) => ({ shape })),
      ...STROKES.map((stroke) => ({ stroke })),
      ...MOTIONS.map((motion) => ({ motion })),
      ...FEEDBACKS.map((feedback) => ({ feedback })),
      ...DENSITIES.map((density) => ({ density })),
    ];
    for (const paradigm of cases) {
      const theme = themed(`axis-${JSON.stringify(paradigm).length}`, paradigm);
      expect(validateThemeInvariants(theme), JSON.stringify(paradigm)).toEqual([]);
      expect("paradigm" in theme.spec).toBe(false);
    }
  });

  test("mixed axes pass the theme invariants", () => {
    const mixes: ThemeParadigm[] = [
      {
        elevation: "soft-shadow",
        physics: "droplet",
        shape: "pill",
        stroke: "translucent",
        motion: "springy",
        feedback: "lift",
        density: "airy",
      },
      {
        elevation: "flat",
        shape: "sharp",
        stroke: "crisp",
        motion: "instant",
        feedback: "underline",
        density: "compact",
      },
      {
        elevation: "hairline",
        physics: "settled",
        shape: "rounded",
        stroke: "hairline",
        motion: "fluid",
        feedback: "ring",
        density: "balanced",
      },
    ];
    for (const paradigm of mixes) {
      const theme = themed(`mix-${paradigm.physics}`, paradigm);
      expect(validateThemeInvariants(theme), JSON.stringify(paradigm)).toEqual([]);
    }
  });

  test("the physics axis sets the feel under the explicit axes", () => {
    const droplet = themed("p-droplet", { physics: "droplet" });
    expect(droplet.spec.feedback.press.scale).toBe(0.98);
    expect(droplet.spec.feedback.press.compactScale).toBe(0.96);
    expect(droplet.spec.motion.presets.press).toBeUndefined();
    expect(droplet.spec.motion.presets.popoverEnter).toMatchObject({
      fromBlur: 4,
      exitTiming: "fast",
    });

    const plain = themed("p-plain", { physics: "plain" });
    expect(plain.spec.feedback.press).toMatchObject({
      scale: 0.97,
      compactScale: 0.95,
      stretch: 0,
    });
    expect(plain.spec.motion.presets.press).toEqual({
      timing: { duration: 180, easing: "soft-settle" },
      spring: false,
    });
    expect(plain.spec.motion.state).toEqual({ duration: 80, easing: "out-cubic" });
    expect(plain.spec.motion.fast).toEqual({ duration: 100, easing: "out-cubic" });

    const settled = themed("p-settled", { physics: "settled" });
    expect(settled.spec.feedback.press.scale).toBe(1);

    // An explicit feedback axis wins over the physics.
    const lift = themed("p-lift", { physics: "droplet", feedback: "lift" });
    expect(lift.spec.feedback.press.scale).toBe(0.94);

    // Physics is motion and feedback only.
    expect(expandParadigm({ physics: "droplet" }).surfaces).toBeUndefined();
  });

  test("plain and smooth clear springs inherited from an extended theme", () => {
    const spring = { stiffness: 300, damping: 24, mass: 1 };
    const presets = base.motion.presets;
    const springy = defineTheme({
      ...base,
      id: "springy-base",
      label: "Springy Base",
      motion: {
        ...base.motion,
        spring,
        springs: {
          snappy: { stiffness: 500, damping: 30, mass: 1 },
          smooth: { stiffness: 400, damping: 36, mass: 1 },
          bouncy: { stiffness: 350, damping: 22, mass: 1 },
        },
        presets: {
          ...presets,
          popoverEnter: { ...presets.popoverEnter, fromBlur: 0, spring: true },
          dialogEnter: { ...presets.dialogEnter, fromBlur: 0, spring: "bouncy" },
          indicatorGlide: { timing: "default", spring: "snappy" },
          reveal: { spring: "bouncy" },
          press: { timing: { duration: 180, easing: "soft-settle" }, spring: true },
        },
      },
    });

    const plain = defineTheme({
      id: "plain-ext",
      label: "Plain Ext",
      extends: springy.spec,
      paradigm: { physics: "plain" },
    });
    expect(plain.spec.motion.spring).toBeNull();
    expect(plain.spec.motion.springs).toEqual({ snappy: null, smooth: null, bouncy: null });
    expect(plain.spec.motion.presets.popoverEnter.spring).toBe(false);
    expect(plain.spec.motion.presets.dialogEnter.spring).toBe(false);
    expect(plain.spec.motion.presets.indicatorGlide.spring).toBe(false);
    expect(plain.spec.motion.presets.press?.spring).toBe(false);
    expect(plain.spec.motion.presets.reveal?.spring).toBe(false);
    expect(validateThemeInvariants(plain)).toEqual([]);

    const smooth = defineTheme({
      id: "smooth-ext",
      label: "Smooth Ext",
      extends: springy.spec,
      paradigm: { physics: "smooth" },
    });
    const smoothSpring = { stiffness: 420, damping: 38, mass: 1 };
    expect(smooth.spec.motion.spring).toEqual(smoothSpring);
    expect(smooth.spec.motion.springs).toEqual({
      snappy: null,
      smooth: smoothSpring,
      bouncy: null,
    });
    expect(smooth.spec.motion.presets.popoverEnter.spring).toBe("smooth");
    expect(smooth.spec.motion.presets.dialogEnter.spring).toBe("smooth");
    expect(smooth.spec.motion.presets.indicatorGlide.spring).toBe("smooth");
    expect(smooth.spec.motion.presets.press?.spring).toBe(false);
    expect(smooth.spec.motion.presets.reveal?.spring).toBe(false);
    expect(validateThemeInvariants(smooth)).toEqual([]);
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

  test("the soft-settle curve matches the NSH press curve", () => {
    expect(EASING_BEZIERS["soft-settle"]).toEqual([0.22, 1, 0.36, 1]);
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
});
