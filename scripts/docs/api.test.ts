import { describe, expect, test } from "bun:test";

import { renderTable, rewriteApi, rewritePage, staleParts } from "./api";

const table = (defaultValue: string) =>
  renderTable([
    { name: "variant", type: '"sm" \\| "lg"', default: defaultValue },
    { name: "icon", type: "IconNode", note: "(lucide)" },
  ]);

const page = (api: string) => `# Button\n\n## API\n\n${api}\n`;

const api = `| Part | Props | Description |
| --- | --- | --- |
| Button | variant | A press. |

Every prop of nsh passes through.

| Prop                 | Type                  | Default |
| -------------------- | --------------------- | ------- |
| variant              | \`"sm" \\| "lg"\`       | \`"sm"\` |

Notes stay written by hand.
`;

describe("generated component API tables", () => {
  test("escapes union pipes and renders defaults and notes once", () => {
    const lines = table('"sm"').split("\n");
    expect(lines[2]).toMatch(/^\|\s*`variant`\s+\|\s*`"sm" \\\| "lg"`\s+\|\s*`"sm"`\s+\|$/);
    expect(lines[3]).toMatch(/^\|\s*`icon`\s+\|\s*`IconNode` \(lucide\)\s+\|\s+\|$/);
    expect(lines[1]).toMatch(/^\| -+ \| -+ \| -+ \|$/);
  });

  test("replaces old prop tables with one marked section and keeps the prose", () => {
    const rewritten = rewriteApi(api, new Map([["Button", table('"sm"')]]));
    expect(rewritten).toContain("| Part | Props | Description |");
    expect(rewritten).toContain("<!-- api:Button -->");
    expect(rewritten).toContain(table('"sm"'));
    expect(rewritten).toContain("Every prop of nsh passes through.");
    expect(rewritten).toContain("Notes stay written by hand.");
    expect(rewritten).not.toContain("| variant              |");
  });

  test("checking a page names the part whose generated table changed", () => {
    const tables = new Map([["Button", table('"sm"')]]);
    const current = page(rewriteApi(api, tables));
    expect(staleParts("components/button.md", current, tables)).toEqual([]);

    const changed = new Map([["Button", table('"lg"')]]);
    expect(staleParts("components/button.md", current, changed)).toEqual([
      { file: "components/button.md", part: "Button", message: "API props table is stale" },
    ]);
  });

  test("rewritePage keeps everything above the API heading", () => {
    const tables = new Map([["Button", table('"sm"')]]);
    expect(rewritePage(page(api), tables).startsWith("# Button\n\n## API\n")).toBe(true);
  });
});
