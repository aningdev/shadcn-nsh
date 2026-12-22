import { describe, expect, test } from "bun:test";
import path from "node:path";

describe("help", () => {
  test("groups build and serve under Hosting a registry", () => {
    const cli = path.resolve(import.meta.dir, "index.ts");
    const result = Bun.spawnSync(["bun", cli, "--help"]);
    const text = result.stdout.toString();
    const hosting = text.indexOf("Hosting a registry:");
    expect(hosting).toBeGreaterThan(0);
    expect(text.slice(hosting)).toContain("build");
    expect(text.slice(hosting)).toContain("serve");
    expect(text.slice(0, hosting)).not.toContain("\n  build");
    expect(text.slice(0, hosting)).not.toContain("\n  serve");
  });
});
