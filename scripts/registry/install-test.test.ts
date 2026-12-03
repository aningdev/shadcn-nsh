import { describe, expect, test } from "bun:test";

import { parseSync } from "oxc-parser";

import { allPage, parseArgs, type Item } from "./install-test";

const item = (name: string): Item => ({
  name,
  target: `components/ui/${name}.tsx`,
});

/** Parse generated TSX the way the checks do: a page that does not parse would fail `nsh check`. */
const parses = (source: string): boolean => {
  const result = parseSync("All.tsx", source);
  return result.errors.length === 0;
};

describe("parseArgs", () => {
  test("keeps the defaults", () => {
    const opts = parseArgs([]);
    expect(opts.filter).toBeUndefined();
    expect(opts.keep).toBe(false);
    expect(opts.jobs).toBeGreaterThanOrEqual(1);
  });

  test("takes --filter, --keep and --jobs", () => {
    const opts = parseArgs(["--filter", "all", "--keep", "--jobs", "2"]);
    expect(opts.filter).toBe("all");
    expect(opts.keep).toBe(true);
    expect(opts.jobs).toBe(2);
  });

  test("rejects unknown or incomplete flags", () => {
    expect(() => parseArgs(["--skip-native"])).toThrow("unknown argument");
    expect(() => parseArgs(["--shard", "1/4"])).toThrow("unknown argument");
    expect(() => parseArgs(["--filter"])).toThrow("--filter needs a value");
    expect(() => parseArgs(["--jobs", "0"])).toThrow("positive whole number");
  });
});

describe("allPage", () => {
  test("imports and renders the samples the shard holds", () => {
    const page = allPage([item("button"), item("toggle")]);

    expect(parses(page)).toBe(true);
    expect(page).toContain('import { Button } from "@/components/ui/button";');
    expect(page).toContain('<Button variant="default">Primary</Button>');
    expect(page).toContain("<Toggle>Toggle</Toggle>");
    // Not sampled in this shard, and not sampled at all: imported, never rendered.
    expect(page).toContain('import { Toggle } from "@/components/ui/toggle";');
    expect(page).toContain("all items mounted");
  });

  test("imports an item with no sample without naming its module", () => {
    const page = allPage([item("accordion")]);

    expect(parses(page)).toBe(true);
    expect(page).toContain('import "@/components/ui/accordion";');
  });

  test("a shard with no sample still mounts the page", () => {
    const page = allPage([item("accordion"), item("dialog")]);

    expect(parses(page)).toBe(true);
    expect(page).toContain("all items mounted");
    expect(page).toContain("mount(All);");
  });
});
