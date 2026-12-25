import { describe, expect, test } from "bun:test";

import { chooseSystemAccent, withSystemAccent } from "../accent";
import { contrastRatio } from "../relative-color";
import { defineTheme } from "../schema";
import type { AppTheme } from "../spec";
import { apple, material, shadcn, winui } from "../themes";

describe("system accent", () => {
  test("chooseSystemAccent only picks a valid system colour for a system-accent theme", () => {
    expect(chooseSystemAccent("theme", "#1d4ed8")).toBeNull();
    expect(chooseSystemAccent("system", null)).toBeNull();
    expect(chooseSystemAccent("system", "not-a-color")).toBeNull();
    expect(chooseSystemAccent("system", "  #1d4ed8  ")).toBe("#1d4ed8");
  });

  test("withSystemAccent derives primary, ring and readable ink for both modes", () => {
    const effective = withSystemAccent(apple, "#ffd60a");
    expect(effective).not.toBe(apple);
    for (const mode of ["light", "dark"] as const) {
      const palette = effective.spec.tokens[mode];
      expect(palette.primary).toBe("#ffd60a");
      expect(contrastRatio(palette["primary-foreground"], palette.primary)).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(contrastRatio(palette.ring, palette.background)).toBeGreaterThanOrEqual(3);
      expect(
        contrastRatio(palette["primary-ink"] ?? palette.primary, palette.background),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("a system accent wears the platforms' white label while white reads at 3:1", () => {
    // macOS's default accent and its light-appearance blue: white, as on the platform's buttons, in
    // every theme and appearance, Material's and WinUI's dark labels included.
    for (const theme of [apple, material, winui]) {
      for (const blue of ["#007aff", "#3478f6"]) {
        for (const mode of ["light", "dark"] as const) {
          const palette = withSystemAccent(theme, blue).spec.tokens[mode];
          expect(palette["primary-foreground"]).toBe("oklch(1 0 0)");
        }
      }
    }
  });

  test("theme-accent themes and explicit primary patches ignore the system colour", () => {
    expect(withSystemAccent(shadcn, "#1d4ed8")).toBe(shadcn);

    const pinned: AppTheme = defineTheme({
      id: "pinned",
      label: "Pinned",
      extends: apple.spec,
      tokens: { dark: { primary: "#3b82f6" } },
    });
    expect(withSystemAccent(pinned, "#1d4ed8")).toBe(pinned);
  });

  test("static primary tints are re-derived from the chosen accent", () => {
    const effective = withSystemAccent(winui, "#1d4ed8");
    const tint = effective.spec.tokens.tints?.light?.primary;
    expect(tint).toContain("color-mix");
    expect(tint).toContain("#1d4ed8");
  });

  test("results are cached per theme and system colour", () => {
    const first = withSystemAccent(apple, "#1d4ed8");
    expect(withSystemAccent(apple, "#1d4ed8")).toBe(first);
    expect(withSystemAccent(apple, "#22c55e")).not.toBe(first);
    expect(withSystemAccent(apple, null)).toBe(apple);
  });
});
