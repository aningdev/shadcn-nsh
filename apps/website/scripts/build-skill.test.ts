import { describe, expect, test } from "bun:test";

import type { ComponentDoc } from "../src/lib/components";
import { renderSkillComponents } from "./build-skill";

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
      "- **Accordion** (`accordion`) — List rows that reveal panels. · `bunx shadcn-nsh@latest add accordion` · [accordion.md](https://shadcn-nsh.aning.dev/components/accordion.md)",
    );
    expect(markdown).toContain("bunx shadcn-nsh@latest add sheet");
    expect(markdown).toContain("[sheet.md](https://shadcn-nsh.aning.dev/components/sheet.md)");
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
