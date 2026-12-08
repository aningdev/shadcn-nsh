import { describe, expect, test } from "bun:test";

import { defineTheme, type ThemePatch } from "../../packages/theme/schema";
import { ALL_THEMES } from "../../packages/theme/themes";
import { base } from "../../packages/theme/themes/nsh-gallery";
import { validateThemeInvariants } from "./invariants";

const patch = (override: Omit<ThemePatch, "id" | "label" | "extends">) =>
  defineTheme({ id: "test-invalid", label: "Test Invalid", extends: base, ...override });

describe("validateThemeInvariants", () => {
  test("all 6 built-in themes pass every pointer/touch, geometry, and motion invariant", () => {
    for (const entry of ALL_THEMES) {
      expect(validateThemeInvariants(entry), entry.id).toEqual([]);
    }
  });

  test("rejects optics over a gradient fill or without a backdrop", () => {
    const gradient = patch({
      surfaces: {
        glass: {
          material: {
            preset: "liquid-glass/regular",
            fill: [{ type: "linear", stops: [{ color: "primary" }, { color: "transparent" }] }],
          },
        },
      },
    });
    expect(validateThemeInvariants(gradient)).toContainEqual(
      expect.stringContaining("optics runs only over a solid translucent fill"),
    );
    const bare = patch({
      surfaces: { glass: { material: { preset: "liquid-glass/regular", backdrop: null } } },
    });
    expect(validateThemeInvariants(bare)).toContainEqual(
      expect.stringContaining("optics runs only over a blurred, translucent fill"),
    );
  });

  test("rejects a glass edge darker than the glass face", () => {
    const dark = patch({
      surfaces: {
        glass: { light: { border: "foreground" }, dark: { border: "foreground" } },
      },
    });
    const errors = validateThemeInvariants(dark);
    expect(errors).toContainEqual(
      expect.stringContaining("surfaces.glass.light glass edge is darker"),
    );
    // An opaque surface keeps its own edge: only glass is held to the rule.
    expect(errors.some((e) => e.startsWith("surfaces.card"))).toBe(false);
  });

  test("rejects a divider that is too heavy or too faint", () => {
    const heavy = patch({ tokens: { light: { line: "oklch(0.3 0 0)" } } });
    expect(validateThemeInvariants(heavy)).toContainEqual(
      expect.stringContaining("cssVars.light.line over background"),
    );
    const faint = patch({ tokens: { dark: { line: "oklch(0.2 0 0)" } } });
    expect(validateThemeInvariants(faint)).toContainEqual(
      expect.stringContaining("cssVars.dark.line over background"),
    );
  });

  test("rejects undersized touch hit targets or pointer hit slop", () => {
    expect(validateThemeInvariants(patch({ metrics: { hit: { touch: 36 } } }))).toContainEqual(
      expect.stringContaining("metrics.hit.touch=36 must be >= 44"),
    );
    expect(validateThemeInvariants(patch({ metrics: { hit: { pointer: 4 } } }))).toContainEqual(
      expect.stringContaining("metrics.hit.pointer=4 must be 0"),
    );
  });

  test("rejects inverted or out-of-range pointer/touch control heights and gaps", () => {
    const invertedHeight = patch({
      metrics: {
        height: { pointer: { sm: 24, md: 36, lg: 40 }, touch: { sm: 32, md: 32, lg: 48 } },
      },
    });
    const out = validateThemeInvariants(invertedHeight);
    expect(out.some((m) => m.includes("height.touch.md=32 outside [40, 52]"))).toBe(true);
    expect(out.some((m) => m.includes("height.touch.md=32 < height.pointer.md=36"))).toBe(true);

    const tightTouchGap = patch({ metrics: { control: { touch: { padding: 8, gap: 4 } } } });
    expect(validateThemeInvariants(tightTouchGap)).toContainEqual(
      expect.stringContaining("metrics.control.touch.gap=4 must be >= 8"),
    );

    const crampedFullBleed = patch({
      metrics: { item: { pointer: { inset: 4, pad: 8 }, touch: { inset: 0, pad: 8 } } },
    });
    expect(validateThemeInvariants(crampedFullBleed)).toContainEqual(
      expect.stringContaining("metrics.item.touch total reach"),
    );

    const validFullBleed = patch({
      metrics: { item: { touch: { inset: 0, pad: 16 } } },
    });
    expect(validateThemeInvariants(validFullBleed)).toEqual([]);
  });

  test("rejects an override that restates what it inherits", () => {
    const restated = patch({
      metrics: { hit: { touch: 44 } },
      feedback: { press: { scale: 0.97 } },
    });
    expect(validateThemeInvariants(restated)).toContainEqual(
      expect.stringContaining("overrides `metrics.hit.touch` with the value it inherits (44)"),
    );
    expect(validateThemeInvariants(restated)).toContainEqual(
      expect.stringContaining("overrides `feedback.press.scale` with the value it inherits (0.97)"),
    );

    // A sparse patch that states only differences is clean.
    expect(validateThemeInvariants(patch({ metrics: { hit: { touch: 48 } } }))).toEqual([]);
  });

  test("rejects a mode override that restates the merged parent value", () => {
    const restated = patch({
      surfaces: {
        raised: {
          light: { shadow: ["edgeSurface", "sm"] },
          dark: { shadow: ["edgeSurface", "sm"] },
        },
      },
    });
    expect(validateThemeInvariants(restated)).toContainEqual(
      expect.stringContaining(
        "overrides `surfaces.raised.light.shadow` with the value it inherits",
      ),
    );
    expect(validateThemeInvariants(restated)).toContainEqual(
      expect.stringContaining("overrides `surfaces.raised.dark.shadow` with the value it inherits"),
    );

    // A mode value that differs from the flat one is a real override.
    expect(
      validateThemeInvariants(patch({ surfaces: { raised: { light: { shadow: "sm" } } } })),
    ).toEqual([]);
  });

  test("rejects invalid switch knob overflow, slider touch band, and choice touch size", () => {
    const overflowingKnob = patch({
      controls: {
        switch: {
          track: { pointer: [36, 20], touch: [44, 24] },
          edge: { off: 2, on: 1, color: "border" },
          knob: { size: { pointer: 18, touch: 20 } },
        },
      },
    });
    expect(validateThemeInvariants(overflowingKnob)).toContainEqual(
      expect.stringContaining("overflows pointer track height"),
    );

    const tinyBand = patch({ controls: { slider: { band: { pointer: 20, touch: 24 } } } });
    expect(validateThemeInvariants(tinyBand)).toContainEqual(
      expect.stringContaining("controls.slider.band.touch=24 must be >= 32"),
    );

    const tinyChoice = patch({ controls: { choice: { size: { pointer: 16, touch: 16 } } } });
    expect(validateThemeInvariants(tinyChoice)).toContainEqual(
      expect.stringContaining("controls.choice.size.touch=16 must be >= 20"),
    );

    const flatChoice = patch({
      controls: {
        choice: {
          size: { pointer: 20, touch: 20 },
          box: { pointer: 20, touch: 20 },
        },
        indicator: { inset: { pointer: 10, touch: 10 } },
        switch: { track: { pointer: [40, 22], touch: [40, 22] } },
      },
    });
    const flatOut = validateThemeInvariants(flatChoice);
    expect(
      flatOut.some((m) => m.includes("controls.choice.size.touch (20) must be > pointer")),
    ).toBe(true);
    expect(
      flatOut.some((m) => m.includes("controls.choice.box.touch (20) must be > pointer")),
    ).toBe(true);
    expect(
      flatOut.some((m) => m.includes("controls.indicator.inset.touch (10) must be > pointer")),
    ).toBe(true);
    expect(
      flatOut.some((m) =>
        m.includes(
          "controls.indicator.inset.pointer (10) leaves no dot inside controls.choice.size.pointer (20)",
        ),
      ),
    ).toBe(true);
    expect(
      flatOut.some((m) =>
        m.includes("controls.switch.track.touch must be strictly > pointer on both"),
      ),
    ).toBe(true);
  });

  test("rejects unstable physics springs, non-monotonic timings, and extreme press/fade feedback", () => {
    const wildSpring = patch({ motion: { spring: { stiffness: 600, damping: 10, mass: 1 } } });
    expect(validateThemeInvariants(wildSpring)).toContainEqual(
      expect.stringContaining("damping ratio zeta="),
    );

    const sluggishSpring = patch({ motion: { spring: { stiffness: 100, damping: 80, mass: 1 } } });
    expect(validateThemeInvariants(sluggishSpring)).toContainEqual(
      expect.stringContaining("damping ratio zeta="),
    );

    const wildBouncy = patch({
      motion: { springs: { bouncy: { stiffness: 600, damping: 10, mass: 1 } } },
    });
    expect(validateThemeInvariants(wildBouncy)).toContainEqual(
      expect.stringContaining("motion.springs.bouncy damping ratio zeta="),
    );

    const invertedDurations = patch({
      motion: {
        fast: { duration: 250, easing: "out-cubic" },
        default: { duration: 150, easing: "out-cubic" },
      },
    });
    expect(validateThemeInvariants(invertedDurations)).toContainEqual(
      expect.stringContaining("motion durations must satisfy"),
    );

    const extremeFeedback = patch({
      feedback: {
        press: { scale: 0.7, compactScale: 1.2 },
        disabled: { contentOpacity: 0.1 },
      },
    });
    const fbOut = validateThemeInvariants(extremeFeedback);
    expect(fbOut.some((m) => m.includes("feedback.press.scale=0.7"))).toBe(true);
    expect(fbOut.some((m) => m.includes("feedback.press.compactScale=1.2"))).toBe(true);
    expect(fbOut.some((m) => m.includes("feedback.disabled.contentOpacity=0.1"))).toBe(true);
  });

  test("rejects material blur, fallbackOpacity and texture intensity outside their bounds", () => {
    const wideBlur = patch({
      surfaces: { glass: { material: { preset: "vibrancy/regular", backdrop: { blur: 80 } } } },
    });
    expect(validateThemeInvariants(wideBlur)).toContainEqual(
      expect.stringContaining("blur=80 outside [4, 60]"),
    );

    const thin = patch({
      surfaces: { glass: { material: { preset: "vibrancy/regular", fallbackOpacity: 0.4 } } },
    });
    expect(validateThemeInvariants(thin)).toContainEqual(
      expect.stringContaining("fallbackOpacity=0.4 outside [0.55, 1]"),
    );

    const hot = patch({
      surfaces: { glass: { texture: { kind: "paper-grain", intensity: 1.5 } } },
    });
    expect(validateThemeInvariants(hot)).toContainEqual(
      expect.stringContaining("texture paper-grain intensity=1.5 outside (0, 1]"),
    );
  });

  test("a reading panel keeps a no-GPU floor and never wears clear liquid glass", () => {
    const faint = patch({
      surfaces: { overlay: { material: { preset: "vibrancy/regular", fallbackOpacity: 0.7 } } },
    });
    expect(validateThemeInvariants(faint)).toContainEqual(
      expect.stringContaining("fallbackOpacity=0.7 below 0.75"),
    );

    const clear = patch({
      surfaces: { modal: { material: "liquid-glass/clear" } },
    });
    expect(validateThemeInvariants(clear)).toContainEqual(
      expect.stringContaining("is liquid-glass clear"),
    );

    // Computed readability: a thin blur over a faint tint cannot carry reading text on any backdrop.
    const unreadable = patch({
      surfaces: {
        overlay: {
          material: {
            preset: "vibrancy/regular",
            backdrop: { blur: 6 },
            tintAlpha: 0.05,
            fallbackOpacity: 0.8,
          },
        },
      },
    });
    expect(validateThemeInvariants(unreadable)).toContainEqual(
      expect.stringContaining("material is not readable"),
    );

    // The same material is fine on a non-reading role.
    const glass = patch({
      surfaces: { glass: { material: "liquid-glass/clear" } },
    });
    expect(validateThemeInvariants(glass)).toEqual([]);
  });

  test("mica carries no backdropFilter", () => {
    const mica = patch({
      surfaces: {
        chrome: { material: "fluent-mica/base", backdropFilter: "blur(8px)" },
      },
    });
    expect(validateThemeInvariants(mica)).toContainEqual(
      expect.stringContaining("cannot carry a backdropFilter"),
    );
  });

  test("rejects out-of-range liquid-glass optics", () => {
    const outOfRange = patch({
      surfaces: {
        glass: {
          material: {
            preset: "liquid-glass/regular",
            optics: {
              bevel: 0,
              bend: -1,
              dispersion: 1.5,
              rim: { width: -1, shine: { light: 1.2, dark: 0.3 } },
            },
          },
        },
      },
    });
    const out = validateThemeInvariants(outOfRange);
    expect(out).toContainEqual(expect.stringContaining("optics.bevel=0 must be positive"));
    expect(out).toContainEqual(expect.stringContaining("optics.bend=-1 must not be negative"));
    expect(out).toContainEqual(expect.stringContaining("optics.dispersion=1.5 outside [0, 1]"));
    expect(out).toContainEqual(expect.stringContaining("optics.rim.width=-1 must not be negative"));
    expect(out).toContainEqual(expect.stringContaining("optics.rim.shine=1.2 outside [0, 1]"));
  });
});
