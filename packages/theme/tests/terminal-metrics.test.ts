import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

import { controlHeights, controlSpacing } from "../terminal-metrics";

const repo = path.join(import.meta.dir, "../../..");

describe("terminal control metrics", () => {
  const heights = { sm: 24, md: 32, lg: 40 };
  const spacing = { padding: 10, gap: 6 };

  test("a non-terminal idiom keeps the tier object", () => {
    expect(controlHeights(false, heights, 16)).toBe(heights);
    expect(controlSpacing(false, spacing, 8)).toBe(spacing);
  });

  test("the terminal uses one row for every height and one column for padding and gap, cached and frozen", () => {
    const h1 = controlHeights(true, heights, 16);
    const h2 = controlHeights(true, { sm: 28, md: 36, lg: 44 }, 16);
    expect(h1).toEqual({ sm: 16, md: 16, lg: 16 });
    expect(h1).toBe(h2);
    expect(Object.isFrozen(h1)).toBe(true);

    const s1 = controlSpacing(true, spacing, 8);
    const s2 = controlSpacing(true, { padding: 14, gap: 10 }, 8);
    expect(s1).toEqual({ padding: 8, gap: 8 });
    expect(s1).toBe(s2);
    expect(Object.isFrozen(s1)).toBe(true);
  });

  test("controlHeight and metrics read those helpers", () => {
    const source = fs.readFileSync(path.join(repo, "packages/theme/runtime/metrics.ts"), "utf8");
    expect(source).toContain(
      "controlHeights(terminal, activeSpec().metrics.height[tier], TERMINAL_ROW)",
    );
    expect(source).toContain(
      "controlSpacing(terminal, activeSpec().metrics.control[tier], TERMINAL_COLUMN)",
    );
  });
});
