import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

import { parseRegistry } from "../../packages/cli/src/utils/registry-schema";
import { TEMPLATES, analyzeTemplate, templateItemName } from "../registry/templates";

const repo = path.resolve(import.meta.dir, "../..");

describe("template-app", () => {
  const registry = parseRegistry(
    JSON.parse(fs.readFileSync(path.join(repo, "registry.json"), "utf8")),
    "registry.json",
  );
  const spec = TEMPLATES.find((entry) => entry.name === "app");
  const item = registry.items.find((entry) => entry.name === templateItemName(spec!));
  const analyzed = analyzeTemplate(repo, spec!, registry.items);

  test("is a template", () => {
    expect(item?.type).toBe("registry:template");
  });

  test("ships the generated file list and the imports that list resolves", () => {
    expect(analyzed.problems).toEqual([]);
    expect(item?.files).toEqual(analyzed.files);
    expect(item?.registryDependencies).toEqual(analyzed.dependencies);
  });
});
