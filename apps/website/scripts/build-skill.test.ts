import { describe, expect, test } from "bun:test";

import type { ComponentDoc } from "../src/lib/components";
import {
  checkSkillLinks,
  compareGeneratedFiles,
  renderSkillComponentPage,
  renderSkillComponents,
  rewriteLinks,
} from "./build-skill";

const component = (
  entry: Partial<ComponentDoc> & Pick<ComponentDoc, "slug" | "title" | "kind">,
) => ({
  shadcn: null,
  nshElement: null,
  description: "",
  related: [],
  ...entry,
});

describe("renderSkillComponents", () => {
  test("groups components by kind in sidebar order with install commands and docs links", () => {
    const markdown = renderSkillComponents([
      component({
        slug: "accordion",
        title: "Accordion",
        kind: "official",
        description: "List rows that reveal panels.",
      }),
      component({
        slug: "button",
        title: "Button",
        kind: "own",
        description: "A pressable action.",
      }),
      component({
        slug: "dock-area",
        title: "Dock Area",
        kind: "desktop",
        description: "A docked desktop area.",
      }),
      component({
        slug: "sheet",
        title: "Sheet",
        kind: "system",
        description: "The platform's own sheet.",
      }),
    ]);

    expect(markdown).toContain("## Base\n");
    expect(markdown).toContain("## Enhanced\n");
    expect(markdown).toContain("## Desktop\n");
    expect(markdown).toContain("## System\n");
    expect(markdown.indexOf("## Base")).toBeLessThan(markdown.indexOf("## Enhanced"));
    expect(markdown.indexOf("## Enhanced")).toBeLessThan(markdown.indexOf("## Desktop"));
    expect(markdown.indexOf("## Desktop")).toBeLessThan(markdown.indexOf("## System"));
    expect(markdown).toContain(
      "- **Accordion** (`accordion`) — List rows that reveal panels. · `bunx shadcn-nsh@latest add accordion` · [accordion.md](components/accordion.md)",
    );
    expect(markdown).toContain("bunx shadcn-nsh@latest add sheet");
    expect(markdown).toContain("[sheet.md](components/sheet.md)");
  });

  test("keeps line breaks and empty descriptions readable", () => {
    const markdown = renderSkillComponents([
      component({
        slug: "dialog",
        title: "Dialog",
        kind: "official",
        description: "A | modal\nwindow.",
      }),
      component({ slug: "empty", title: "Empty", kind: "own", description: "" }),
    ]);

    expect(markdown).toContain("— A | modal window. · ");
    expect(markdown).toContain("- **Empty** (`empty`) — — · ");
  });
});

describe("renderSkillComponentPage", () => {
  const source = [
    "---",
    "title: SwipeActions",
    "---",
    "",
    "## Installation",
    "",
    "```sh",
    "npx shadcn-nsh@latest add swipe-actions",
    "```",
    "",
    "## Usage",
    "",
    "```tsx",
    "import {",
    "  SwipeAction,",
    "  SwipeActions,",
    '} from "@/components/ui/swipe-actions";',
    "```",
  ].join("\n");

  test("adds the TSX install when a component page only shows the CLI add", () => {
    const markdown = renderSkillComponentPage(
      component({ slug: "swipe-actions", title: "SwipeActions", kind: "own" }),
      source,
    );
    expect(markdown).toContain("nsh add github:aningdev/shadcn-nsh");
    expect(markdown).toContain('} from "shadcn-nsh/swipe-actions";');
  });

  test("leaves system pages without a TSX install", () => {
    const markdown = renderSkillComponentPage(
      component({ slug: "system-switch", title: "SystemSwitch", kind: "system" }),
      source.replaceAll("swipe-actions", "system-switch").replaceAll("SwipeAction", "SystemSwitch"),
    );
    expect(markdown).not.toContain("nsh add github:aningdev/shadcn-nsh");
  });
});

describe("rewriteLinks", () => {
  test("rewrites component, docs, and theme links to local Markdown files", () => {
    const markdown = [
      "See [Button](/components/button) and [Input](/docs/components/input#clear).",
      "[Theme](/docs/themes) and [shadcn](/docs/themes/shadcn).",
      "[CLI](/docs/cli) and [home](/docs).",
      "[relative](../docs/cli) and [anchor](#usage).",
      "[external](https://example.com/docs) and [site](https://shadcn-nsh.aning.dev/docs/cli).",
      "Inside `[code](/components/button)` stays.",
    ].join("\n");
    expect(rewriteLinks(markdown, "components/accordion.md")).toBe(
      [
        "See [Button](button.md) and [Input](input.md#clear).",
        "[Theme](../themes.md) and [shadcn](../themes/shadcn.md).",
        "[CLI](../cli.md) and [home](../getting-started.md).",
        "[relative](../cli.md) and [anchor](#usage).",
        "[external](https://example.com/docs) and [site](../cli.md).",
        "Inside `[code](/components/button)` stays.",
      ].join("\n"),
    );
  });

  test("rewrites links inside backtick link text and leaves code fences alone", () => {
    const markdown = [
      "[`Tooltip`](/components/tooltip)",
      "```tsx",
      "[fenced](/components/button)",
      "```",
    ].join("\n");
    expect(rewriteLinks(markdown, "components/tooltip.md")).toBe(
      ["[`Tooltip`](tooltip.md)", "```tsx", "[fenced](/components/button)", "```"].join("\n"),
    );
  });

  test("keeps unknown site paths as absolute site links", () => {
    expect(rewriteLinks("[Studio](/studio)", "components/accordion.md")).toContain(
      "https://shadcn-nsh.aning.dev/studio",
    );
  });
});

describe("compareGeneratedFiles", () => {
  test("reports missing, stale, and extra files", () => {
    const expected = new Map([
      ["a.md", "same"],
      ["b.md", "new"],
      ["c.md", "present"],
    ]);
    const actual = new Map([
      ["a.md", "same"],
      ["b.md", "old"],
      ["d.md", "extra"],
    ]);
    expect(compareGeneratedFiles(expected, actual)).toEqual({
      missing: ["c.md"],
      stale: ["b.md"],
      extra: ["d.md"],
    });
  });
});

describe("checkSkillLinks", () => {
  test("reports relative links to missing files and non-relative root links", () => {
    const files = new Map([
      ["README.md", "[ok](components/button.md) [missing](components/nope.md)"],
      ["components/button.md", "[root](/components/nope) [skip](https://example.com)"],
    ]);
    expect(checkSkillLinks(files)).toEqual([
      "README.md:1: components/nope.md has no file",
      "components/button.md:1: /components/nope is not a relative link",
    ]);
  });
});
