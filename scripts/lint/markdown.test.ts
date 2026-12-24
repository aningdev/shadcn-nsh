import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { CORE_THEMES } from "../../packages/theme/themes";
import {
  checkAdapterNames,
  checkCitations,
  checkCommands,
  checkCompatibility,
  checkLinks,
  checkNotice,
  checkReadmes,
  checkThemes,
  exportedNames,
  headingSlug,
  headingSlugs,
  readThemeFacts,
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

describe("theme sets", () => {
  const themes = [
    { id: "nsh-gallery", name: "NSH Gallery" },
    { id: "shadcn", name: "shadcn neutral" },
    { id: "apple", name: "Apple" },
  ];

  test("counts and lists agree with the themes directory", () => {
    const source = [
      "Three themes ship.",
      "内置三套主题（NSH Gallery、shadcn/ui、Apple）。",
      "The theme switch offers (NSH Gallery, shadcn/ui or Apple).",
      "## Built-in themes",
      "| Theme | Look |",
      "| --- | --- |",
      "| `nsh-gallery` | Gallery |",
      "| `shadcn` | shadcn |",
      "| `apple` | Apple |",
    ].join("\n");
    expect(checkThemes([{ file: "README.md", source }], themes)).toEqual([]);
  });

  test("a wrong count or a deleted theme name is reported", () => {
    const source = ["Four themes ship.", "五套主题（NSH Gallery、shadcn/ui、Solid Glass）。"].join(
      "\n",
    );
    expect(checkThemes([{ file: "docs/theme.md", source }], themes)).toEqual([
      "docs/theme.md:1: 4 themes claimed, core themes are 3",
      "docs/theme.md:2: 5 themes claimed, core themes are 3",
      'docs/theme.md:2: theme list names "Solid Glass", which is not a built-in theme',
      "docs/theme.md:2: theme list is nsh-gallery, shadcn, core themes are apple, nsh-gallery, shadcn",
    ]);
  });

  test("a missing theme in a list or README table is reported", () => {
    const source = [
      "三套主题（NSH Gallery、Apple）。",
      "## 内置主题",
      "| 主题 | 外观 |",
      "| --- | --- |",
      "| `nsh-gallery` | Gallery |",
      "| `shadcn` | shadcn |",
    ].join("\n");
    expect(checkThemes([{ file: "README.zh.md", source }], themes)).toEqual([
      "README.zh.md:1: theme list is apple, nsh-gallery, core themes are apple, nsh-gallery, shadcn",
      "README.zh.md: built-in theme table is nsh-gallery, shadcn, built-in themes are apple, nsh-gallery, shadcn",
    ]);
  });

  test("prose speaks of the core themes, the README tables of every theme", () => {
    const source = [
      "两套核心主题（NSH Gallery、Apple）。",
      "## Built-in themes",
      "| `nsh-gallery` | Gallery |",
      "| `apple` | Apple |",
      "### Style presets",
      "| `shadcn` | shadcn |",
    ].join("\n");
    const core = ["nsh-gallery", "apple"];
    expect(checkThemes([{ file: "README.md", source }], themes, core)).toEqual([]);
    const short = source.replace("| `shadcn` | shadcn |", "");
    expect(checkThemes([{ file: "README.md", source: short }], themes, core)).toHaveLength(1);
  });

  test("the repository's docs agree with packages/theme/themes", () => {
    const files = [
      read("README.md"),
      read("README.zh.md"),
      read("docs/theme.md"),
      read("docs/theme-values.md"),
      read("apps/website/content/docs/theme.mdx"),
    ].map((source, index) => ({
      file: [
        "README.md",
        "README.zh.md",
        "docs/theme.md",
        "docs/theme-values.md",
        "apps/website/content/docs/theme.mdx",
      ][index]!,
      source,
    }));
    const facts = readThemeFacts(new URL("../../packages/theme/themes", import.meta.url).pathname);
    expect(
      checkThemes(
        files,
        facts,
        CORE_THEMES.map((theme) => theme.id),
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

describe("notice", () => {
  const notice =
    "Apache License, Version 2.0\n  packages/ui/a.tsx\n  packages/ui/gone.tsx\nApache-2.0\n";

  test("it names the license and only files that exist", () => {
    expect(checkNotice(notice, (file) => file === "packages/ui/a.tsx")).toEqual([
      "NOTICE: lists packages/ui/gone.tsx, which has no file",
    ]);
    expect(checkNotice(notice, () => true)).toEqual([]);
  });

  test("it cannot lose the license or the list", () => {
    expect(checkNotice(null, () => true)).toHaveLength(1);
    expect(checkNotice("Apache License, Version 2.0\nApache-2.0", () => true)).toEqual([
      "NOTICE: must list the adapted files",
    ]);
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
