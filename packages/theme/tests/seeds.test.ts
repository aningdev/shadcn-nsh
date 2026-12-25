import { describe, expect, test } from "bun:test";

import { validateThemeInvariants } from "../../../scripts/theme/invariants";
import { defineTheme, inheritedSpec, themePatch } from "../schema";
import type { ThemeSeeds } from "../seeds";
import { baseSpec } from "../themes/nsh-gallery";

const seeded = (id: string, seeds: ThemeSeeds) =>
  defineTheme({ id, label: id, extends: baseSpec, seeds });

/**
 * Every `SlotCorner` in the control tree, walked by field name the same way `seeds.ts` walks it,
 * pinned to this literal list: a new corner field must be reviewed here, not silently skipped.
 */
const CORNER_SITES = [
  "badge.corner",
  "badge.field.corner",
  "button.corner.sm",
  "button.corner.md",
  "button.corner.lg",
  "chart.legend.corner",
  "choice.cell",
  "choice.corner.pointer",
  "choice.corner.touch",
  "popup.corner",
  "slider.thumb.corner",
  "switch.corner",
  "switch.thumb.corner",
  "tabs.track.corner",
  "toolbar.track.corner",
  "track.corner",
] as const;

function cornerSites(node: unknown, path: string[] = [], out: string[] = []): string[] {
  if (typeof node !== "object" || node === null || Array.isArray(node)) return out;
  for (const [key, value] of Object.entries(node)) {
    const next = [...path, key];
    if (key === "corner" || key === "cell") {
      if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        for (const tier of Object.keys(value)) out.push([...next, tier].join("."));
      } else {
        out.push(next.join("."));
      }
    } else {
      cornerSites(value, next, out);
    }
  }
  return out;
}

function numericCorners(node: unknown): Map<string, number> {
  const out = new Map<string, number>();
  const walk = (value: unknown, path: string[]) => {
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      for (const [key, child] of Object.entries(value)) {
        const next = [...path, key];
        if (key === "corner" || key === "cell") {
          if (typeof child === "number") out.set(next.join("."), child);
          else if (typeof child === "object" && child !== null && !Array.isArray(child)) {
            for (const [tier, tierValue] of Object.entries(child)) {
              if (typeof tierValue === "number") out.set([...next, tier].join("."), tierValue);
            }
          }
        } else {
          walk(child, next);
        }
      }
    }
  };
  walk(node, []);
  return out;
}

describe("seeds.radius", () => {
  test("moves the radius roles and every numeric corner by the same delta", () => {
    const theme = seeded("radius", { radius: 12 });
    const base = numericCorners(baseSpec.controls);
    const corners = numericCorners(theme.spec.controls);
    expect([...numericCorners(baseSpec.controls).keys()].toSorted()).toEqual([
      "chart.legend.corner",
      "choice.corner.pointer",
      "choice.corner.touch",
    ]);
    for (const [path, value] of base) expect(corners.get(path), path).toBe(value + 4);

    expect(theme.spec.tokens.radius).toEqual({
      control: 12,
      container: 16,
      modal: 18,
      curve: baseSpec.tokens.radius.curve,
    });
    expect(theme.spec.controls.choice.corner).toEqual({ pointer: 9, touch: 11 });
    expect(theme.spec.controls.chart.legend.corner).toBe(6.5);
  });

  test("finds every corner field, with none left for a future rename to skip", () => {
    expect(cornerSites(baseSpec.controls).toSorted()).toEqual(CORNER_SITES.toSorted());
  });

  test("keeps role references and `full`", () => {
    const theme = seeded("radius-refs", { radius: 4 });
    expect(theme.spec.controls.button.corner).toEqual({
      sm: "control",
      md: "control",
      lg: "control",
    });
    expect(theme.spec.controls.popup.corner).toBe("container");
    expect(theme.spec.controls.tabs.track.corner).toBe("full");
  });

  test("floors a negative delta at 0", () => {
    const theme = seeded("radius-floor", { radius: 2 });
    expect(theme.spec.tokens.radius).toEqual({
      control: 2,
      container: 6,
      modal: 8,
      curve: baseSpec.tokens.radius.curve,
    });
    expect(theme.spec.controls.choice.corner).toEqual({ pointer: 0, touch: 1 });
    expect(theme.spec.controls.chart.legend.corner).toBe(0);
    expect(validateThemeInvariants(theme)).toEqual([]);
  });

  test("rejects a non-finite or negative seed", () => {
    expect(() => seeded("radius-nan", { radius: Number.NaN })).toThrow(RangeError);
    expect(() => seeded("radius-negative", { radius: -1 })).toThrow(/seeds\.radius/);
  });
});

describe("seeds.controlHeight", () => {
  test("a number moves `md` and keeps the theme's `sm` / `lg` steps", () => {
    const theme = seeded("height-number", { controlHeight: 32 });
    expect(theme.spec.metrics.height).toEqual({
      pointer: { sm: 28, md: 32, lg: 36 },
      touch: { sm: 32, md: 40, lg: 48 },
    });
    expect(validateThemeInvariants(theme)).toEqual([]);
  });

  test("an object states each tier", () => {
    const theme = seeded("height-tiers", { controlHeight: { pointer: 24, touch: 44 } });
    expect(theme.spec.metrics.height).toEqual({
      pointer: { sm: 20, md: 24, lg: 28 },
      touch: { sm: 36, md: 44, lg: 52 },
    });
    expect(validateThemeInvariants(theme)).toEqual([]);
  });

  test("throws on a seed off the 4pt grid, naming the step", () => {
    expect(() => seeded("height-grid", { controlHeight: 30 })).toThrow(
      /metrics\.height\.pointer\.sm=26/,
    );
  });

  test("throws when touch drops below pointer, naming the step", () => {
    expect(() => seeded("height-touch", { controlHeight: { pointer: 32, touch: 28 } })).toThrow(
      /metrics\.height\.touch\.sm=20 < metrics\.height\.pointer\.sm=28/,
    );
  });
});

describe("seeds.duration", () => {
  test("scales every timing by `seed / motion.base.duration`", () => {
    const theme = seeded("duration", { duration: 200 });
    expect(theme.spec.motion.instant.duration).toBe(100);
    expect(theme.spec.motion.fast.duration).toBe(150);
    expect(theme.spec.motion.base.duration).toBe(200);
    expect(theme.spec.motion.slow.duration).toBe(300);
    expect(theme.spec.motion.slower.duration).toBe(417);
    expect(theme.spec.motion.presets.themeSwitch.duration).toBe(167);
    expect(theme.spec.motion.base.easing).toBe(baseSpec.motion.base.easing);
  });

  test("rounds to whole milliseconds, never below 1", () => {
    const theme = seeded("duration-round", { duration: 150 });
    expect(theme.spec.motion.instant.duration).toBe(75);
    expect(theme.spec.motion.fast.duration).toBe(113);
    expect(theme.spec.motion.slower.duration).toBe(313);
  });

  test("keeps a theme switch that does not animate at 0", () => {
    const still: typeof baseSpec = {
      ...baseSpec,
      motion: {
        ...baseSpec.motion,
        presets: {
          ...baseSpec.motion.presets,
          themeSwitch: { ...baseSpec.motion.presets.themeSwitch, duration: 0 },
        },
      },
    };
    const theme = defineTheme({
      id: "still",
      label: "still",
      extends: still,
      seeds: { duration: 400 },
    });
    expect(theme.spec.motion.presets.themeSwitch.duration).toBe(0);
  });

  test("rejects a non-positive seed", () => {
    expect(() => seeded("duration-zero", { duration: 0 })).toThrow(/seeds\.duration/);
  });
});

describe("seeds merge order", () => {
  test("this patch's own L2 fields win over the derivation", () => {
    const theme = defineTheme({
      id: "l2-wins",
      label: "l2-wins",
      extends: baseSpec,
      seeds: { radius: 12, controlHeight: 32, duration: 200 },
      tokens: { radius: { control: 20 } },
      metrics: { height: { pointer: { md: 36 } } },
      motion: { base: { duration: 300, easing: baseSpec.motion.base.easing } },
    });
    expect(theme.spec.tokens.radius.control).toBe(20);
    expect(theme.spec.tokens.radius.container).toBe(16);
    expect(theme.spec.metrics.height.pointer.md).toBe(36);
    expect(theme.spec.motion.base.duration).toBe(300);
  });

  test("seeds derive from the spec `paradigm` expands, not from `extends`", () => {
    const soft = (seeds: ThemeSeeds) =>
      defineTheme({
        id: "soft",
        label: "soft",
        extends: baseSpec,
        paradigm: { corner: "lg", shadow: "lg" },
        seeds,
      });
    const plain = soft({});
    const square = soft({ radius: 4 });
    expect(plain.spec.tokens.radius.control).toBe(12);
    expect(plain.spec.tokens.radius.container).toBe(16);
    expect(plain.spec.surfaces.card.shadow).toBe("lg");
    expect(square.spec.tokens.radius).toEqual({
      ...plain.spec.tokens.radius,
      control: 4,
      container: 8,
      modal: 12,
    });
    expect(validateThemeInvariants(square)).toEqual([]);
  });

  test("`inheritedSpec` sees the seeded base, so a redundant row is still caught", () => {
    const theme = seeded("inherited", { radius: 12 });
    expect(inheritedSpec(theme)?.tokens.radius.control).toBe(12);
    expect(inheritedSpec(theme)?.controls.choice.corner).toEqual({ pointer: 9, touch: 11 });
    expect(themePatch(theme)?.seeds).toEqual({ radius: 12 });
    expect("seeds" in theme.spec).toBe(false);

    const redundant = defineTheme({
      id: "redundant",
      label: "redundant",
      extends: baseSpec,
      seeds: { radius: 12 },
      tokens: { radius: { control: 12 } },
    });
    expect(validateThemeInvariants(redundant)).toContain(
      "theme(redundant): overrides `tokens.radius.control` with the value it inherits (12); delete it",
    );
  });

  test("seed families combine and pass the invariants", () => {
    const theme = seeded("combined", { radius: 12, controlHeight: 32, duration: 200 });
    expect(validateThemeInvariants(theme)).toEqual([]);
    expect(theme.spec.tokens.radius.control).toBe(12);
    expect(theme.spec.metrics.height.pointer.md).toBe(32);
    expect(theme.spec.motion.base.duration).toBe(200);
  });

  test("no seeds is exactly the previous merge", () => {
    const id = "no-seeds";
    const plain = defineTheme({ id, label: id, extends: baseSpec });
    const empty = defineTheme({ id, label: id, extends: baseSpec, seeds: {} });
    expect(empty.spec).toEqual(plain.spec);

    const { id: _id, label: _label, meta: _meta, ...baseRest } = baseSpec;
    const { id: _themeId, label: _themeLabel, meta: _themeMeta, ...specRest } = plain.spec;
    expect(specRest).toEqual(baseRest);
  });
});
