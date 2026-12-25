import { describe, expect, test } from "bun:test";

import { withAccent, withSystemAccent } from "../accent";
import { contrastRatio } from "../relative-color";
import { resolvePalette } from "../schema";
import type { AppTheme, Mode } from "../spec";
import { ALL_THEMES, apple, heroui, nshGallery, winui } from "../themes";

const line = (theme: AppTheme, mode: Mode) => theme.theme.cssVars[mode]["primary-line"];

describe("primary-line", () => {
  test("is primary exactly where primary reads at 3:1 on the page, a card and a popover", () => {
    for (const theme of ALL_THEMES) {
      for (const mode of ["light", "dark"] as const) {
        const palette = resolvePalette(theme.spec.tokens[mode]);
        const { primary, background, card, popover } = palette;
        const own = palette["primary-ink"] === undefined;
        const reads = [background, card, popover].every((bg) => contrastRatio(primary, bg) >= 3);
        expect(line(theme, mode), `${theme.id} ${mode}`).toBe(
          own || reads ? "var(--primary)" : "var(--primary-ink)",
        );
      }
    }
  });

  test("HeroUI and WinUI draw lines in their own accent; the gallery's lime falls back on white", () => {
    for (const mode of ["light", "dark"] as const) {
      expect(line(heroui, mode)).toBe("var(--primary)");
      expect(line(winui, mode)).toBe("var(--primary)");
    }
    expect(line(nshGallery, "light")).toBe("var(--primary-ink)");
    expect(line(nshGallery, "dark")).toBe("var(--primary)");
  });

  test("follows a system or chosen accent", () => {
    for (const pick of [withSystemAccent, withAccent]) {
      expect(line(pick(apple, "#1d4ed8"), "light")).toBe("var(--primary)");
      expect(line(pick(apple, "#ffd60a"), "light")).toBe("var(--primary-ink)");
      expect(line(pick(apple, "#ffd60a"), "dark")).toBe("var(--primary)");
    }
  });
});
