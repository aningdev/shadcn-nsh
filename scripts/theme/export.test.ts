/**
 * Tests for the DESIGN.md exporter: its frontmatter and sections, on a real theme and on a fixture
 * whose label needs quoting. `build.test.ts` checks the compiled artifacts.
 */
import { describe, expect, test } from "bun:test";

import { defineTheme } from "../../packages/theme/schema";
import { apple, shadcn } from "../../packages/theme/themes";
import { exportDesignMd } from "./export";

type Node = Record<string, unknown>;

const frontmatterOf = (markdown: string): string => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(markdown);
  if (!match) throw new Error("no frontmatter");
  return match[1]!;
};

const bodyOf = (markdown: string): string => markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");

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
