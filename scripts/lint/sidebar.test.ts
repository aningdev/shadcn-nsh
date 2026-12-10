import { describe, expect, test } from "bun:test";
import path from "node:path";

import { check, files, sidebarViolations } from "./sidebar";

const repo = path.join(import.meta.dir, "../..");

describe("check:sidebar", () => {
  test("sees a `sidebar-*` class, variable or key on its line", () => {
    const source = [
      'const frame = "bg-sidebar text-sidebar-foreground";',
      'const vars = { "--sidebar-ring": colors.ring };',
      "const clean = 'bg-card text-card-foreground';",
    ].join("\n");
    expect(sidebarViolations(source, "demo.tsx")).toEqual([
      { file: "demo.tsx", line: 1, text: 'const frame = "bg-sidebar text-sidebar-foreground";' },
      { file: "demo.tsx", line: 2, text: 'const vars = { "--sidebar-ring": colors.ring };' },
    ]);
  });

  test("the product and both apps carry none", () => {
    const scanned = files(repo);
    expect(scanned.length).toBeGreaterThan(100);
    expect(check(repo)).toEqual([]);
  });
});
