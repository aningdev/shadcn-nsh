import { afterEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { DEFAULT_CONFIG, DEFAULT_REGISTRY, type NshUiConfig, type RegistryIndex } from "../types";
import {
  contentHash,
  isPublicRegistry,
  registryForUpdate,
  relocationReport,
  throughAliases,
} from "./installed";

const aliases: NshUiConfig["aliases"] = {
  components: "./src/components",
  ui: "./src/components/ui",
  lib: "./src/lib/ui",
  theme: "./src/lib/ui/theme",
};

describe("the install record", () => {
  test("hashes the written bytes", () => {
    expect(contentHash("abc")).toMatch(/^[0-9a-f]{16}$/);
    expect(contentHash("abc")).toBe(contentHash("abc"));
    expect(contentHash("abc")).not.toBe(contentHash("abcd"));
  });

  test("remaps a default install path through the longest alias", () => {
    expect(throughAliases("lib/ui/surface.tsx", aliases)).toBe("src/lib/ui/surface.tsx");
    expect(throughAliases("./lib/ui/theme/x.ts", aliases)).toBe("src/lib/ui/theme/x.ts");
    expect(throughAliases("components/ui/button.tsx", aliases)).toBe(
      "src/components/ui/button.tsx",
    );
    expect(throughAliases("components/extra.tsx", aliases)).toBe("src/components/extra.tsx");
    expect(throughAliases("theme.json", aliases)).toBe("theme.json");
    expect(throughAliases("lib/ui/surface.tsx", DEFAULT_CONFIG().aliases)).toBe(
      "lib/ui/surface.tsx",
    );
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

  test("a custom lib alias remaps the move, and the record is not listed twice", async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "shadcn-nsh-moved-"));
    const from = path.join(root, "src/lib/ui/surface.tsx");
    fs.mkdirSync(path.dirname(from), { recursive: true });
    fs.writeFileSync(from, "export {}\n");

    const report = await relocationReport(
      root,
      {
        ...DEFAULT_CONFIG(),
        aliases,
        files: { "src/lib/ui/surface.tsx": "aaaaaaaaaaaaaaaa" },
      },
      index(),
    );

    expect(report.moves).toEqual([
      { from: "src/lib/ui/surface.tsx", to: "src/lib/ui/surface-look.tsx" },
    ]);
    expect(report.orphans).toEqual([]);
  });
});
