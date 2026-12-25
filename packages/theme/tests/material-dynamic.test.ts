import { describe, expect, test } from "bun:test";

import { withSystemAccent } from "../accent";
import { parseOklchValue, replaceRelativeColors } from "../relative-color";
import { compileNshTheme, defineTheme, resolvePalette } from "../schema";
import type { CorePalette, Mode } from "../spec";
import { material } from "../themes";

const NEUTRALS = [
  "background",
  "card",
  "popover",
  "muted",
  "foreground",
  "muted-foreground",
  "secondary",
  "accent",
  "border",
  "line",
  "input",
  "ring",
] as const;

/** Material's palette before the neutrals became relative (`origin/main`). */
const PREVIOUS: Record<Mode, Record<string, string>> = {
  light: {
    background: "oklch(0.98379 0.01284 321.894)",
    card: "oklch(0.96728 0.01181 313.217)",
    popover: "oklch(0.95363 0.01471 312.243)",
    muted: "oklch(0.91401 0.01366 314.754)",
    foreground: "oklch(0.22652 0.00999 303.714)",
    "muted-foreground": "oklch(0.39805 0.01736 303.721)",
    primary: "oklch(0.49552 0.13046 293.709)",
    "primary-foreground": "oklch(1 0 0)",
    secondary: "oklch(0.91633 0.03651 303.106)",
    accent: "oklch(0.91633 0.03651 303.106)",
    border: "oklch(0.82875 0.01776 308.223)",
    line: "oklch(0.82875 0.01776 308.223)",
    input: "oklch(0.56675 0.01627 308.142)",
    ring: "oklch(0.48593 0.03575 299.615)",
    info: "oklch(0.49488 0.19916 260.601)",
    success: "oklch(0.46701 0.12465 148.199)",
    warning: "oklch(0.4917 0.11532 59.988)",
    destructive: "oklch(0.50128 0.17832 28.705)",
  },
  dark: {
    background: "oklch(0.18738 0.01241 300.422)",
    card: "oklch(0.22652 0.00999 303.714)",
    popover: "oklch(0.24451 0.01344 298.463)",
    muted: "oklch(0.32979 0.01247 298.761)",
    foreground: "oklch(0.91401 0.01366 314.754)",
    "muted-foreground": "oklch(0.82875 0.01776 308.223)",
    primary: "oklch(0.83493 0.09457 298.018)",
    "primary-foreground": "oklch(0.3251 0.13529 291.152)",
    secondary: "oklch(0.40052 0.034 298.591)",
    accent: "oklch(0.40052 0.034 298.591)",
    border: "oklch(0.39805 0.01736 303.721)",
    line: "oklch(0.33 0.01736 303.721)",
    input: "oklch(0.65664 0.01531 304.011)",
    ring: "oklch(0.83027 0.03743 303.029)",
    info: "oklch(0.82483 0.07966 260.263)",
    success: "oklch(0.79187 0.1427 151.592)",
    warning: "oklch(0.83272 0.14292 74.076)",
    destructive: "oklch(0.83449 0.06771 22.012)",
  },
};

const STATUS_ROLES = new Set(["info", "success", "warning", "destructive"]);

const hueDistance = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

function hueOf(value: string): number {
  const oklch = parseOklchValue(value);
  expect(oklch, value).toBeDefined();
  return oklch!.h;
}

function chromaOf(value: string): number {
  const oklch = parseOklchValue(value);
  expect(oklch, value).toBeDefined();
  return oklch!.c;
}

function withPrimary(primary: string): CorePalette[] {
  const changed = defineTheme({
    id: "material-blue",
    label: "Material Blue",
    extends: material.spec,
    tokens: {
      light: { ...material.spec.tokens.light, primary },
      dark: { ...material.spec.tokens.dark, primary },
    },
  });
  return [resolvePalette(changed.spec.tokens.light), resolvePalette(changed.spec.tokens.dark)];
}

describe("palette relative colours", () => {
  test("Material resolves to its previous literal palette in both appearances", () => {
    for (const mode of ["light", "dark"] as const) {
      const resolved = resolvePalette(material.spec.tokens[mode]);
      for (const [key, value] of Object.entries(PREVIOUS[mode])) {
        expect(resolved[key as keyof CorePalette], `${mode}.${key}`).toBe(value);
        expect(material.theme.cssVars[mode][key], `theme.json ${mode}.${key}`).toBe(value);
      }
    }
  });

  test("a blue primary re-tints every neutral by its fixed hue offset", () => {
    for (const [index, mode] of (["light", "dark"] as const).entries()) {
      const resolved = withPrimary("oklch(0.55 0.2 255)")[index]!;
      const primaryHue = hueOf(PREVIOUS[mode].primary!);
      for (const key of NEUTRALS) {
        const offset = hueOf(PREVIOUS[mode][key]!) - primaryHue;
        const hue = hueOf(resolved[key]);
        expect(hueDistance(hue, 255 + offset), `${mode}.${key} hue=${hue}`).toBeLessThan(0.01);
      }
    }
  });

  test("a blue primary preserves representative neutrals' fixed hue offsets", () => {
    const [light, dark] = withPrimary("oklch(0.55 0.2 255)");
    for (const [mode, palette] of [
      ["light", light],
      ["dark", dark],
    ] as const) {
      const primaryHue = hueOf(PREVIOUS[mode].primary!);
      for (const key of ["background", "foreground"] as const) {
        const offset = hueOf(PREVIOUS[mode][key]!) - primaryHue;
        expect(hueDistance(hueOf(palette[key]), 255 + offset), `${mode}.${key}`).toBeLessThan(0.02);
      }
    }
  });

  test("a grey primary makes every neutral a pure grey", () => {
    for (const palette of withPrimary("oklch(0.5 0 0)")) {
      for (const key of NEUTRALS) {
        expect(chromaOf(palette[key]), key).toBeLessThan(0.002);
      }
    }
  });

  test("withSystemAccent re-tints Material's neutrals in the compiled theme.json", () => {
    const system = "#1d4ed8";
    const effective = withSystemAccent(material, system);
    const systemHue = hueOf(system);
    for (const mode of ["light", "dark"] as const) {
      const cssVars = effective.theme.cssVars[mode];
      const primaryHue = hueOf(PREVIOUS[mode].primary!);
      for (const key of NEUTRALS) {
        const value = cssVars[key]!;
        expect(value, `${mode}.${key}`).not.toContain("{primary}");
        if (key === "ring") {
          // accent.ts re-derives `ring` from the selected accent on the same hue.
          expect(hueDistance(hueOf(value), systemHue)).toBeLessThan(5);
          continue;
        }
        const offset = hueOf(PREVIOUS[mode][key]!) - primaryHue;
        expect(hueDistance(hueOf(value), systemHue + offset), `${mode}.${key}`).toBeLessThan(0.02);
      }
      expect(cssVars.background).not.toBe(PREVIOUS[mode].background);
      expect(cssVars.foreground).not.toBe(PREVIOUS[mode].foreground);
    }
    expect(effective.theme.cssVars.light.primary).toBe(system);
  });

  test("every non-status colour follows the primary instead of a fixed literal", () => {
    const resolveSpec = (primary: string): Map<string, string> => {
      const spec = {
        ...material.spec,
        tokens: {
          ...material.spec.tokens,
          light: { ...material.spec.tokens.light, primary },
          dark: { ...material.spec.tokens.dark, primary },
        },
      };
      const compiled = compileNshTheme(spec);
      const shared = compiled.cssVars.theme as unknown as Record<string, string>;
      const vars = {
        light: { ...shared, ...(compiled.cssVars.light as Record<string, string>) },
        dark: { ...shared, ...(compiled.cssVars.dark as Record<string, string>) },
      };
      const out = new Map<string, string>();
      const resolveValue = (value: string, mode: Mode): string => {
        const side = vars[mode];
        const replaced = replaceRelativeColors(value, (name) => side[name]);
        if (replaced !== value) return replaced;
        const token = side[value.trim()];
        return typeof token === "string" ? token : value;
      };
      const record = (path: string, value: string, mode: Mode) => {
        out.set(`${path} [${mode}]`, resolveValue(value, mode));
      };
      const walk = (node: unknown, path: string, mode?: Mode) => {
        if (typeof node === "string") {
          if (mode) record(path, node, mode);
          else {
            record(path, node, "light");
            record(path, node, "dark");
          }
          return;
        }
        if (Array.isArray(node)) {
          node.forEach((child, index) => walk(child, `${path}[${index}]`, mode));
          return;
        }
        if (!node || typeof node !== "object") return;
        for (const [key, child] of Object.entries(node as Record<string, unknown>)) {
          if (STATUS_ROLES.has(key) || key === "scrim") continue;
          const nextMode = key === "light" || key === "dark" ? key : mode;
          walk(child, `${path}.${key}`, nextMode);
        }
      };
      walk(
        {
          palette: { light: spec.tokens.light, dark: spec.tokens.dark },
          tints: spec.tokens.tints,
          fixed: spec.tokens.fixed,
          surfaces: spec.surfaces,
          feedback: spec.feedback,
          controls: spec.controls,
        },
        "theme",
      );
      return out;
    };
    const hasHighChroma = (value: string): boolean => {
      const single = parseOklchValue(value.trim());
      if (single) return single.c > 0.005;
      return [...value.matchAll(/oklch\([^)]*\)/g)].some((match) => {
        const oklch = parseOklchValue(match[0]);
        return oklch !== undefined && oklch.c > 0.005;
      });
    };
    const blue = resolveSpec("oklch(0.55 0.2 255)");
    const green = resolveSpec("oklch(0.6 0.17 145)");
    expect(blue.size).toBeGreaterThan(0);
    expect([...blue.keys()]).toEqual([...green.keys()]);
    const fixed: string[] = [];
    for (const [key, value] of blue) {
      const other = green.get(key)!;
      if ((hasHighChroma(value) || hasHighChroma(other)) && value === other) {
        fixed.push(`${key}: ${value}`);
      }
    }
    expect(fixed).toEqual([]);
  });

  test("a palette entry may only reference {primary} and primary stays plain", () => {
    expect(() =>
      defineTheme({
        id: "bad-token",
        label: "Bad Token",
        extends: material.spec,
        tokens: {
          light: {
            ...material.spec.tokens.light,
            ring: "oklch(from {background} l c h)",
          },
        },
      }),
    ).toThrow(/\{primary\}/);

    expect(() =>
      defineTheme({
        id: "bad-primary",
        label: "Bad Primary",
        extends: material.spec,
        tokens: {
          light: {
            ...material.spec.tokens.light,
            primary: "oklch(from {info} l c h)",
          },
        },
      }),
    ).toThrow(/plain colour/);

    expect(() =>
      resolvePalette({
        ...material.spec.tokens.light,
        background: "oklch(from {primary} calc(l + 0.1) c)",
      }),
    ).toThrow(/valid relative colour/);
  });
});
