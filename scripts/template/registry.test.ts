import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

import { parseRegistry } from "../../packages/cli/src/utils/registry-schema";
import { TEMPLATES, analyzeTemplate, templateItemName } from "../registry/templates";

const repo = path.resolve(import.meta.dir, "../..");

describe.each(TEMPLATES.map((spec) => [templateItemName(spec), spec] as const))(
  "%s",
  (name, spec) => {
    const registry = parseRegistry(
      JSON.parse(fs.readFileSync(path.join(repo, "registry.json"), "utf8")),
      "registry.json",
    );
    const item = registry.items.find((entry) => entry.name === name);
    const analyzed = analyzeTemplate(repo, spec, registry.items);

    test("is a template", () => {
      expect(item?.type).toBe("registry:template");
    });

    test("ships the generated file list and the imports that list resolves", () => {
      expect(analyzed.problems).toEqual([]);
      expect(item?.files).toEqual(analyzed.files);
      expect(item?.registryDependencies).toEqual(analyzed.dependencies);
      expect(item?.dependencies ?? []).toEqual(analyzed.packages);
    });
  },
);
