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

import { MATERIAL_FALLBACK, MATERIAL_PRESETS } from "../../packages/theme/materials";
import { type MaterialMatrix, materialMatrix } from "./materials-matrix";

const ROOT = path.resolve(import.meta.dir, "../..");

/** The page this script writes, relative to the repo root. */
export const PAGE = "docs/theme-materials.md";

const INTRO = `# 每套主题的材质

> 本页由 \`bun run docs:materials\` 生成，请勿手改：修改 \`packages/theme/themes/\` 源码或生成器 \`scripts/theme/materials.ts\` 后重新生成。\`bun run check:theme\` 会校验一致性。

本页列出五套主题的每个表面角色（\`surfaces\`）有没有材质、用的哪一档模糊。材质的约定、降级阶梯与平台落点见 [\`theme.md\`](theme.md#材质)。

- **系统形式**：\`blur\` 是 NSH 的档位（\`ultraThin\` / \`thin\` / \`regular\` / \`thick\` / \`chrome\`）；系统材质不可用时的 CSS 回退由 \`fallback\` 命名，省略时取档位的默认预设。
- **用户选择**：\`{ preset: "<name>" }\` 在非不透明格子里画内置或主题自带的 CSS 预设，表里写作 \`preset:<name>\`。
- **两值折叠**：\`a / b\` 表示浅色与深色取值不同；一致时仅写一项。
- **系统玻璃**：系统形式里写 \`glass: "regular" | "clear"\`，在支持 Liquid Glass 的平台画系统玻璃；表里列的是它的模糊档位。
- **—**：没有材质，表面不透明。
- **系统优先**：原生与系统玻璃路径不铺填充（只有显式 \`tint\` 才按它自己的 alpha 铺底）；CSS 路径画 \`fallback\` 预设，\`{ preset }\` 在所有非 opaque 格子都画 CSS。
- **可读性**：预设叠在背景范围（\`background\` 与它向 \`foreground\` 混合 30% 的端点）上，角色墨色与 \`muted-foreground\` 都必须 ≥ 4.5；不足时自动抬 \`fill\` alpha 到最小通过值，或垫角色 \`background\` underlay。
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

/** How a material draws on every platform and host (`materialMode` in `runtime/surfaces.ts`). */
const HOSTS = [
  { id: "ios", label: "iOS" },
  { id: "macos", label: "macOS" },
  { id: "windows", label: "Windows" },
  { id: "android", label: "Android" },
  { id: "linux", label: "Linux" },
  { id: "web", label: "Web" },
] as const;

export function renderPage(matrix: MaterialMatrix = materialMatrix()): string {
  const levels = Object.keys(MATERIAL_FALLBACK).map((level) => {
    const preset = MATERIAL_PRESETS[MATERIAL_FALLBACK[level as keyof typeof MATERIAL_FALLBACK]]!;
    const recipe = "light" in preset ? preset.light : preset;
    return {
      name: level,
      cells: [
        `${recipe.blur}px`,
        `\`${MATERIAL_FALLBACK[level as keyof typeof MATERIAL_FALLBACK]}\``,
        level === "ultraThin" || level === "thin" ? "仅 `chrome` / `glass`" : "允许的角色",
      ],
    };
  });
  return [
    INTRO,
    "## 1 表面角色",
    "",
    table("角色", matrix.surfaces, matrix.themes),
    "",
    "## 2 模糊档位与默认回退",
    "",
    table("档位", levels, [{ label: "CSS 模糊" }, { label: "默认回退" }, { label: "允许" }]),
    "",
    "## 3 平台 × host",
    "",
    "`materialMode(platform, version, host, nested, windowLevel, spec)` 逐级往下决定材质怎么画：`glass` 系统玻璃，`native` 原生材质，`css` 按回退预设或用户预设画 CSS，`opaque` 只画不透明底色。`spec.glass` 存在且平台支持时走 `glass`（iOS/macOS 26+、Android 13+，且角色是 `chrome` 或 `glass`）；嵌套在另一层材质里、终端、Android ≤ 12、macOS `slot`、Windows 窗口级/`slot` 永远是 `opaque`；`windowLevel` 为真表示窗口级角色（`chrome`：侧栏与标题栏带，下面没有应用页面内容）。",
    "",
    table(
      "平台",
      [
        { name: "view", cells: ["native", "native", "css", "opaque", "opaque", "css"] },
        { name: "view (窗口级)", cells: ["native", "native", "opaque", "opaque", "opaque", "css"] },
        { name: "popup", cells: ["css", "native", "native", "opaque", "opaque", "css"] },
        { name: "slot", cells: ["native", "opaque", "opaque", "opaque", "opaque", "css"] },
      ],
      HOSTS,
    ),
    "",
    'macOS 的 `chrome` 用 `sidebar` 且 `blending: "behindWindow"`（侧栏与标题栏带）；macOS 的 `popup` 与 Windows 的 `popup` 也走原生：前者 `popupMacos.backdrop { material, blending: "behindWindow", state: "active" }`（浮层不是 key window），后者 `popupWindows.backdrop { material: "blur" }`（Acrylic）。Windows 盖在应用内容上的 `view` 走 `css` 模糊；窗口级 `chrome` 下面没有内容可模糊，走 `opaque`。',
    "",
    '弹层统一经 `packages/ui/lib/surface.tsx` 的 `popupMaterial(role)` 取 `{ popupMacos?, popupWindows?, style }`（`style` 是 `materialStyle`，宿主用 `control("popup").corner` 画圆角）；真实视图宿主经 `SurfaceFrame` / `ThemedSurface` / `hostMaterial(look)` 取 `materialStyle` 与平台 props，只接样式的调用点取 `surface(role).style`（自带独立底色）。',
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
