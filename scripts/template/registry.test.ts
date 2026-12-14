import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

import { parseRegistry } from "../../packages/cli/src/utils/registry-schema";

const repo = path.resolve(import.meta.dir, "../..");
const template = "templates/app";

/**
 * What the template commits but `create` does not copy: `nsh init` writes the app's own
 * `tsconfig.json` and `.gitignore`, and `shadcn-nsh init` adds the `@/` paths to the former.
 */
const LEFT_TO_NSH_INIT = new Set(["tsconfig.json", ".gitignore"]);

/** The template's committed files, relative to it: `git ls-files`, so installed copies stay out. */
function committed(): string[] {
  const listed = Bun.spawnSync(["git", "ls-files", template], { cwd: repo });
  if (listed.exitCode !== 0) throw new Error(listed.stderr.toString());
  return listed.stdout
    .toString()
    .split("\n")
    .filter(Boolean)
    .map((file) => path.posix.relative(template, file))
    .filter((file) => !LEFT_TO_NSH_INIT.has(file))
    .sort();
}

describe("template-app", () => {
  const registry = parseRegistry(
    JSON.parse(fs.readFileSync(path.join(repo, "registry.json"), "utf8")),
    "registry.json",
  );
  const item = registry.items.find((entry) => entry.name === "template-app");

  test("is a template", () => {
    expect(item?.type).toBe("registry:template");
  });

  test("ships every file the template commits, each at its own path", () => {
    const files = (item?.files ?? []).map((file) => ({ path: file.path, target: file.target }));
    const targets = files.map((file) => file.target ?? "").sort();
    expect(targets).toEqual(committed());
    for (const file of files) expect(file.path).toBe(`${template}/${file.target}`);
  });
});
