import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import {
  CREDIT,
  checkAdapterNames,
  checkCitations,
  checkCommands,
  checkCompatibility,
  checkCredits,
  checkLinks,
  checkReadmes,
  deletedCreditLines,
  exportedNames,
  headingSlug,
  headingSlugs,
} from "./markdown";

const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");

describe("commands", () => {
  test("every bun run names a script, in a fence or inline, placeholders aside", () => {
    const source = [
      "Run `bun run check` and `bun run --filter x`.",
      "```sh",
      "bun run ghost",
      "bun run <id> --base Symbol",
      "```",
    ].join("\n");
    expect(checkCommands([{ file: "README.md", source }], new Set(["check"]))).toEqual([
      "README.md:3: bun run ghost is not a script",
    ]);
  });
});

describe("compatibility", () => {
  test("the stated major.minor and NSH version are the manifests'", () => {
    const source = [
      "shadcn-nsh 0.16.x requires NSH CLI v0.8.0.",
      "shadcn-nsh 0.15.x requires NSH CLI v0.7.0.",
      "shadcn-nsh 0.16.x 需要 NSH CLI v0.8.0。",
    ].join("\n");
    expect(checkCompatibility([{ file: "README.md", source }], "0.16.1", "v0.8.0")).toEqual([
      "README.md:2: shadcn-nsh 0.15.x / NSH CLI v0.7.0 disagrees with 0.16.1 / v0.8.0",
    ]);
  });
});

describe("links", () => {
  test("headings become GitHub anchors, duplicates numbered", () => {
    expect(headingSlug("Hello, World!")).toBe("hello-world");
    expect(headingSlug("文档页")).toBe("文档页");
    expect([...headingSlugs("# Top\n## Top\n### Top")]).toEqual(["top", "top-1", "top-2"]);
  });

  test("relative files resolve and anchors find a heading", () => {
    const files = [
      {
        file: "docs/a.md",
        source: "[b](b.md#hello-world) [bad](b.md#nope) [missing](c.md) [self](#top)\n# Top",
      },
      { file: "docs/b.md", source: "# Hello World\n" },
    ];
    const exists = new Set(["docs/a.md", "docs/b.md"]);
    const source = new Map(files.map((file) => [file.file, file.source]));
    expect(
      checkLinks(
        files,
        (file) => exists.has(file),
        (file) => source.get(file) ?? null,
      ),
    ).toEqual(["docs/a.md:1: b.md#nope has no heading", "docs/a.md:1: c.md has no file"]);
  });
});

describe("READMEs", () => {
  const english = [
    "# Title",
    "## Built-in themes",
    "| Theme | Look |",
    "| --- | --- |",
    "| `one` | One |",
    "## Acknowledgments and license",
    "- [A](https://github.com/owner/a)",
  ].join("\n");
  const chinese = [
    "# 标题",
    "## 内置主题",
    "| 主题 | 外观 |",
    "| --- | --- |",
    "| `one` | 一 |",
    "## 致谢与开源协议",
    "- [A](https://github.com/owner/a)",
  ].join("\n");

  test("the same themes and sources pass", () => {
    expect(
      checkReadmes(
        { file: "README.md", source: english },
        { file: "README.zh.md", source: chinese },
      ),
    ).toEqual([]);
  });

  test("a missing theme is reported", () => {
    const shorter = chinese.replace("| `one` | 一 |\n", "");
    expect(
      checkReadmes(
        { file: "README.md", source: english },
        { file: "README.zh.md", source: shorter },
      ),
    ).toHaveLength(1);
  });

  test("the repository's two READMEs agree", () => {
    expect(
      checkReadmes(
        { file: "README.md", source: read("README.md") },
        { file: "README.zh.md", source: read("README.zh.md") },
      ),
    ).toEqual([]);
  });
});

describe("demo adapters", () => {
  test("their exported names stay out of the product and the registry", () => {
    const adapters = [
      {
        file: "apps/website/demos/stage.tsx",
        source: "export const RowDivider = 1;\nexport type Stage = {};\nexport { a as RowLabel };",
      },
    ];
    const product = [
      { file: "packages/ui/lib/rows.tsx", source: "export function RowDivider() {}" },
    ];
    expect(checkAdapterNames(adapters, product, ["RowLabel", "button"])).toEqual([
      'packages/ui/lib/rows.tsx: exports "RowDivider", a demo adapter\'s name',
      'registry.json: item "RowLabel" is a demo adapter\'s name',
    ]);
    expect([...exportedNames("export const a = 1;\nexport { b as c, type D };")]).toEqual([
      "a",
      "c",
      "D",
    ]);
  });
});

describe("credits", () => {
  test("the credit is verbatim on a line of its own", () => {
    const source = [
      `// ${CREDIT}`,
      `// Prose. ${CREDIT}`,
      ` * ${CREDIT}`,
      "export const a = 1;",
      `// See ${CREDIT}`,
    ].join("\n");
    const notice = "Apache License, Version 2.0\nApache-2.0";
    expect(checkCredits([{ file: "packages/ui/a.tsx", source }], notice)).toEqual([
      `packages/ui/a.tsx:2: credit must be "${CREDIT}" on a line of its own`,
    ]);
    expect(checkCredits([], null)).toEqual([
      "NOTICE: must name the Apache License, Version 2.0 and Apache-2.0",
    ]);
  });

  test("a diff may move or split a credit line but not remove one", () => {
    const moved = [
      "--- a/packages/ui/a.tsx",
      "+++ b/packages/ui/a.tsx",
      `-// ${CREDIT}`,
      `+// ${CREDIT}`,
    ].join("\n");
    expect(deletedCreditLines(moved)).toEqual([]);
    const removed = moved.split("\n").slice(0, 3).join("\n");
    expect(deletedCreditLines(removed)).toHaveLength(1);
  });
});

describe("citations", () => {
  test("a doc the code names must exist", () => {
    const files = [
      {
        file: "scripts/a.ts",
        source: "// see `docs/theme.md`, nsh/website/docs/other.md\nconst x = 1; // docs/gone.md",
      },
    ];
    expect(checkCitations(files, (doc) => doc === "docs/theme.md")).toEqual([
      "scripts/a.ts:2: cites docs/gone.md, which has no file",
    ]);
  });
});
