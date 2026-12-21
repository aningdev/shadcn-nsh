import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { mergeReleaseConfig, versionFromTag } from "./release-config";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../apps/showcase");
const readJson = (name: string) =>
  JSON.parse(fs.readFileSync(path.join(appRoot, name), "utf8")) as Record<string, unknown>;

describe("showcase release config", () => {
  test("strips the tag's v and stamps the build", () => {
    expect(versionFromTag("v0.25.0")).toBe("0.25.0");
    expect(versionFromTag("v0.25.0-beta.1")).toBe("0.25.0-beta.1");
    expect(() => versionFromTag("0.25")).toThrow();
  });

  test("merges the release overlay over the development nsh.json", () => {
    const merged = mergeReleaseConfig(
      readJson("nsh.json"),
      readJson("release.json"),
      "v0.25.0",
      42,
    );
    expect(merged.name).toBe("shadcn-nsh Showcase");
    expect(merged.id).toBe("dev.shadcn-nsh.showcase");
    expect(merged.version).toBe("0.25.0");
    expect(merged.build).toBe(42);
    expect(merged.theme).toBe("../../packages/theme/theme.json");

    const capabilities = merged.capabilities as Record<string, unknown>;
    expect(capabilities.network).toEqual({ hosts: ["*"] });
    expect(capabilities.process).toEqual({ exit: false, execute: ["echo", "cat"] });
    expect(JSON.stringify(capabilities)).not.toContain("9876");
    expect(JSON.stringify(capabilities)).not.toContain("claude");
    expect(JSON.stringify(capabilities)).not.toContain("NSH_GALLERY");
  });

  test("rejects a non-positive build", () => {
    expect(() => mergeReleaseConfig({}, {}, "v1.0.0", 0)).toThrow();
  });
});
