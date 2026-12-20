import { describe, expect, test } from "bun:test";

import { validateThemeInvariants } from "../../../scripts/theme/invariants";
import { expandParadigm, type ThemeParadigm } from "../paradigm";
import { defineTheme, EASING_BEZIERS, type ElevationScale } from "../schema";
import { baseSpec } from "../themes/nsh-gallery";

const base = baseSpec;

const themed = (id: string, paradigm: ThemeParadigm) =>
  defineTheme({
    id,
    label: id,
    extends: base,
    paradigm,
  });

const CORNERS = ["none", "sm", "md", "lg", "full"] as const;
const SIZES = ["sm", "md", "lg"] as const;
const BORDERS = ["thin", "regular"] as const;
const BORDER_CONTRASTS = ["low", "high"] as const;
const SHADOWS = ["none", "sm", "md", "lg"] as const;
const INTERACTIONS = ["tint", "underline", "lift", "ring"] as const;
const SPEEDS = ["off", "fast", "normal", "slow"] as const;
const BOUNCES = ["none", "low", "high"] as const;

describe("expandParadigm", () => {
  test("every single axis value passes the theme invariants", () => {
    const cases: ThemeParadigm[] = [
      ...CORNERS.map((corner) => ({ corner })),
      ...SIZES.map((size) => ({ size })),
      ...BORDERS.map((border) => ({ border })),
      ...BORDER_CONTRASTS.map((borderContrast) => ({ borderContrast })),
      ...SHADOWS.map((shadow) => ({ shadow })),
      ...INTERACTIONS.map((interaction) => ({ interaction })),
      ...SPEEDS.map((speed) => ({ speed })),
      ...BOUNCES.map((bounce) => ({ bounce })),
    ];
    for (const paradigm of cases) {
      const theme = themed(`axis-${JSON.stringify(paradigm)}`, paradigm);
      expect(validateThemeInvariants(theme), JSON.stringify(paradigm)).toEqual([]);
      expect("paradigm" in theme.spec).toBe(false);
    }
  });

  test("mixed axes pass the theme invariants", () => {
    const mixes: ThemeParadigm[] = [
      {
        corner: "full",
        size: "lg",
        border: "regular",
        borderContrast: "high",
        shadow: "lg",
        interaction: "lift",
        speed: "slow",
        bounce: "high",
      },
      {
        corner: "none",
        size: "sm",
        border: "thin",
        borderContrast: "low",
        shadow: "none",
        interaction: "underline",
        speed: "off",
        bounce: "none",
      },
      {
        corner: "md",
        size: "md",
        border: "thin",
        borderContrast: "high",
        shadow: "md",
        interaction: "ring",
        speed: "normal",
        bounce: "low",
      },
    ];
    for (const paradigm of mixes) {
      const theme = themed(`mix-${JSON.stringify(paradigm)}`, paradigm);
      expect(validateThemeInvariants(theme), JSON.stringify(paradigm)).toEqual([]);
    }
  });

  test("corner levels are monotonic and full capsules controls", () => {
    const control = CORNERS.slice(0, 4).map(
      (corner) => themed(`corner-${corner}`, { corner }).spec.tokens.radius.control,
    );
    expect(control).toEqual([0, 4, 8, 12]);

    const full = themed("corner-full", { corner: "full" });
    expect(full.spec.tokens.radius).toEqual(base.tokens.radius);
    expect(full.spec.controls.button.corner.md).toBe("full");
    expect(full.spec.controls.badge.corner).toBe("full");
    expect(expandParadigm({ corner: "none" }).elevation).toBeUndefined();
  });

  test("size levels are monotonic on control heights", () => {
    const heights = SIZES.map((size) => themed(`size-${size}`, { size }).spec.metrics.height);
    for (const viewport of ["pointer", "touch"] as const) {
      for (const slot of ["sm", "md", "lg"] as const) {
        const values = heights.map((height) => height[viewport][slot]);
        expect(values[0]).toBeLessThan(values[1]);
        expect(values[1]).toBeLessThan(values[2]);
      }
    }
    expect(themed("size-lg", { size: "lg" }).spec.metrics.hit).toEqual({
      pointer: 0,
      touch: 48,
    });
  });

  test("border and borderContrast compose", () => {
    const combined = themed("border-combo", { border: "thin", borderContrast: "low" });
    expect(combined.spec.metrics.stroke.hairline).toBe(0.5);
    expect(combined.spec.surfaces.card.border).toEqual({ color: "border", alpha: 0.45 });
    expect(themed("border-high", { borderContrast: "high" }).spec.surfaces.card.border).toBe(
      "border",
    );
    expect(themed("border-regular", { border: "regular" }).spec.metrics.stroke.control).toBe(1);
  });

  test("shadow levels are three blurred scales that increase depth", () => {
    const none = themed("shadow-none", { shadow: "none" });
    expect(none.spec.elevation).toEqual({
      light: {
        sm: null,
        md: null,
        lg: null,
        xl: null,
        inset: null,
        edgeSurface: null,
        edgeAccent: null,
      },
      dark: {
        sm: null,
        md: null,
        lg: null,
        xl: null,
        inset: null,
        edgeSurface: null,
        edgeAccent: null,
      },
    });
    expect(none.spec.surfaces.card.shadow).toBeNull();

    const small = themed("shadow-sm", { shadow: "sm" });
    expect(small.spec.elevation.light).toEqual({
      sm: "0 1px 2px oklch(0 0 0 / 0.05)",
      md: "0 2px 6px oklch(0 0 0 / 0.07)",
      lg: "0 6px 16px oklch(0 0 0 / 0.09)",
      xl: "0 10px 24px oklch(0 0 0 / 0.11)",
      inset: "inset 0 1px 2px oklch(0 0 0 / 0.05)",
      edgeSurface: null,
      edgeAccent: null,
    });
    expect(small.spec.elevation.dark).toEqual({
      sm: "0 1px 2px oklch(0 0 0 / 0.26)",
      md: "0 2px 6px oklch(0 0 0 / 0.32)",
      lg: "0 6px 16px oklch(0 0 0 / 0.38)",
      xl: "0 10px 24px oklch(0 0 0 / 0.44)",
      inset: "inset 0 1px 2px oklch(0 0 0 / 0.32)",
      edgeSurface: null,
      edgeAccent: null,
    });
    expect(small.spec.surfaces.card).toMatchObject({ border: "border", shadow: "sm" });
    expect(small.spec.controls.face.raised).toMatchObject({ border: "border", shadow: "sm" });
    expect(small.spec.surfaces.overlay).toMatchObject({ border: "border", shadow: "md" });
    expect(small.spec.surfaces.modal).toMatchObject({ border: "border", shadow: "lg" });
    expect(small.spec.controls.tabs.indicator.shadow).toBe("sm");

    const soft = themed("shadow-md", { shadow: "md" });
    expect(soft.spec.elevation.light.sm).toBe("0 1px 2px oklch(0 0 0 / 0.06)");
    expect(soft.spec.elevation.dark.xl).toBe("0 20px 48px oklch(0 0 0 / 0.56)");
    expect(soft.spec.surfaces.card.shadow).toBe("md");
    expect(soft.spec.controls.face.raised.shadow).toBe("md");
    expect(soft.spec.surfaces.overlay.shadow).toBe("lg");
    expect(soft.spec.surfaces.modal.shadow).toBe("xl");

    const strong = themed("shadow-lg", { shadow: "lg" });
    expect(strong.spec.surfaces.card.shadow).toBe("lg");
    expect(strong.spec.controls.face.raised.shadow).toBe("md");
    expect(strong.spec.surfaces.overlay.shadow).toBe("xl");
    expect(strong.spec.surfaces.modal.shadow).toBe("xl");
  });

  test("shadow steps deepen by role, with blur and no spread ring in light and dark", () => {
    const shadows = ["sm", "md", "lg"] as const;
    const roles = ["card", "overlay", "modal"] as const;
    const modes = ["light", "dark"] as const;

    const layersOf = (shadow: string) =>
      shadow.split(",").map((layer) => {
        const geometry = layer
          .trim()
          .match(
            /^(?:inset\s+)?(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)(?:px)?(?:\s+(-?[\d.]+)(?:px)?)?(?=\s|$)/,
          );
        expect(geometry, layer).not.toBeNull();
        return {
          inset: layer.trim().startsWith("inset"),
          blur: Number.parseFloat(geometry![3]!),
          spread: geometry![4] === undefined ? 0 : Number.parseFloat(geometry![4]),
        };
      });

    const surfaceShadow = (
      step: (typeof shadows)[number],
      mode: (typeof modes)[number],
      role: (typeof roles)[number],
    ): string => {
      const theme = themed(`step-${step}`, { shadow: step });
      const key = theme.spec.surfaces[role].shadow;
      expect(typeof key, `${step} ${role}`).toBe("string");
      const value = theme.spec.elevation[mode][key as keyof ElevationScale];
      expect(typeof value, `${step} ${mode} ${role}`).toBe("string");
      return value as string;
    };

    for (const step of shadows) {
      for (const mode of modes) {
        for (const role of roles) {
          const layers = layersOf(surfaceShadow(step, mode, role));
          expect(layers.length).toBeGreaterThan(0);
          for (const layer of layers) {
            expect(layer.inset, `${step} ${mode} ${role}`).toBe(false);
            expect(layer.blur, `${step} ${mode} ${role}`).toBeGreaterThan(0);
            expect(layer.spread, `${step} ${mode} ${role}`).toBe(0);
          }
        }
      }
    }

    for (const mode of modes) {
      for (const role of roles) {
        const blurs = shadows.map((step) =>
          Math.max(...layersOf(surfaceShadow(step, mode, role)).map((layer) => layer.blur)),
        );
        expect(blurs[0], `${mode} ${role} sm < md`).toBeLessThan(blurs[1]!);
        expect(blurs[1], `${mode} ${role} md < lg`).toBeLessThan(blurs[2]!);
      }
    }
  });

  test("speed durations increase by level and match the easing", () => {
    const durations = SPEEDS.map(
      (speed) => themed(`speed-${speed}`, { speed }).spec.motion.base.duration,
    );
    expect(durations).toEqual([100, 160, 220, 320]);
    for (let index = 1; index < SPEEDS.length; index += 1) {
      const previous = themed(`speed-prev-${SPEEDS[index - 1]}`, {
        speed: SPEEDS[index - 1]!,
      }).spec.motion;
      const current = themed(`speed-cur-${SPEEDS[index]}`, { speed: SPEEDS[index]! }).spec.motion;
      for (const role of ["instant", "fast", "base", "slow", "slower"] as const) {
        expect(current[role].duration).toBeGreaterThan(previous[role].duration);
      }
      expect(current.presets.themeSwitch.duration).toBeGreaterThan(
        previous.presets.themeSwitch.duration ?? 0,
      );
    }
    expect(themed("speed-off", { speed: "off" }).spec.motion.presets.themeSwitch).toEqual({
      kind: "none",
      duration: 0,
    });
    expect(themed("speed-fast", { speed: "fast" }).spec.motion.base.easing).toBe("out-cubic");
    expect(themed("speed-normal", { speed: "normal" }).spec.motion.presets.themeSwitch.kind).toBe(
      "dissolve",
    );
    expect(themed("speed-slow", { speed: "slow" }).spec.motion.presets.themeSwitch).toMatchObject({
      kind: "radial-wipe",
      duration: 460,
    });
  });

  test("bounce sets springs and press deformation while speed owns timing", () => {
    const plain = themed("bounce-none", { bounce: "none" });
    expect(plain.spec.feedback.press).toMatchObject({
      scale: 0.97,
      compactScale: 0.95,
      stretch: 0,
    });
    expect(plain.spec.motion.spring).toBeNull();
    expect(plain.spec.motion.springs).toEqual({ snappy: null, smooth: null, bouncy: null });
    expect(plain.spec.motion.presets.press).toEqual({
      timing: { duration: 180, easing: "soft-settle" },
      spring: false,
    });
    expect(plain.spec.motion.presets.popoverEnter).toMatchObject({
      fromScale: 0.96,
      fromY: 0,
      fromBlur: 0,
      timing: "fast",
      spring: false,
    });
    expect(plain.spec.motion.instant).toEqual(base.motion.instant);
    expect(plain.spec.motion.fast).toEqual(base.motion.fast);

    const low = themed("bounce-low", { bounce: "low" });
    expect(low.spec.feedback.press.scale).toBe(0.97);
    expect(low.spec.motion.spring).toEqual({ stiffness: 420, damping: 38, mass: 1 });
    expect(low.spec.motion.presets.popoverEnter.spring).toBe("smooth");

    const high = themed("bounce-high", { bounce: "high" });
    expect(high.spec.feedback.press).toMatchObject({
      scale: 0.98,
      compactScale: 0.96,
      stretch: 0.12,
    });
    expect(high.spec.motion.spring).toEqual({ stiffness: 420, damping: 30, mass: 1 });
    expect(high.spec.motion.presets.popoverEnter).toMatchObject({
      fromBlur: 4,
      spring: true,
    });

    const both = themed("bounce-speed", { bounce: "high", speed: "slow" });
    expect(both.spec.motion.spring).toEqual(high.spec.motion.spring);
    expect(both.spec.motion.base).toEqual(themed("speed-only", { speed: "slow" }).spec.motion.base);
    expect(high.spec.motion.base).toEqual(base.motion.base);

    const lifted = themed("bounce-lift", { bounce: "high", interaction: "lift" });
    expect(lifted.spec.feedback.press.scale).toBe(0.94);
    expect(lifted.spec.motion.spring).toEqual(high.spec.motion.spring);
  });

  test("bounce none clears springs inherited from an extended theme", () => {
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
          indicatorGlide: { timing: "base", spring: "snappy" },
          reveal: { spring: "bouncy" },
          press: { timing: { duration: 180, easing: "soft-settle" }, spring: true },
        },
      },
    });

    const plain = defineTheme({
      id: "plain-ext",
      label: "Plain Ext",
      extends: springy.spec,
      paradigm: { bounce: "none" },
    });
    expect(plain.spec.motion.spring).toBeNull();
    expect(plain.spec.motion.springs).toEqual({ snappy: null, smooth: null, bouncy: null });
    expect(plain.spec.motion.presets.popoverEnter.spring).toBe(false);
    expect(plain.spec.motion.presets.dialogEnter?.spring).toBe(false);
    expect(plain.spec.motion.presets.indicatorGlide.spring).toBe(false);
    expect(plain.spec.motion.presets.press?.spring).toBe(false);
    expect(plain.spec.motion.presets.reveal?.spring).toBe(false);
    expect(validateThemeInvariants(plain)).toEqual([]);

    const smooth = defineTheme({
      id: "smooth-ext",
      label: "Smooth Ext",
      extends: springy.spec,
      paradigm: { bounce: "low" },
    });
    const smoothSpring = { stiffness: 420, damping: 38, mass: 1 };
    expect(smooth.spec.motion.spring).toEqual(smoothSpring);
    expect(smooth.spec.motion.springs).toEqual({
      snappy: null,
      smooth: smoothSpring,
      bouncy: null,
    });
    expect(smooth.spec.motion.presets.popoverEnter.spring).toBe("smooth");
    expect(smooth.spec.motion.presets.indicatorGlide.spring).toBe("smooth");
    expect(smooth.spec.motion.presets.reveal?.spring).toBe(false);
    expect(validateThemeInvariants(smooth)).toEqual([]);
  });

  test("interaction maps the remaining axes onto L2 fields", () => {
    expect(themed("underline", { interaction: "underline" }).spec.controls.field.focus.line).toBe(
      true,
    );
    expect(themed("lift", { interaction: "lift" }).spec.feedback.press).toMatchObject({
      scale: 0.94,
      translateY: -1,
    });
    expect(themed("ring", { interaction: "ring" }).spec.feedback.focus).toMatchObject({
      style: "outline",
      width: 2,
      offset: 2,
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
      paradigm: { corner: "lg", bounce: "high", shadow: "lg" },
      tokens: { radius: { control: 4 } },
      motion: { fast: { duration: 200, easing: "out-cubic" } },
      elevation: { light: { xl: "0 0 0 1px red" } as Partial<ElevationScale> },
    });
    expect(theme.spec.tokens.radius.control).toBe(4);
    expect(theme.spec.tokens.radius.container).toBe(16);
    expect(theme.spec.motion.fast).toEqual({ duration: 200, easing: "out-cubic" });
    expect(theme.spec.motion.spring).toEqual({ stiffness: 420, damping: 30, mass: 1 });
    expect(theme.spec.elevation.light.xl).toBe("0 0 0 1px red");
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
