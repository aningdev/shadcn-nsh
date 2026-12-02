import { afterEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { renderTable, staleParts } from "../docs/api";
import { violations as childrenViolations } from "../lint/children";
import { violations as uiViolations } from "../lint/ui-rules";
import { themeIds } from "../theme/theme-ids";
import { parseArgs, registryDeps, renderComponentFiles } from "./new-component";

const repo = path.resolve(import.meta.dir, "../..");
const ids = themeIds(path.join(repo, "packages/theme/themes"));

let tempDir: string | null = null;

function makeTempDir(): string {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "scaffold-test-"));
  return tempDir;
}

afterEach(() => {
  if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
  tempDir = null;
});

const CASES = [
  { label: "--base", argv: ["sample-box", "--base", "Button"] },
  { label: "--view", argv: ["sample-card", "--view"] },
  { label: "--base --family", argv: ["sample-sheet", "--base", "Popover", "--family"] },
  { label: "--view --family", argv: ["sample-banner", "--view", "--family"] },
] as const;

describe("new:component scaffold templates", () => {
  for (const entry of CASES) {
    test(`renders valid files for ${entry.label}`, () => {
      const root = makeTempDir();
      const args = parseArgs([...entry.argv]);
      const files = renderComponentFiles(args);

      const uiPath = path.join(root, files.uiRel);
      const demoPath = path.join(root, "apps/website/demos", `${args.id}.tsx`);
      const docsPath = path.join(root, "apps/website/content/docs/components", `${args.id}.md`);
      const fixturePath = path.join(root, "apps/gallery/tests", `${args.id}.fixture.tsx`);
      const testPath = path.join(root, "apps/gallery/tests", `${args.id}.test.tsx`);

      for (const [target, content] of [
        [uiPath, files.ui],
        [demoPath, files.demo],
        [docsPath, files.docs],
        [fixturePath, files.galleryFixture],
        [testPath, files.galleryTest],
      ] as const) {
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, content, "utf8");
        expect(content).not.toMatch(/\{\{\w+\}\}/);
      }

      const uiText = fs.readFileSync(uiPath, "utf8");
      const demoText = fs.readFileSync(demoPath, "utf8");
      const docsText = fs.readFileSync(docsPath, "utf8");

      // 1. Demo imports from `@/packages/ui/<id>`, never `../ui/<id>`.
      expect(demoText).toContain(`from "@/packages/ui/${args.id}"`);
      expect(demoText).not.toContain(`../ui/${args.id}`);

      // 2. UI component satisfies all ui-rules (no exported *Look, valid layers, JSDoc, no destructuring).
      expect(uiViolations(uiText, files.uiRel, ids)).toEqual([]);
      expect(uiText).not.toMatch(/\bexport\s+(?:function|const)\s+\w*(?:Look|Sizes|Classes)\b/);

      // 3. UI component satisfies children single-read rule.
      expect(childrenViolations(uiText, files.uiRel)).toEqual([]);

      // 4. Docs API marker block has blank lines around the generated table.
      expect(docsText).toMatch(/<!-- api:\w+ -->\n\n\| Prop/);
      expect(docsText).toMatch(/\|\n\n<!-- \/api -->/);

      // 5. Single-part templates pass `check:api` table matching out of the box.
      if (!args.family) {
        const expectedTables = new Map([
          [files.Id, renderTable([{ name: "children", type: "string \\| JSX.Element" }])],
        ]);
        expect(staleParts(`components/${args.id}.md`, docsText, expectedTables)).toEqual([]);
      }
    });
  }

  test("registryDeps extracts theme, lib/*, and sibling component imports", () => {
    const viewFiles = renderComponentFiles(parseArgs(["sample-card", "--view"]));
    expect(registryDeps(viewFiles.ui, "sample-card")).toEqual(["theme", "utils"]);

    const baseFamilyFiles = renderComponentFiles(
      parseArgs(["sample-sheet", "--base", "Popover", "--family"]),
    );
    expect(registryDeps(baseFamilyFiles.ui, "sample-sheet")).toEqual([
      "theme",
      "button",
      "state",
      "utils",
    ]);
  });
});
