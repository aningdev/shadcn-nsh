/**
 * The glass matrix as a page: `docs/theme-materials.md`.
 *
 *   bun run docs:materials           # write the page
 *   bun run docs:materials --check   # exit 1 when the page is stale
 *
 * The rows come from `materials-matrix.ts` (the compiled theme specs), so the page can only go
 * stale when a spec changes without a regeneration; `check:theme` runs this check.
 */
import fs from "node:fs";
import path from "node:path";

import { GLASS_LEVEL } from "../../packages/theme/materials";
import { type MaterialMatrix, materialMatrix } from "./materials-matrix";

const ROOT = path.resolve(import.meta.dir, "../..");

/** The page this script writes, relative to the repo root. */
export const PAGE = "docs/theme-materials.md";

const INTRO = `# 每套主题的玻璃

> 本页由 \`bun run docs:materials\` 生成，请勿手改：修改 \`packages/theme/themes/\` 源码或生成器 \`scripts/theme/materials.ts\` 后重新生成。\`bun run check:theme\` 会校验一致性。

本页列出五套主题的每个表面角色（\`surfaces\`）有没有玻璃、用的哪一档。玻璃的通道、档位与平台落点见 [\`theme.md\`](theme.md#材质)。

- **档位**：\`thin\` / \`regular\` / \`thick\` / \`clear\`；\`—\` 表示不透明表面。
- **两值折叠**：\`a / b\` 表示浅色与深色取值不同；一致时仅写一项。
`;

/** Columns of a cell: CJK and fullwidth characters take two, everything else one. */
export function displayWidth(text: string): number {
  let width = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    const wide =
      (code >= 0x1100 && code <= 0x115f) ||
      (code >= 0x2e80 && code <= 0xa4cf) ||
      (code >= 0xac00 && code <= 0xd7a3) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xfe30 && code <= 0xfe4f) ||
      (code >= 0xff00 && code <= 0xff60) ||
      (code >= 0xffe0 && code <= 0xffe6);
    width += wide ? 2 : 1;
  }
  return width;
}

/**
 * One table, padded the way the formatter pads it (`vp fmt` aligns every column to its widest cell),
 * so the checked-in page is what the formatter leaves.
 */
function table(
  head: string,
  rows: readonly { name: string; cells: readonly string[] }[],
  columns: readonly { label: string }[],
): string {
  const grid = [
    ["", ...columns.map((column) => column.label)],
    ...rows.map(({ name, cells }) => [`\`${name}\``, ...cells]),
  ];
  grid[0]![0] = head;
  const widths = grid[0]!.map((_, column) =>
    Math.max(3, ...grid.map((row) => displayWidth(row[column]!))),
  );
  const line = (row: readonly string[]) =>
    `| ${row.map((cell, column) => cell + " ".repeat(widths[column]! - displayWidth(cell))).join(" | ")} |`;
  const rule = `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`;
  const [header, ...body] = grid;
  return [line(header!), rule, ...body.map(line)].join("\n");
}

/** How a glass level paints on every platform and host (`glassMode` in `runtime/surfaces.ts`). */
const HOSTS = [
  { id: "ios", label: "iOS" },
  { id: "macos", label: "macOS" },
  { id: "windows", label: "Windows" },
  { id: "android", label: "Android" },
  { id: "linux", label: "Linux" },
  { id: "web", label: "Web" },
] as const;

export function renderPage(matrix: MaterialMatrix = materialMatrix()): string {
  const levels = Object.entries(GLASS_LEVEL).map(([level, value]) => ({
    name: level,
    cells: [`${value.blur}px`, value.alpha.toFixed(2), level === "clear" ? "仅 `glass`" : "是"],
  }));
  return [
    INTRO,
    "## 1 表面角色",
    "",
    table("角色", matrix.surfaces, matrix.themes),
    "",
    "## 2 玻璃档位",
    "",
    table("档位", levels, [{ label: "CSS 模糊" }, { label: "底色不透明度" }, { label: "允许" }]),
    "",
    "## 3 平台 × host",
    "",
    "`glassMode(platform, host, nested, windowLevel)` 决定玻璃怎么画：`native` 原生材质或系统玻璃，`css` CSS 模糊，`opaque` 只画不透明底色。嵌套在另一层玻璃里永远是 `opaque`；`windowLevel` 为真表示窗口级角色（`chrome`：侧栏与标题栏带，下面没有应用页面内容）。",
    "",
    table(
      "平台",
      [
        { name: "view", cells: ["native", "native", "css", "opaque", "opaque", "css"] },
        { name: "view (窗口级)", cells: ["native", "native", "opaque", "opaque", "opaque", "css"] },
        { name: "popup", cells: ["css", "css", "opaque", "opaque", "opaque", "css"] },
        { name: "slot", cells: ["native", "opaque", "opaque", "opaque", "opaque", "css"] },
      ],
      HOSTS,
    ),
    "",
    "Windows 没有视图级原生材质：盖在应用内容上的 `view` 玻璃仍走 `css` 模糊；窗口级 `chrome` 下面没有内容可模糊，走 `opaque`，弹层 `popup` 与内联槽 `slot` 同样是 `opaque`。",
    "",
    "`popup` 宿主只有样式入口（`popupSurface()`）：锚定弹层与触屏 sheet 都取 `style`，平台材质 props 等 nsh#6124 后再接；`view` 宿主才经 `SurfaceFrame` / `hostMaterial` 携带原生平台 props。",
    "",
  ].join("\n");
}

/** Verify `docs/theme-materials.md` matches the rendered matrix. */
export function checkMaterials(repoRoot = ROOT): { error: string | null } {
  const page = path.join(repoRoot, PAGE);
  const current = fs.existsSync(page) ? fs.readFileSync(page, "utf8") : "";
  if (current !== renderPage()) {
    return { error: `docs:materials: ${PAGE} is stale; run \`bun run docs:materials\`` };
  }
  return { error: null };
}

if (import.meta.main) {
  const page = path.join(ROOT, PAGE);
  if (process.argv.includes("--check")) {
    const { error } = checkMaterials(ROOT);
    if (error) {
      console.error(error);
      process.exit(1);
    }
    console.log(`docs:materials: ${PAGE} is current.`);
  } else {
    fs.writeFileSync(page, renderPage());
    console.log(`docs:materials: wrote ${PAGE}.`);
  }
}
