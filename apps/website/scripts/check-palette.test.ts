import { describe, expect, test } from "bun:test";

import {
  DEFAULT_DEMOS,
  demoIds,
  expectedColors,
  ownOnly,
  rgb,
  strings,
  themeColors,
} from "./check-palette";

describe("rgb", () => {
  test("hex: #rgb expands each digit, #rrggbb reads pairs", () => {
    expect(rgb("#fff")).toBe("255,255,255");
    expect(rgb("#000")).toBe("0,0,0");
    expect(rgb("#0f0")).toBe("0,255,0");
    expect(rgb("#1a2b3c")).toBe("26,43,60");
  });

  test("hex: #rgba and #rrggbbaa drop the alpha channel", () => {
    expect(rgb("#1234")).toBe("17,34,51");
    expect(rgb("#11223380")).toBe("17,34,51");
    expect(rgb("#11223300")).toBeNull(); // fully transparent: nothing to compare
  });

  test("rgb() and rgba(), comma or space separated", () => {
    expect(rgb("rgb(12, 34, 56)")).toBe("12,34,56");
    expect(rgb("rgb(12 34 56)")).toBe("12,34,56");
    expect(rgb("rgba(12, 34, 56, 0.5)")).toBe("12,34,56");
    expect(rgb("rgba(12 34 56 / 0.5)")).toBe("12,34,56");
    expect(rgb("rgba(12, 34, 56, 0)")).toBeNull();
  });

  test("rgb() percentages are 0–255", () => {
    expect(rgb("rgb(100%, 0%, 50%)")).toBe("255,0,128");
  });

  test("oklch() converts the way the theme build does", () => {
    expect(rgb("oklch(1 0 0)")).toBe("255,255,255");
    expect(rgb("oklch(0 0 0)")).toBe("0,0,0");
    // The same color as `rgb()` writes it: one conversion, not two.
    expect(rgb("oklch(0.62796 0.25768 29.234)")).toBe("255,0,0");
    expect(rgb("oklch(50% 0 0)")).toBe(rgb("oklch(0.5 0 0)"));
  });

  test("values that are not one color are null, never a guess", () => {
    expect(rgb("color-mix(in srgb, #fff, #000)")).toBeNull();
    expect(rgb("var(--primary)")).toBeNull();
    expect(rgb("linear-gradient(#fff, #000)")).toBeNull();
    expect(rgb("")).toBeNull();
    expect(rgb("not a color")).toBeNull();
    expect(rgb("oklch(0.7 0.1)")).toBeNull(); // no hue
  });
});

describe("ownOnly", () => {
  test("keeps the colors only the first set has", () => {
    const a = new Set(["1,2,3", "4,5,6"]);
    const b = new Set(["4,5,6", "7,8,9"]);
    expect(ownOnly(a, b)).toEqual(new Set(["1,2,3"]));
  });

  test("a set against itself owns nothing", () => {
    const a = new Set(["1,2,3"]);
    expect(ownOnly(a, a).size).toBe(0);
  });
});

describe("expectedColors", () => {
  const control = { id: "nsh-gallery" as const, colors: new Set(["1,2,3", "0,0,0"]) };
  const plain = { id: "system-css" as const, colors: new Set(["0,0,0"]) };

  test("the build-time theme must show a color no other theme has", () => {
    expect(expectedColors(control, [control, plain])).toEqual(new Set(["1,2,3"]));
  });

  test("another theme only has to show its own colors, shared ones included", () => {
    expect(expectedColors(plain, [control, plain])).toEqual(new Set(["0,0,0"]));
  });
});

describe("strings", () => {
  test("every string a nested value holds, in order", () => {
    expect(strings({ a: "x", b: ["y", { c: "z" }], d: 1, e: null })).toEqual(["x", "y", "z"]);
  });
});

describe("themeColors", () => {
  test("shadcn's light background is white, its near-black primary is kept", () => {
    const { colors } = themeColors("shadcn");
    expect(colors.has("255,255,255")).toBe(true);
    // oklch(0.205 0 0) → 8-bit grey; the theme's own value, not a rounded guess.
    expect(colors.has(rgb("oklch(0.205 0 0)") ?? "")).toBe(true);
  });

  test("an alias is reported, not silently dropped", () => {
    const { skipped } = themeColors("shadcn");
    expect(skipped.has("var(--primary)")).toBe(true);
  });

  test("an unknown palette throws rather than comparing against nothing", () => {
    expect(() => themeColors("no-such-theme" as never)).toThrow();
  });
});

describe("demoIds", () => {
  test("no --only is the default set", () => {
    expect(demoIds(undefined)).toEqual([...DEFAULT_DEMOS]);
    expect(DEFAULT_DEMOS).toEqual(["button", "card", "dialog", "input", "select", "tabs"]);
  });

  test("one id or a comma-separated list", () => {
    expect(demoIds("button")).toEqual(["button"]);
    expect(demoIds("button, card")).toEqual(["button", "card"]);
    expect(demoIds("")).toEqual([...DEFAULT_DEMOS]);
  });
});
