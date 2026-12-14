/**
 * The material matrix as a page: `docs/theme-materials.md`.
 *
 *   bun run docs:materials           # write the page
 *   bun run docs:materials --check   # exit 1 when the page is stale
 *
 * The rows come from `materials-matrix.ts` (the compiled theme specs), so the page can only go
 * stale when a spec changes without a regeneration; `check:theme` runs this check.
 */
import fs from "node:fs";
import path from "node:path";

import { SYSTEM_MATERIALS, resolveMaterial } from "../../packages/theme/materials";
import { type MaterialMatrix, materialMatrix } from "./materials-matrix";

const ROOT = path.resolve(import.meta.dir, "../..");

/** The page this script writes, relative to the repo root. */
export const PAGE = "docs/theme-materials.md";

const INTRO = `# 每套主题的材质

> 本页由 \`bun run docs:materials\` 生成，请勿手改：修改 \`packages/theme/themes/\` 源码或生成器 \`scripts/theme/materials.ts\` 后重新生成。\`bun run check:theme\` 会校验一致性。

本页列出六套主题的每个表面角色（\`surfaces\`）与控件借用的表面（\`controls\` 里的 \`{ surface }\`）用了哪个材质预设。材质的通道、预设与原生映射见 [\`theme.md\`](theme.md#材质)。

- **材质**：预设 ID；\`custom\` 表示只写了通道、没有预设；\`· native\` 表示该材质交给平台自己画（\`native: true\`）。
- **两值折叠**：\`a / b\` 表示浅色与深色取值不同；一致时仅写一项。
- **控件透镜**：\`角色\` → 材质，表示控件的面借用了该表面的材质；\`—\` 表示无材质或该外观没有这一槽。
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

export function renderPage(matrix: MaterialMatrix = materialMatrix()): string {
  return [
    INTRO,
    "## 1 表面角色",
    "",
    table("角色", matrix.surfaces, matrix.themes),
    "",
    "## 2 控件透镜",
    "",
    table("槽", matrix.lenses, matrix.themes),
    "",
    "## 3 系统材质",
    "",
    "`system/*` 预设交给平台自己画；没有原生材质的平台画 CSS 模糊与低透明度底色，模糊不可用的平台画不透明底色。macOS 26 起 Apple 的系统玻璃取代 AppKit 背板。",
    "",
    table(
      "预设",
      SYSTEM_MATERIALS.map(({ id }) => {
        const current = resolveMaterial({ preset: id, native: true }, "light", {
          macosVersion: "26.0",
        });
        const dark = resolveMaterial({ preset: id, native: true }, "dark", {
          macosVersion: "26.0",
        });
        const old = resolveMaterial({ preset: id, native: true }, "light", {
          macosVersion: "15.6",
        });
        const macos = (resolved: typeof current) =>
          resolved.glassEffect !== undefined
            ? `系统玻璃 ${resolved.glassEffect}`
            : (resolved.props.macos?.backdrop.material ?? "—");
        return {
          name: id,
          cells: [
            macos(current),
            macos(old),
            current.props.ios?.backdropMaterial ?? "—",
            current.props.windows === undefined ? "—" : "blur",
            current.props.android === undefined
              ? "不透明"
              : `不透明 · elevation ${current.props.android.elevation}`,
            `blur ${current.blur} · tint ${current.tintAlpha}/${dark.tintAlpha}`,
          ],
        };
      }),
      [
        { label: "macOS 26+" },
        { label: "macOS <26" },
        { label: "iOS" },
        { label: "Windows" },
        { label: "Android" },
        { label: "Web / Linux" },
      ],
    ),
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
