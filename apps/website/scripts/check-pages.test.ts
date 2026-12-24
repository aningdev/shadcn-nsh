import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { readPageMeta, validateRelated } from "./build-components";
import { exportNames, exportsOf, fences, outline } from "./check-pages";

describe("fences", () => {
  test("reads a backtick fence and the line its content starts on", () => {
    const source = ["# A page", "", "```tsx", "const a = 1;", "```", ""].join("\n");
    expect(fences(source)).toEqual([{ lang: "tsx", body: "const a = 1;", line: 4 }]);
  });

  test("reads a tilde fence and keeps its info string's first word", () => {
    const source = ["~~~ts twoslash", "const a = 1;", "~~~"].join("\n");
    expect(fences(source)).toEqual([{ lang: "ts", body: "const a = 1;", line: 2 }]);
  });

  test("reads a fence only at the start of a line", () => {
    // An indented marker is page content, not a fence: the docs site writes its fences flush left.
    expect(fences(["  ```tsx", "  const a = 1;", "  ```"].join("\n"))).toEqual([]);
  });

  test("does not close a fence early on a nested marker", () => {
    // A ```` fence holds a ``` one; only a run at least as long closes it.
    const source = ["````md", "```tsx", "const a = 1;", "```", "````", "after"].join("\n");
    expect(fences(source)).toEqual([{ lang: "md", body: "```tsx\nconst a = 1;\n```", line: 2 }]);
  });

  test("keeps a closing marker with no room left for an info string from closing", () => {
    // A closing fence may not carry an info string; this one carries text, so it stays content.
    const source = ["```ts", "a", "```not-a-close", "```"].join("\n");
    expect(fences(source)).toEqual([{ lang: "ts", body: "a\n```not-a-close", line: 2 }]);
  });

  test("reads every fence of a page, in order", () => {
    const source = [
      "## Installation",
      "",
      "```tsx",
      "one",
      "```",
      "",
      "## Usage",
      "",
      "```tsx",
      "two",
      "```",
    ].join("\n");
    expect(fences(source).map((fence) => [fence.lang, fence.body, fence.line])).toEqual([
      ["tsx", "one", 4],
      ["tsx", "two", 10],
    ]);
  });

  test("leaves an unclosed fence out", () => {
    expect(fences(["```tsx", "const a = 1;"].join("\n"))).toEqual([]);
  });

  test("ignores a fence marker inside a line", () => {
    expect(fences(["some ```tsx inline", "text"].join("\n"))).toEqual([]);
  });
});

describe("outline", () => {
  test("reads the `##` sections in order, with their `###` titles", () => {
    const source = [
      "## Installation",
      "",
      "```tsx",
      "const a = 1;",
      "```",
      "",
      "## Usage",
      "",
      "```tsx",
      "const b = 2;",
      "```",
      "",
      "## Examples",
      "",
      "### Variant",
      "",
      "### Size",
      "",
      "## API",
      "",
      "| Part | Props | Description |",
      "| ---- | ----- | ----------- |",
    ].join("\n");
    const sections = outline(source);
    expect(sections.map((section) => section.title)).toEqual([
      "Installation",
      "Usage",
      "Examples",
      "API",
    ]);
    expect(sections.find((section) => section.title === "Examples")?.subsections).toEqual([
      "Variant",
      "Size",
    ]);
    expect(sections.find((section) => section.title === "Installation")?.line).toBe(1);
    expect(sections.find((section) => section.title === "Examples")?.line).toBe(13);
  });

  test("skips a heading inside a fence", () => {
    const source = [
      "## Usage",
      "",
      "```tsx",
      "## Not a section",
      "### Not a subsection",
      "```",
      "",
      "### Real subsection",
    ].join("\n");
    const sections = outline(source);
    expect(sections.map((section) => section.title)).toEqual(["Usage"]);
    expect(sections[0]?.subsections).toEqual(["Real subsection"]);
  });

  test("reads the first table's header cells, not later ones", () => {
    const source = [
      "## API",
      "",
      "| Part | Props | Description |",
      "| ---- | ----- | ----------- |",
      "| Root | — | The frame |",
      "",
      "| Second | Table | Here |",
    ].join("\n");
    expect(outline(source)[0]?.firstTable).toEqual(["Part", "Props", "Description"]);
  });

  test("does not read a table inside a fence as the section's table", () => {
    const source = [
      "## API",
      "",
      "```md",
      "| Fake | Table |",
      "```",
      "",
      "| Part | Props | Description |",
    ].join("\n");
    expect(outline(source)[0]?.firstTable).toEqual(["Part", "Props", "Description"]);
  });

  test("leaves content before the first `##` out", () => {
    const source = ["---", "title: A", "---", "", "## Usage", "", "body"].join("\n");
    const sections = outline(source);
    expect(sections.map((section) => section.title)).toEqual(["Usage"]);
    expect(sections[0]?.body).toEqual(["", "body"]);
  });

  test("reads `##` and not `#` or `###` as a section", () => {
    const source = ["# Page", "", "### Orphan", "", "## Usage", "", "### Variant"].join("\n");
    const sections = outline(source);
    expect(sections.map((section) => section.title)).toEqual(["Usage"]);
    expect(sections[0]?.subsections).toEqual(["Variant"]);
  });
});

describe("exportsOf", () => {
  test("reads named function, const and class exports", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "check-pages-"));
    try {
      const file = path.join(dir, "component.tsx");
      fs.writeFileSync(
        file,
        [
          "/** a button */",
          "export function Button() {}",
          "/** a size */",
          "export const SIZE = 4;",
          "/** a class */",
          "export class Thing {}",
          "/** an async helper */",
          "export async function load() {}",
        ].join("\n"),
      );
      expect([...exportsOf(file)].toSorted()).toEqual(["Button", "SIZE", "Thing", "load"]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test("reads a re-export, and an alias by its exported name", () => {
    const names = exportNames(
      ['export { A, B as C } from "./lib/x";', "export { default as Icon } from 'lucide';"].join(
        "\n",
      ),
    );
    expect([...names].toSorted()).toEqual(["A", "C", "Icon"]);
  });

  test("counts a type export, since a snippet may import the type", () => {
    expect([...exportNames('export type { Props } from "./lib/x";')]).toEqual(["Props"]);
    expect([...exportNames('export { type Item, Row } from "./lib/x";')]).toEqual(["Item", "Row"]);
  });

  test("ignores an exported type in a snippet's import list, but not in the module", () => {
    // `exportsOf` reads the module, so a type export counts as an export there.
    expect([...exportNames("export type Variant = 'a' | 'b';")]).toEqual(["Variant"]);
    expect([...exportNames("export interface Look { root(): void; }")]).toEqual(["Look"]);
  });

  test("reads an interface, a type alias and an enum", () => {
    expect([
      ...exportNames(
        ["export interface Look {}", "export type Variant = 'a';", "export enum Tone { A }"].join(
          "\n",
        ),
      ),
    ]).toEqual(["Look", "Variant", "Tone"]);
  });

  test("reads a default export, and leaves an un-exported declaration alone", () => {
    expect([...exportNames("const hidden = 1;\nfunction alsoHidden() {}\n")]).toEqual([]);
    expect([...exportNames("export default function App() {}")]).toEqual(["default"]);
  });

  test("reads a destructured re-export's names only", () => {
    expect([...exportNames('export { type A, B } from "./x";')]).toEqual(["A", "B"]);
  });
});

describe("readPageMeta", () => {
  test("reads a related list and trims quoted slugs", () => {
    const source = [
      "---",
      "title: Dialog",
      'description: "A dialog card."',
      "related: ['sheet', dialog, 'alert-dialog']",
      "---",
      "",
      "## Usage",
    ].join("\n");
    expect(readPageMeta(source)).toEqual({
      title: "Dialog",
      description: "A dialog card.",
      related: ["sheet", "dialog", "alert-dialog"],
    });
  });

  test("reads an empty related list", () => {
    expect(readPageMeta("---\nrelated: []\n---\n").related).toEqual([]);
  });

  test("rejects a related value that is not a one-line list", () => {
    expect(() => readPageMeta("---\nrelated: dialog\n---\n")).toThrow(
      "related must be a one-line list",
    );
  });

  test("rejects related slugs that do not exist or name the page itself", () => {
    const known = new Set(["dialog", "sheet"]);
    expect(() => validateRelated("dialog", ["sheet"], known)).not.toThrow();
    expect(() => validateRelated("dialog", ["dialog"], known)).toThrow(
      '"dialog": related cannot name the page itself',
    );
    expect(() => validateRelated("dialog", ["drawer"], known)).toThrow(
      '"dialog": related "drawer" is not a component page',
    );
  });
});
