import { describe, expect, test } from "bun:test";

import { parseSync } from "oxc-parser";

import { allPage, parseArgs, parseShard, sliceShard, type Item } from "./install-test";

const item = (name: string): Item => ({ name, target: `components/ui/${name}.tsx` });

/** Parse generated TSX the way the checks do: a page that does not parse would fail `nsh check`. */
const parses = (source: string): boolean => {
  const result = parseSync("All.tsx", source);
  return result.errors.length === 0;
};

describe("parseShard", () => {
  test("reads <i/n>", () => {
    expect(parseShard("1/4")).toEqual({ index: 1, count: 4 });
    expect(parseShard("4/4")).toEqual({ index: 4, count: 4 });
    expect(parseShard(" 2/7 ")).toEqual({ index: 2, count: 7 });
  });

  test("refuses anything that is not <i/n>", () => {
    for (const raw of ["", "1", "1/", "/4", "0/4", "5/4", "1/0", "-1/4", "1.5/4", "a/b", "1/4/2"]) {
      expect(() => parseShard(raw)).toThrow();
    }
  });

  test("names the count when the slice is past it", () => {
    expect(() => parseShard("5/4")).toThrow("i must be 1..n");
  });
});

describe("parseArgs", () => {
  test("keeps the defaults without a shard", () => {
    const opts = parseArgs([]);
    expect(opts.shard).toBeUndefined();
    expect(opts.filter).toBeUndefined();
    expect(opts.keep).toBe(false);
    expect(opts.jobs).toBeGreaterThanOrEqual(1);
  });

  test("takes a shard, and the other options beside it", () => {
    const opts = parseArgs(["--shard", "3/4", "--keep", "--jobs", "2"]);
    expect(opts.shard).toEqual({ index: 3, count: 4 });
    expect(opts.keep).toBe(true);
    expect(opts.jobs).toBe(2);
  });

  test("takes --shard=<i/n> as one argument", () => {
    // The brief's shape: `--shard ${{ matrix.shard }}` passes two arguments, the equals form one.
    expect(parseArgs(["--shard", "2/4"]).shard).toEqual({ index: 2, count: 4 });
    expect(() => parseArgs(["--shard=2/4"])).toThrow("unknown argument");
  });

  test("a bad shard is an error, not a default", () => {
    expect(() => parseArgs(["--shard", "0/4"])).toThrow("--shard");
    expect(() => parseArgs(["--shard"])).toThrow("--shard needs a value");
  });

  test("--shard and --filter take turns", () => {
    expect(() => parseArgs(["--shard", "1/4", "--filter", "button"])).toThrow(
      "--shard and --filter take turns",
    );
    expect(() => parseArgs(["--filter", "button", "--shard", "1/4"])).toThrow(
      "--shard and --filter take turns",
    );
  });
});

describe("sliceShard", () => {
  const all = Array.from({ length: 79 }, (_, at) => item(`item-${String(at).padStart(2, "0")}`));

  test("together the slices are the whole set, once each", () => {
    for (const count of [1, 2, 3, 4, 7, 79, 80]) {
      const seen = Array.from({ length: count }, (_, at) =>
        sliceShard(all, { index: at + 1, count }),
      ).flat();
      expect(seen.map((entry) => entry.name).sort()).toEqual(all.map((entry) => entry.name));
      expect(new Set(seen.map((entry) => entry.name)).size).toBe(all.length);
    }
  });

  test("a slice starts at its own position and keeps every count-th item", () => {
    expect(sliceShard(all.slice(0, 8), { index: 2, count: 4 }).map((entry) => entry.name)).toEqual([
      "item-01",
      "item-05",
    ]);
  });

  test("a slice larger than the set is empty, not a different slice", () => {
    expect(sliceShard([item("only")], { index: 2, count: 4 })).toEqual([]);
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
