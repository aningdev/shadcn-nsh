import { describe, expect, test } from "bun:test";

import { parseSync } from "oxc-parser";

import {
  allPage,
  isNativeItem,
  parseArgs,
  partitionNativeItems,
  resolveItemNshDependencies,
  type Item,
} from "./install-test";

const item = (name: string, nshDependencies?: string[]): Item => ({
  name,
  target: `components/ui/${name}.tsx`,
  ...(nshDependencies ? { nshDependencies } : {}),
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
    expect(opts.skipNative).toBe(false);
    expect(opts.keep).toBe(false);
    expect(opts.jobs).toBeGreaterThanOrEqual(1);
  });

  test("takes --skip-native, --filter and other options", () => {
    const opts = parseArgs(["--filter", "all", "--skip-native", "--keep", "--jobs", "2"]);
    expect(opts.filter).toBe("all");
    expect(opts.skipNative).toBe(true);
    expect(opts.keep).toBe(true);
    expect(opts.jobs).toBe(2);
  });

  test("accepts --filter native", () => {
    const opts = parseArgs(["--filter", "native"]);
    expect(opts.filter).toBe("native");
    expect(opts.skipNative).toBe(false);
  });

  test("rejects --filter native combined with --skip-native", () => {
    expect(() => parseArgs(["--filter", "native", "--skip-native"])).toThrow(
      "contradict each other",
    );
    expect(() => parseArgs(["--skip-native", "--filter", "native"])).toThrow(
      "contradict each other",
    );
  });

  test("rejects unknown or incomplete flags", () => {
    expect(() => parseArgs(["--shard", "1/4"])).toThrow("unknown argument");
    expect(() => parseArgs(["--filter"])).toThrow("--filter needs a value");
    expect(() => parseArgs(["--jobs", "0"])).toThrow("positive whole number");
  });
});

describe("isNativeItem & partitionNativeItems", () => {
  test("treats only items with non-empty nshDependencies as native", () => {
    expect(isNativeItem(item("button"))).toBe(false);
    expect(isNativeItem(item("button", []))).toBe(false);
    expect(isNativeItem(item("system-switch", ["nsh-system-controls@^0.2"]))).toBe(true);
  });

  test("splits items into pure TSX and native groups while preserving order", () => {
    const items = [
      item("avatar"),
      item("system-date-time-picker", ["nsh-system-controls@^0.2"]),
      item("button"),
      item("system-switch", ["nsh-system-controls@^0.2"]),
    ];
    const { pure, native } = partitionNativeItems(items);
    expect(pure.map((entry) => entry.name)).toEqual(["avatar", "button"]);
    expect(native.map((entry) => entry.name)).toEqual(["system-date-time-picker", "system-switch"]);
  });

  test("resolves transitive nshDependencies across registryDependencies", () => {
    const entries = new Map([
      [
        "wrapper",
        {
          name: "wrapper",
          type: "registry:ui" as const,
          registryDependencies: ["system-switch"],
          files: [],
        },
      ],
      [
        "system-switch",
        {
          name: "system-switch",
          type: "registry:ui" as const,
          registryDependencies: ["switch"],
          nshDependencies: ["nsh-system-controls@^0.2"],
          files: [],
        },
      ],
      ["switch", { name: "switch", type: "registry:ui" as const, files: [] }],
    ]);
    expect(resolveItemNshDependencies("wrapper", entries)).toEqual(["nsh-system-controls@^0.2"]);
    expect(resolveItemNshDependencies("switch", entries)).toEqual([]);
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
