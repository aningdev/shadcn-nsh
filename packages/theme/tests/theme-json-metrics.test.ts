import { describe, expect, test } from "bun:test";

import { SHARED_TYPE_SCALE } from "../schema";
import type { TypeRole } from "../spec";
import { ALL_THEMES, nshGallery } from "../themes";

const TIERED = [
  ["height-sm", "height", "sm"],
  ["height-md", "height", "md"],
  ["height-lg", "height", "lg"],
  ["icon-sm", "icon", "sm"],
  ["icon-md", "icon", "md"],
  ["icon-lg", "icon", "lg"],
  ["density-pad", "density", "pad"],
  ["density-gap", "density", "gap"],
  ["control-padding", "control", "padding"],
  ["control-gap", "control", "gap"],
  ["item-inset", "item", "inset"],
  ["item-pad", "item", "pad"],
  ["item-bleed", "item", "bleed"],
] as const;

const TYPE_ROLES: TypeRole[] = [
  "micro",
  "caption",
  "detail",
  "body",
  "label",
  "title",
  "headline",
  "display",
];

describe("compiled theme.json metrics, type, focus and durations", () => {
  test("emits all 92 shared theme keys (7 existing + 85 new), never font-size-*", () => {
    expect(Object.keys(nshGallery.theme.cssVars.theme)).toHaveLength(92);
    expect(
      Object.keys(nshGallery.theme.cssVars.theme).filter((key) => key.startsWith("font-size-")),
    ).toEqual([]);
  });

  for (const theme of ALL_THEMES) {
    test(`${theme.id}: every emitted value equals the spec`, () => {
      const vars = theme.theme.cssVars.theme;
      const { metrics, feedback, motion } = theme.spec;
      expect(vars["font-sans"]).toBe(theme.spec.tokens.font?.sans ?? "system-ui");
      expect(vars["font-mono"]).toBe(theme.spec.tokens.font?.mono ?? "monospace");
      for (const [name, group, step] of TIERED) {
        const tiers = metrics[group] as unknown as Record<
          "pointer" | "touch",
          Record<string, number>
        >;
        expect(vars[name], name).toBe(`${tiers.pointer[step]}px`);
        expect(vars[`${name}-touch`], `${name}-touch`).toBe(`${tiers.touch[step]}px`);
      }
      expect(vars.hit).toBe(`${metrics.hit.pointer}px`);
      expect(vars["hit-touch"]).toBe(`${metrics.hit.touch}px`);

      for (const role of TYPE_ROLES) {
        const scale = SHARED_TYPE_SCALE[role];
        expect(vars[`text-${role}`], `text-${role}`).toBe(`${scale.fontSize.pointer}px`);
        expect(vars[`text-${role}--line-height`], `text-${role}--line-height`).toBe(
          `${scale.lineHeight.pointer}px`,
        );
        expect(vars[`text-${role}-touch`], `text-${role}-touch`).toBe(`${scale.fontSize.touch}px`);
        expect(vars[`text-${role}-touch--line-height`], `text-${role}-touch--line-height`).toBe(
          `${scale.lineHeight.touch}px`,
        );
        expect(vars[`text-${role}--font-weight`], `text-${role}--font-weight`).toBe(
          String(metrics.typography[role].fontWeight),
        );
        expect(vars[`text-${role}--letter-spacing`], `text-${role}--letter-spacing`).toBe(
          `${metrics.typography[role].letterSpacing}px`,
        );
      }

      expect(vars["stroke-hairline"]).toBe(`${metrics.stroke.hairline}px`);
      expect(vars["stroke-control"]).toBe(`${metrics.stroke.control}px`);
      expect(vars["focus-width"]).toBe(`${feedback.focus.width}px`);
      expect(vars["focus-offset"]).toBe(`${feedback.focus.offset}px`);
      for (const role of ["instant", "fast", "base", "slow", "slower"] as const) {
        expect(vars[`duration-${role}`], `duration-${role}`).toBe(String(motion[role].duration));
      }
      expect(Object.keys(vars)).toHaveLength(92);
    });
  }
});
