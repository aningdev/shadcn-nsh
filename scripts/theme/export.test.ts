/**
 * Tests for the one-way exporters: the DTCG tree's shape (W3C 2025.10) and DESIGN.md's
 * frontmatter and sections. `build.test.ts` checks the compiled artifacts; this file pins the
 * contract of `exportDtcgTokens` / `exportDesignMd` on a real theme and on a fixture whose label
 * needs quoting.
 */
import { describe, expect, test } from "bun:test";

import { defineTheme } from "../../packages/theme/schema";
import { apple, shadcn } from "../../packages/theme/themes";
import { exportDesignMd, exportDtcgTokens } from "./export";

type Node = Record<string, unknown>;

const frontmatterOf = (markdown: string): string => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(markdown);
  if (!match) throw new Error("no frontmatter");
  return match[1]!;
};

const bodyOf = (markdown: string): string => markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");

/** Every leaf under `group`, as `path → node`. */
const leaves = (node: Node, prefix = ""): Map<string, Node> => {
  const out = new Map<string, Node>();
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    const path = prefix ? `${prefix}.${key}` : key;
    const record = value as Node;
    if (record && typeof record === "object" && "$value" in record) out.set(path, record);
    else if (record && typeof record === "object") {
      for (const [child, leaf] of leaves(record, path)) out.set(child, leaf);
    }
  }
  return out;
};

describe("exportDtcgTokens", () => {
  for (const entry of [shadcn, apple]) {
    test(`${entry.id}: writes a DTCG 2025.10 document with its schema and description`, () => {
      for (const mode of ["light", "dark"] as const) {
        const tokens = exportDtcgTokens(entry, mode);
        expect(tokens.$schema).toBe("https://www.designtokens.org/schemas/2025.10/format.json");
        expect(String(tokens.$description)).toContain(entry.label);
        expect(String(tokens.$description)).toContain(mode);
      }
    });

    test(`${entry.id}: every colour is an oklch $value with a hex fallback`, () => {
      const light = exportDtcgTokens(entry, "light") as Node;
      const color = light.color as Node;
      expect(color.$type).toBe("color");
      const palette = leaves(color);
      expect(palette.size).toBeGreaterThanOrEqual(21);
      for (const [name, token] of palette) {
        const value = token.$value as Node;
        expect({ name, colorSpace: value.colorSpace }).toEqual({ name, colorSpace: "oklch" });
        expect({ name, components: (value.components as number[]).length }).toEqual({
          name,
          components: 3,
        });
        expect({ name, hex: /^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(String(value.hex)) }).toEqual({
          name,
          hex: true,
        });
        if ("alpha" in value) expect(Number(value.alpha)).toBeGreaterThanOrEqual(0);
      }
      expect(palette.has("primary")).toBe(true);
      expect(palette.has("scrim")).toBe(true);
      expect(palette.has("media")).toBe(false);
      expect(palette.has("on-media")).toBe(false);
    });

    test(`${entry.id}: light and dark differ in the palette but not the geometry`, () => {
      const light = exportDtcgTokens(entry, "light") as Node;
      const dark = exportDtcgTokens(entry, "dark") as Node;
      const hexOf = (tokens: Node, key: string) =>
        ((tokens.color as Node)[key] as Node).$value as Node;
      expect(hexOf(light, "background").hex).not.toBe(hexOf(dark, "background").hex);
      expect(light.dimension).toEqual(dark.dimension);
      expect(light.motion).toEqual(dark.motion);
      expect(light.typography).toEqual(dark.typography);
    });

    test(`${entry.id}: typography roles carry family, size, weight, line height and tracking`, () => {
      const typography = (exportDtcgTokens(entry, "light") as Node).typography as Node;
      expect(typography.$type).toBe("typography");
      const roles = leaves(typography);
      expect([...roles.keys()]).toEqual([
        "caption",
        "detail",
        "body",
        "label",
        "title",
        "headline",
        "display",
      ]);
      for (const [role, token] of roles) {
        const value = token.$value as Node;
        expect({ role, family: typeof value.fontFamily }).toEqual({ role, family: "string" });
        expect({ role, size: value.fontSize }).toEqual({
          role,
          size: { value: expect.any(Number), unit: "px" },
        });
        expect(typeof value.fontWeight).toBe("number");
        expect(typeof value.lineHeight).toBe("number");
        expect(value.letterSpacing).toEqual({ value: expect.any(Number), unit: "px" });
      }
    });

    test(`${entry.id}: dimensions are px and motion is a cubic bezier`, () => {
      const tokens = exportDtcgTokens(entry, "light") as Node;
      const dimension = tokens.dimension as Node;
      expect(dimension.$type).toBe("dimension");
      const sizes = leaves(dimension);
      expect(sizes.has("radius.control")).toBe(true);
      expect(sizes.has("radius.container")).toBe(true);
      expect(sizes.has("radius.modal")).toBe(true);
      expect(sizes.has("size.height.md")).toBe(true);
      expect(sizes.has("focus.width")).toBe(true);
      for (const [name, token] of sizes) {
        expect({ name, value: token.$value }).toEqual({
          name,
          value: { value: expect.any(Number), unit: "px" },
        });
      }

      const motion = tokens.motion as Node;
      expect(motion.$type).toBe("transition");
      const transitions = leaves(motion);
      expect([...transitions.keys()]).toEqual(["instant", "fast", "base", "slow", "slower"]);
      for (const [role, token] of transitions) {
        const value = token.$value as Node;
        expect({ role, duration: value.duration }).toEqual({
          role,
          duration: { value: expect.any(Number), unit: "ms" },
        });
        expect((value.timingFunction as number[]).length).toBe(4);
      }
    });

    test(`${entry.id}: the exported tree is plain JSON (no undefined, no functions)`, () => {
      for (const mode of ["light", "dark"] as const) {
        expect(JSON.parse(JSON.stringify(exportDtcgTokens(entry, mode)))).toEqual(
          exportDtcgTokens(entry, mode),
        );
      }
    });
  }
});

describe("exportDesignMd", () => {
  for (const entry of [shadcn, apple]) {
    test(`${entry.id}: the frontmatter is YAML that parses`, () => {
      const frontmatter = Bun.YAML.parse(frontmatterOf(exportDesignMd(entry))) as Node;
      expect(frontmatter.version).toBe("alpha");
      expect(frontmatter.name).toBe(entry.label);
      expect(typeof frontmatter.description).toBe("string");

      const colors = frontmatter.colors as Node;
      const light = colors.light as Record<string, string>;
      const dark = colors.dark as Record<string, string>;
      expect(Object.keys(light)).toHaveLength(28);
      expect(Object.keys(dark)).toHaveLength(28);
      for (const hex of [...Object.values(light), ...Object.values(dark)]) {
        expect(hex).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/);
      }
      expect(colors.scrim).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/);

      const rounded = frontmatter.rounded as Record<string, string>;
      expect(rounded.control).toBe(`${entry.spec.tokens.radius.control}px`);
      const spacing = frontmatter.spacing as Node;
      expect((spacing.height as Record<string, string>).md).toBe(
        `${entry.spec.metrics.height.pointer.md}px`,
      );
      const motion = frontmatter.motion as Node;
      expect((motion.base as Record<string, string>).timingFunction).toMatch(
        /^cubic-bezier\([-\d.]+, [-\d.]+, [-\d.]+, [-\d.]+\)$/,
      );
      const typography = frontmatter.typography as Node;
      expect((typography.body as Record<string, unknown>).fontSize).toBe("13px");
    });

    test(`${entry.id}: names every surface component and its theme references`, () => {
      const md = exportDesignMd(entry);
      const frontmatter = Bun.YAML.parse(frontmatterOf(md)) as Node;
      const components = frontmatter.components as Node;
      expect(Object.keys(components)).toEqual([
        "button-primary",
        "button-secondary",
        "card",
        "input-field",
        "menu-popover",
        "dialog",
        "tooltip",
      ]);
      for (const [name, spec] of Object.entries(components as Record<string, Node>)) {
        expect({ name, rounded: typeof spec.rounded }).toEqual({ name, rounded: "string" });
        expect({ name, textColor: typeof spec.textColor }).toEqual({ name, textColor: "string" });
        expect(String(spec.backgroundColor)).toMatch(/^(\{|#)/);
      }
    });

    test(`${entry.id}: carries the sections the DESIGN.md contract wants`, () => {
      for (const section of [
        "## Overview",
        "## Colors",
        "## Typography",
        "## Layout",
        "## Elevation & Depth",
        "## Shapes",
        "## Motion & Micro-interaction",
        "## Voice & Content Strategy",
        "## Components",
        "## Do's and Don'ts",
      ]) {
        expect(exportDesignMd(entry)).toContain(`\n${section}\n`);
      }
      expect(bodyOf(exportDesignMd(entry))).toContain(`# ${entry.label}`);
    });
  }

  test("quotes a label that YAML would otherwise read as a mapping or a reserved word", () => {
    const awkward = defineTheme({
      extends: shadcn.spec,
      id: "yaml-fixture",
      label: 'Odd: "quoted" # label',
      meta: { overview: "A theme named: oddly." },
    });
    const md = exportDesignMd(awkward);
    const frontmatter = Bun.YAML.parse(frontmatterOf(md)) as Node;
    expect(frontmatter.name).toBe('Odd: "quoted" # label');
    expect(frontmatter.description).toBe("A theme named: oddly.");
  });

  test("writes a bullet per colour, per type role and per do / don't", () => {
    const md = exportDesignMd(shadcn);
    const body = bodyOf(md);
    for (const key of Object.keys(shadcn.theme.cssVars.light)) {
      expect(body).toContain(`**\`${key}\`**: light`);
    }
    for (const role of ["caption", "detail", "body", "label", "title", "headline", "display"]) {
      expect(body).toContain(`**\`${role}\`**:`);
    }
    expect(body).toContain("- **Do:**");
    expect(body).toContain("- **Don't:**");
  });

  test("never writes `undefined` or a `[object Object]` into the document", () => {
    for (const entry of [shadcn, apple]) {
      const md = exportDesignMd(entry);
      expect(md).not.toContain("undefined");
      expect(md).not.toContain("[object Object]");
      expect(md).not.toContain(": null");
    }
  });
});
