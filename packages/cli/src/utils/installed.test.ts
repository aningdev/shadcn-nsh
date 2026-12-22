import { afterEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { DEFAULT_CONFIG, DEFAULT_REGISTRY, type RegistryIndex } from "../types";
import { contentHash, isPublicRegistry, registryForUpdate, relocationReport } from "./installed";

describe("the install record", () => {
  test("hashes the written bytes", () => {
    expect(contentHash("abc")).toMatch(/^[0-9a-f]{16}$/);
    expect(contentHash("abc")).toBe(contentHash("abc"));
    expect(contentHash("abc")).not.toBe(contentHash("abcd"));
  });

  test("a public registry is main or a release tag on this repository", () => {
    const main = "https://raw.githubusercontent.com/aningdev/shadcn-nsh/main/public/r/{name}.json";
    const old =
      "https://raw.githubusercontent.com/aningdev/shadcn-nsh/v0.26.0/public/r/{name}.json";
    const pre =
      "https://raw.githubusercontent.com/aningdev/shadcn-nsh/v0.26.0-beta.1/public/r/{name}.json";
    const branch =
      "https://raw.githubusercontent.com/aningdev/shadcn-nsh/feature/public/r/{name}.json";
    const fork = "https://raw.githubusercontent.com/other/shadcn-nsh/main/public/r/{name}.json";

    expect(isPublicRegistry(main)).toBe(true);
    expect(isPublicRegistry(old)).toBe(true);
    expect(isPublicRegistry(pre)).toBe(true);
    expect(isPublicRegistry(DEFAULT_REGISTRY)).toBe(true);
    expect(isPublicRegistry(branch)).toBe(false);
    expect(isPublicRegistry(fork)).toBe(false);
    expect(isPublicRegistry("file:///tmp/r/{name}.json")).toBe(false);

    expect(registryForUpdate(main)).toEqual({ registry: DEFAULT_REGISTRY, replaceStored: true });
    expect(registryForUpdate(old)).toEqual({ registry: DEFAULT_REGISTRY, replaceStored: true });
    expect(registryForUpdate(pre)).toEqual({ registry: DEFAULT_REGISTRY, replaceStored: true });
    expect(registryForUpdate(DEFAULT_REGISTRY)).toEqual({
      registry: DEFAULT_REGISTRY,
      replaceStored: false,
    });
    expect(registryForUpdate(branch)).toEqual({ registry: branch, replaceStored: false });
    expect(registryForUpdate(fork)).toEqual({ registry: fork, replaceStored: false });
    expect(registryForUpdate("file:///tmp/r/{name}.json")).toEqual({
      registry: "file:///tmp/r/{name}.json",
      replaceStored: false,
    });
    expect(registryForUpdate(main, "file:///tmp/r/{name}.json")).toEqual({
      registry: "file:///tmp/r/{name}.json",
      replaceStored: false,
    });
  });
});

describe("relocationReport", () => {
  let root = "";

  afterEach(() => {
    if (root !== "") fs.rmSync(root, { recursive: true, force: true });
    root = "";
  });

  const index = (): RegistryIndex => ({
    name: "t",
    homepage: "",
    items: [
      {
        name: "button",
        type: "registry:ui",
        files: [{ path: "button.tsx", type: "registry:ui", target: "components/ui/button.tsx" }],
      },
      {
        name: "surface-look",
        type: "registry:lib",
        files: [
          { path: "surface-look.tsx", type: "registry:lib", target: "lib/ui/surface-look.tsx" },
        ],
      },
    ],
    moved: [
      { from: "lib/ui/material-resolve.ts" },
      { from: "lib/ui/surface.tsx", to: "lib/ui/surface-look.tsx" },
    ],
  });

  test("reports a file that is still there, and a record the registry dropped", async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "shadcn-nsh-moved-"));
    fs.mkdirSync(path.join(root, "lib/ui"), { recursive: true });
    fs.writeFileSync(path.join(root, "lib/ui/surface.tsx"), "export {}\n");
    fs.writeFileSync(path.join(root, "lib/ui/gone.tsx"), "export {}\n");

    const report = await relocationReport(
      root,
      {
        ...DEFAULT_CONFIG(),
        files: {
          "lib/ui/surface.tsx": "aaaaaaaaaaaaaaaa",
          "lib/ui/gone.tsx": "bbbbbbbbbbbbbbbb",
          "components/ui/button.tsx": "cccccccccccccccc",
          "../escape.tsx": "dddddddddddddddd",
        },
      },
      index(),
    );

    expect(report.moves).toEqual([{ from: "lib/ui/surface.tsx", to: "lib/ui/surface-look.tsx" }]);
    expect(report.orphans).toEqual(["lib/ui/gone.tsx"]);
    expect(fs.existsSync(path.join(root, "lib/ui/surface.tsx"))).toBe(true);
  });

  test("names a moved file where the app's aliases put it", async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "shadcn-nsh-moved-"));
    fs.mkdirSync(path.join(root, "src/kit"), { recursive: true });
    fs.writeFileSync(path.join(root, "src/kit/surface.tsx"), "export {}\n");
    const config = DEFAULT_CONFIG();
    config.aliases.lib = "./src/kit";

    const report = await relocationReport(root, config, index());

    expect(report.moves).toEqual([{ from: "src/kit/surface.tsx", to: "src/kit/surface-look.tsx" }]);
  });
});
