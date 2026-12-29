import { describe, expect, test } from "bun:test";

import {
  contrastRatio,
  evaluateRelativeOklch,
  oklchColor,
  parseColor,
  parseOklchValue,
  parseRelativeOklch,
  replaceRelativeColors,
  rgbToOklch,
} from "../relative-color";
import type { ThemeSpec } from "../spec";
import { ALL_THEMES } from "../themes";

const near = (actual: number, expected: number, tolerance: number) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);

const hueDistance = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

function evaluate(expression: string, source: string): string {
  const parsed = parseRelativeOklch(expression);
  expect(parsed, expression).toBeDefined();
  const base = parseOklchValue(source);
  expect(base, source).toBeDefined();
  return evaluateRelativeOklch(parsed!, base!);
}

function readPath(root: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>((value, key) => (value as Record<string, unknown>)[key], root);
}

/** A hex color as the `oklch()` a palette holds. */
function rgbToOklchText(hex: string): string {
  const { l, c, h } = rgbToOklch(parseColor(hex));
  return oklchColor(l, c, h);
}

/** Accents an app or the system may pick, from blue to graphite, as a palette holds them. */
const ACCENTS = [
  "#007aff",
  "#af52de",
  "#ff2d55",
  "#e5342b",
  "#ff9500",
  "#ffcc00",
  "#28a745",
  "#6e6e73",
].map(rgbToOklchText);

/** Every `oklch(…)` literal in a string, in written order. */
function literals(value: string): string[] {
  return value.match(/oklch\([^()]*(?:\([^()]*\)[^()]*)*\)/gi) ?? [];
}

describe("relative OKLCH evaluation", () => {
  const base = "oklch(0.6 0.2 120 / 0.5)";

  test("keywords copy each channel and alpha", () => {
    expect(evaluate("oklch(from {primary} l c h)", base)).toBe(oklchColor(0.6, 0.2, 120, 0.5));
    expect(evaluate("oklch(from {primary} l c h / alpha)", base)).toBe(
      oklchColor(0.6, 0.2, 120, 0.5),
    );
  });

  test("numbers set channels and alpha directly", () => {
    expect(evaluate("oklch(from {primary} 0.8 0.1 200 / 0.25)", base)).toBe(
      oklchColor(0.8, 0.1, 200, 0.25),
    );
    expect(evaluate("oklch(from {primary} 0.8 0.1 200)", base)).toBe(
      oklchColor(0.8, 0.1, 200, 0.5),
    );
    expect(evaluate("oklch(from {primary} 0.8 0.1 200)", "oklch(0.6 0.2 120)")).toBe(
      oklchColor(0.8, 0.1, 200, 1),
    );
  });

  test("calc +, - and * on keywords, with clamping and hue wrap", () => {
    expect(
      evaluate(
        "oklch(from {primary} calc(l + 0.2) calc(c - 0.05) calc(h + 250) / calc(alpha * 0.5))",
        base,
      ),
    ).toBe(oklchColor(0.8, 0.15, 10, 0.25));
    expect(
      evaluate(
        "oklch(from {primary} calc(l - 0.9) calc(c * 2) calc(h - 130) / calc(alpha + 0.75))",
        base,
      ),
    ).toBe(oklchColor(0, 0.4, 350, 1));
    expect(
      evaluate("oklch(from {primary} calc(l * 0.5) c calc(h - 120) / calc(alpha - 0.3))", base),
    ).toBe(oklchColor(0.3, 0.2, 0, 0.2));
  });

  test("old alpha syntax still evaluates with numeric alpha", () => {
    expect(evaluate("oklch(from {primary} l c h / 0.25)", "oklch(0.6 0.2 120)")).toBe(
      oklchColor(0.6, 0.2, 120, 0.25),
    );
  });

  test("hex, rgb() and oklch() token values all parse to OKLCH", () => {
    const red = rgbToOklch(parseColor("#ff0000"));
    const fromHex = parseOklchValue("#ff0000")!;
    near(fromHex.l, red.l, 1e-6);
    near(fromHex.c, red.c, 1e-6);
    near(fromHex.h, red.h, 1e-3);
    near(fromHex.a, 1, 1e-9);

    const fromShort = parseOklchValue("#f00")!;
    near(fromShort.h, red.h, 1e-3);

    const fromRgb = parseOklchValue("rgba(255, 0, 0, 0.5)")!;
    near(fromRgb.h, red.h, 1e-3);
    near(fromRgb.a, 0.5, 1e-9);

    const fromOklch = parseOklchValue("oklch(0.84755 0.18012 124.318)")!;
    expect(fromOklch.l).toBe(0.84755);
    expect(fromOklch.c).toBe(0.18012);
    expect(fromOklch.h).toBe(124.318);
    expect(fromOklch.a).toBe(1);

    const outHex = replaceRelativeColors("oklch(from {brand} calc(l * 0.5) c h)", () => "#ff0000");
    const parsed = parseOklchValue(outHex)!;
    near(parsed.l, red.l * 0.5, 1e-5);
    near(parsed.c, red.c, 1e-5);
    near(parsed.h, red.h, 1e-3);

    const outRgb = replaceRelativeColors(
      "oklch(from {brand} l c calc(h + 10))",
      () => "rgb(255, 0, 0)",
    );
    near(hueDistance(parseOklchValue(outRgb)!.h, red.h + 10), 0, 1e-3);

    const outOklch = replaceRelativeColors(
      "oklch(from {brand} calc(l + 0.1) calc(c * 0.5) calc(h - 20))",
      () => "oklch(0.5 0.2 120)",
    );
    expect(outOklch).toBe(oklchColor(0.6, 0.1, 100, 1));
  });

  test("an unparseable token or expression is returned unchanged", () => {
    const unparseable = "oklch(from {primary} calc(l + 0.1) c h)";
    expect(replaceRelativeColors(unparseable, () => "color-mix(in srgb, red 50%, blue)")).toBe(
      unparseable,
    );
    expect(replaceRelativeColors(unparseable, () => undefined)).toBe(unparseable);
    const malformed = "oklch(from {primary} calc(l + 0.1) c)";
    expect(replaceRelativeColors(malformed, () => "oklch(0.6 0.2 120)")).toBe(malformed);
  });

  test("relative expressions inside gradient strings resolve in place", () => {
    const gradient =
      "linear-gradient(180deg, oklch(from {primary} calc(l + 0.1) c h) 0%, {primary} 100%)";
    expect(replaceRelativeColors(gradient, () => "oklch(0.6 0.2 120)")).toBe(
      `linear-gradient(180deg, ${oklchColor(0.7, 0.2, 120, 1)} 0%, {primary} 100%)`,
    );
  });
});

describe("theme primary-derived literals", () => {
  const original: Record<string, Record<string, Record<string, string>>> = {
    "nsh-gallery": {
      light: {
        "elevation.light.edgeAccent.pointer":
          "inset 0 1px 0 oklch(0.92723 0.08941 124.318), inset 0 -1px 0 oklch(0.80077 0.17287 124.318), 0 1px 0 oklch(0.42761 0.11265 124.318 / 0.14)",
        "controls.face.primary.light.border": "oklch(0.72972 0.17559 126.067)",
        "controls.switch.thumb.checked.edge.light": "oklch(0.72099 0.15728 124.776)",
        "controls.fill.gradient.light":
          "linear-gradient(180deg, oklch(0.80472 0.1815 126.061) 0%, oklch(0.75073 0.18465 126.794) 100%)",
        "controls.fill.edge.light": "oklch(0.72972 0.17559 126.067)",
        "controls.fill.highlight.light": "inset 0 1px 0 oklch(0.85928 0.13746 124.318)",
      },
      dark: {
        "elevation.dark.edgeAccent.pointer":
          "inset 0 1px 0 oklch(0.94556 0.07774 123.959), inset 0 -1px 0 oklch(0.80642 0.15222 123.959), 0 1px 0 oklch(0 0 0 / 0.35)",
        "controls.face.primary.dark.border": "oklch(0.83001 0.16421 124.587)",
        "controls.switch.thumb.checked.edge.dark": "oklch(0.71963 0.15821 125.456)",
        "controls.fill.gradient.dark":
          "linear-gradient(180deg, oklch(0.88348 0.15928 123.937) 0%, oklch(0.83973 0.16469 124.137) 100%)",
        "controls.fill.edge.dark": "oklch(0.71963 0.15821 125.456)",
        "controls.fill.highlight.dark": "inset 0 1px 0 oklch(0.91536 0.11595 123.959)",
      },
    },
    winui: {
      light: {
        "controls.face.primary.light.border": "oklch(0.52768 0.14982 252.341)",
        "controls.face.primary.light.borderBottom": "oklch(0.42758 0.14363 252.962)",
        "feedback.press.primary.face.light": "oklch(0.5773 0.13223 250.006)",
        "feedback.press.primary.ink.light": "oklch(0.87245 0.03754 247.003)",
      },
      dark: {
        "controls.face.primary.dark.border": "oklch(0.81732 0.11439 230)",
        "controls.face.primary.dark.borderBottom": "oklch(0.7208 0.10826 230.667)",
        "feedback.press.primary.face.dark": "oklch(0.70029 0.10192 230.522)",
        "feedback.press.primary.ink.dark": "oklch(0.42706 0.05878 229.834)",
      },
    },
  };

  for (const [themeId, modes] of Object.entries(original)) {
    const theme = ALL_THEMES.find((entry) => entry.id === themeId)!;

    for (const [mode, entries] of Object.entries(modes)) {
      test(`${themeId} ${mode}: every primary-derived literal recomputes to the original`, () => {
        const tokens = theme.spec.tokens[mode as "light" | "dark"];
        const read = (name: string) =>
          (tokens as unknown as Record<string, string | undefined>)[name] ?? undefined;

        for (const [path, expected] of Object.entries(entries)) {
          const actual = readPath(theme.spec, path) as string;
          expect(actual, `${themeId} ${path} still has a relative expression`).toContain(
            "oklch(from {primary}",
          );
          const resolved = replaceRelativeColors(actual, read).replaceAll(
            "{primary}",
            tokens.primary!,
          );
          const expectedResolved = expected.replaceAll("{primary}", tokens.primary!);
          const got = literals(resolved);
          const want = literals(expectedResolved);
          expect(got.length, `${themeId} ${path} literal count`).toBe(want.length);
          for (let index = 0; index < want.length; index += 1) {
            const a = parseOklchValue(got[index]!)!;
            const b = parseOklchValue(want[index]!)!;
            near(a.l, b.l, 0.001);
            near(a.c, b.c, 0.001);
            near(hueDistance(a.h, b.h), 0, 0.1);
            near(a.a, b.a, 0.001);
          }
          // Non-colour text (gradient geometry, inset keywords) is unchanged.
          expect(resolved.replaceAll(/oklch\([^()]*(?:\([^()]*\)[^()]*)*\)/gi, "oklch()")).toBe(
            expectedResolved.replaceAll(/oklch\([^()]*(?:\([^()]*\)[^()]*)*\)/gi, "oklch()"),
          );
        }
      });
    }
  }

  // The finish was tuned on the lime; a fixed white line glared on darker accents (over 2:1).
  test("nsh-gallery's rim, top line and bottom line stay as quiet on any accent as on the lime", () => {
    const { spec } = ALL_THEMES.find((entry) => entry.id === "nsh-gallery")!;
    for (const mode of ["light", "dark"] as const) {
      const lines = (primary: string) => {
        const resolve = (path: string) =>
          literals(replaceRelativeColors(readPath(spec, path) as string, () => primary));
        const [top, bottom] = resolve(`elevation.${mode}.edgeAccent.pointer`);
        const [rim] = resolve(`controls.face.primary.${mode}.border`);
        return [rim!, top!, bottom!].map((line) => contrastRatio(line, primary));
      };
      const lime = lines(spec.tokens[mode].primary);
      for (const accent of ACCENTS) {
        lines(accent).forEach((ratio, index) =>
          expect(ratio, `${mode} ${accent} line ${index}`).toBeLessThan(lime[index]! + 0.15),
        );
      }
    }
  });

  // A touch screen's three pixels to a point make a strong line read as a second layer.
  test("nsh-gallery's lines are quieter on touch than with a pointer, on any accent", () => {
    const { spec } = ALL_THEMES.find((entry) => entry.id === "nsh-gallery")!;
    for (const mode of ["light", "dark"] as const) {
      for (const accent of [spec.tokens[mode].primary, ...ACCENTS]) {
        const lines = (input: "pointer" | "touch") =>
          literals(
            replaceRelativeColors(
              readPath(spec, `elevation.${mode}.edgeAccent.${input}`) as string,
              () => accent,
            ),
          )
            .slice(0, 2)
            .map((line) => contrastRatio(line, accent));
        const pointer = lines("pointer");
        lines("touch").forEach((ratio, index) =>
          expect(ratio, `${mode} ${accent} line ${index}`).toBeLessThan(pointer[index]!),
        );
      }
    }
  });

  test("winui's bottom line stays a hint of depth on any accent", () => {
    const { spec } = ALL_THEMES.find((entry) => entry.id === "winui")!;
    for (const mode of ["light", "dark"] as const) {
      const path = `controls.face.primary.${mode}.borderBottom`;
      for (const accent of [spec.tokens[mode].primary, ...ACCENTS]) {
        const line = replaceRelativeColors(readPath(spec, path) as string, () => accent);
        const ratio = contrastRatio(line, accent);
        expect(ratio, `${mode} ${accent}`).toBeGreaterThan(1.2);
        expect(ratio, `${mode} ${accent}`).toBeLessThan(1.5);
      }
    }
  });

  test("every relative expression in the built-in themes is one audited above", () => {
    const countPaths = (value: unknown, path: string, out: string[]) => {
      if (typeof value === "string") {
        if (value.includes("oklch(from {primary}")) out.push(path);
      } else if (Array.isArray(value)) {
        value.forEach((item, index) => countPaths(item, `${path}[${index}]`, out));
      } else if (value && typeof value === "object") {
        for (const [key, child] of Object.entries(value)) {
          countPaths(child, path ? `${path}.${key}` : key, out);
        }
      }
    };
    const audited = new Set<string>();
    for (const [themeId, modes] of Object.entries(original)) {
      const theme = ALL_THEMES.find((entry) => entry.id === themeId)!;
      for (const paths of Object.values(modes)) {
        for (const path of Object.keys(paths)) audited.add(`${themeId}:${path}`);
        // The touch lines take half of the audited pointer steps; the test below holds them to it.
        for (const path of Object.keys(paths).filter((key) => key.endsWith(".pointer"))) {
          audited.add(`${themeId}:${path.replace(/pointer$/, "touch")}`);
        }
      }
      const found: string[] = [];
      for (const section of ["surfaces", "controls", "feedback", "elevation"] as const) {
        countPaths((theme.spec as ThemeSpec)[section], section, found);
      }
      for (const path of found)
        expect(audited.has(`${themeId}:${path}`), `${themeId}:${path}`).toBe(true);
    }
  });
});
