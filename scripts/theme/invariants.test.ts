import { describe, expect, test } from "bun:test";

import { defineTheme } from "../../packages/theme/schema";
import type { ThemePatch } from "../../packages/theme/spec";
import { ALL_THEMES, nshGallery } from "../../packages/theme/themes";
import { base } from "../../packages/theme/themes/nsh-gallery";
import { validateThemeInvariants } from "./invariants";

const patch = (override: Omit<ThemePatch, "id" | "label" | "extends">) =>
  defineTheme({ id: "test-invalid", label: "Test Invalid", extends: base, ...override });

describe("validateThemeInvariants", () => {
  test("all 5 built-in themes pass every pointer/touch, geometry, and motion invariant", () => {
    for (const entry of ALL_THEMES) {
      expect(validateThemeInvariants(entry), entry.id).toEqual([]);
    }
  });

  test("rejects a translucent-hairline edge darker than the dock face", () => {
    const dark = patch({
      surfaces: {
        dock: { light: { border: "foreground" }, dark: { border: "foreground" } },
      },
    });
    const errors = validateThemeInvariants(dark);
    expect(errors).toContainEqual(
      expect.stringContaining("surfaces.dock.light glass edge is darker"),
    );
    // An opaque surface keeps its own edge: only glass-class surfaces are held to the rule.
    expect(errors.some((e) => e.startsWith("surfaces.card"))).toBe(false);
  });

  test("rejects a divider that is too heavy or too quiet", () => {
    const heavy = patch({ tokens: { light: { line: "oklch(0.3 0 0)" } } });
    expect(validateThemeInvariants(heavy)).toContainEqual(
      expect.stringContaining("cssVars.light.line over background"),
    );
    const quiet = patch({ tokens: { dark: { line: "oklch(0.2 0 0)" } } });
    expect(validateThemeInvariants(quiet)).toContainEqual(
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
      controls: {
        face: {
          raised: {
            light: { shadow: ["edgeSurface", "sm"] },
            dark: { shadow: ["edgeSurface", "sm"] },
          },
        },
      },
    });
    expect(validateThemeInvariants(restated)).toContainEqual(
      expect.stringContaining(
        "overrides `controls.face.raised.light.shadow` with the value it inherits",
      ),
    );
    expect(validateThemeInvariants(restated)).toContainEqual(
      expect.stringContaining(
        "overrides `controls.face.raised.dark.shadow` with the value it inherits",
      ),
    );

    // A mode value that differs from the flat one is a real override.
    expect(
      validateThemeInvariants(
        patch({ controls: { face: { raised: { light: { shadow: "sm" } } } } }),
      ),
    ).toEqual([]);
  });

  test("rejects invalid switch thumb overflow, slider touch band, and choice touch size", () => {
    const overflowingThumb = patch({
      controls: {
        switch: {
          size: { pointer: [36, 20], touch: [44, 24] },
          edge: { off: 2, on: 1, color: "border" },
          thumb: { size: { pointer: 18, touch: 20 } },
        },
      },
    });
    expect(validateThemeInvariants(overflowingThumb)).toContainEqual(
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
        dot: { inset: { pointer: 10, touch: 10 } },
        switch: { size: { pointer: [40, 22], touch: [40, 22] } },
      },
    });
    const flatOut = validateThemeInvariants(flatChoice);
    expect(
      flatOut.some((m) => m.includes("controls.choice.size.touch (20) must be > pointer")),
    ).toBe(true);
    expect(
      flatOut.some((m) => m.includes("controls.choice.box.touch (20) must be > pointer")),
    ).toBe(true);
    expect(flatOut.some((m) => m.includes("controls.dot.inset.touch (10) must be > pointer"))).toBe(
      true,
    );
    expect(
      flatOut.some((m) =>
        m.includes(
          "controls.dot.inset.pointer (10) leaves no dot inside controls.choice.size.pointer (20)",
        ),
      ),
    ).toBe(true);
    expect(
      flatOut.some((m) =>
        m.includes("controls.switch.size.touch must be strictly > pointer on both"),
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
        base: { duration: 150, easing: "out-cubic" },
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

  test("rejects translucent fills, material on unsupported roles, thin tiers off chrome, and clear off dock", () => {
    const translucent = patch({
      surfaces: { card: { background: { color: "card", alpha: 0.6 } } },
    });
    expect(validateThemeInvariants(translucent)).toContainEqual(
      expect.stringContaining("surfaces.card.light background fill has alpha"),
    );

    const onCard = {
      ...nshGallery,
      spec: {
        ...base,
        surfaces: {
          ...base.surfaces,
          card: { ...base.surfaces.card, material: "acrylic", intensity: 0.8 },
        },
      },
    } as never;
    const cardErrors = validateThemeInvariants(onCard);
    expect(cardErrors).toContainEqual(
      expect.stringContaining("material is only allowed on chrome, overlay, modal, hint and dock"),
    );
    expect(cardErrors).toContainEqual(
      expect.stringContaining("intensity is only allowed on chrome, overlay, modal, hint and dock"),
    );

    const thinOnOverlay = patch({
      surfaces: { overlay: { material: "glass-clear" } },
    });
    const thinErrors = validateThemeInvariants(thinOnOverlay);
    expect(thinErrors).toContainEqual(
      expect.stringContaining("ios ultraThin is only allowed on chrome and dock"),
    );
    expect(thinErrors).toContainEqual(
      expect.stringContaining("material glass clear is only allowed on dock"),
    );

    const removed = {
      ...nshGallery,
      spec: {
        ...base,
        surfaces: {
          ...base.surfaces,
          overlay: { ...base.surfaces.overlay, glass: { level: "regular" } },
        },
      },
    } as never;
    expect(validateThemeInvariants(removed)).toContainEqual(
      expect.stringContaining("has removed field glass; use material"),
    );

    const tinted = {
      ...nshGallery,
      spec: {
        ...base,
        materials: { acrylic: { tint: { color: "foreground" } } },
      },
    } as never;
    expect(validateThemeInvariants(tinted)).toContainEqual(
      expect.stringContaining("materials.acrylic has removed field tint"),
    );

    const badIntensity = {
      ...nshGallery,
      spec: {
        ...base,
        surfaces: {
          ...base.surfaces,
          modal: { ...base.surfaces.modal, intensity: 1.2 },
        },
      },
    } as never;
    expect(validateThemeInvariants(badIntensity)).toContainEqual(
      expect.stringContaining("surfaces.modal.light intensity=1.2 outside [0, 1]"),
    );
  });
});
