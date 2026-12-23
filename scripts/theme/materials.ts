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

import { materials, type MaterialName } from "../../packages/theme/materials";
import {
  LAYERS,
  macosMaterial,
  materialMode,
  PART_MATERIALS,
  type Layer,
} from "../../packages/theme/runtime/layers";
import { type MaterialMatrix, materialMatrix } from "./materials-matrix";

const ROOT = path.resolve(import.meta.dir, "../..");

/** The page this script writes, relative to the repo root. */
export const PAGE = "docs/theme-materials.md";

const INTRO = `# 每套主题的材质

> 本页由 \`bun run docs:materials\` 生成，请勿手改：修改 \`packages/theme/themes/\` 源码或生成器 \`scripts/theme/materials.ts\` 后重新生成。\`bun run check:theme\` 会校验一致性。

本页列出内置材质、它们的平台参数，以及五套主题的每个表面角色（\`surfaces\`）选了哪个材质。材质表的约定、主题覆盖、降级阶梯与平台落点见 [\`theme.md\`](theme.md#材质)。

- **材质表**：\`packages/theme/materials.ts\` 的 \`materials\` 是唯一来源；主题与角色只写材质名，主题可在 \`materials\` 里按名字覆盖少量字段。
- **两值折叠**：\`a / b\` 表示浅色与深色取值不同；一致时仅写一项。
- **—**：表面不透明，或该材质没有这项参数。
- **系统材质**：材质只描述 NSH 提供的系统材质；原生与系统玻璃路径不铺填充（显式 \`tint\` 按它自己的 alpha 铺底；Windows 原生弹层把 \`tint\` 叠在角色填充上再乘 \`windows.opacity\`）。系统材质画不了时直接用对应的 surface，结果与 role 写 \`material: null\` 相同。
- **可读性**：有 tint 的材质把该 tint 叠在 glass role 的 background 上，角色墨色与 \`muted-foreground\` 都必须 ≥ 4.5。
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

/** How a material draws on every platform for each layer (`materialMode` in `runtime/layers.ts`). */
const PLATFORMS = [
  { id: "ios", label: "iOS", version: "26.0" },
  { id: "macos", label: "macOS", version: "26.0" },
  { id: "windows", label: "Windows", version: "11" },
  { id: "android", label: "Android", version: "33" },
  { id: "linux", label: "Linux", version: "1" },
  { id: "web", label: "Web", version: "1" },
] as const;

const LAYER_SPEC = materials.regular;

/** What each built-in material is for. */
const PURPOSE: Record<MaterialName, string> = {
  clear: "最薄、最透的常规材质，用于工具栏与小面积浮层",
  regular: "默认材质，用于大多数弹层、菜单与侧栏表面",
  thick: "最厚的常规材质，用于 modal 与需要强遮挡的大面板",
  glass: "系统玻璃，用于贴边工具条与高亮层",
  "glass-clear": "清透系统玻璃，用于高亮与装饰层",
  "glass-tinted": "带主题 card 着色的系统玻璃，用于带品牌色调的浮层",
  "glass-frosted": "强遮挡系统玻璃，用于内容密集的低透光浮层",
  "glass-bar": "工具栏/导航条系统玻璃，用于贴边条带",
};

/** The macOS backdrop a layer draws natively (desktop host), with its blending and active state. */
function backdropCell(layer: Layer): string {
  const backdrop = macosMaterial(layer, LAYERS[layer].host.desktop, false, materials.regular);
  if (backdrop === null) return layer === "sticky" ? "无" : "无材质";
  const state = "state" in backdrop ? "，state active" : "";
  return `${backdrop.material}，${backdrop.blending}${state}`;
}

const fold = (light: unknown, dark: unknown): string =>
  String(light) === String(dark) ? String(light) : `${String(light)} / ${String(dark)}`;

const scalar = (value: unknown): string =>
  typeof value === "string" || typeof value === "number" ? String(value) : JSON.stringify(value);

function tintText(expr: unknown): string {
  if (typeof expr === "string") return expr;
  if (typeof expr !== "object" || expr === null) return "—";
  if ("color" in expr) {
    const e = expr as { color: unknown; alpha?: unknown };
    return e.alpha === undefined ? scalar(e.color) : `${scalar(e.color)} @ ${scalar(e.alpha)}`;
  }
  if ("tint" in expr) {
    const e = expr as { tint: unknown; alpha?: unknown };
    return e.alpha === undefined ? scalar(e.tint) : `${scalar(e.tint)} @ ${scalar(e.alpha)}`;
  }
  return JSON.stringify(expr);
}

function tintCell(material: { readonly tint?: unknown }): string {
  const tint = material.tint;
  if (tint === undefined) return "—";
  if (typeof tint === "object" && tint !== null && "light" in tint && "dark" in tint) {
    const mode = tint as { light: unknown; dark: unknown };
    return fold(tintText(mode.light), tintText(mode.dark));
  }
  return tintText(tint);
}

export function renderPage(matrix: MaterialMatrix = materialMatrix()): string {
  const names = Object.keys(materials) as MaterialName[];
  const builtIns = names.map((name) => {
    const material = materials[name];
    return {
      name,
      cells: [
        PURPOSE[name],
        material.glass ?? "—",
        material.ios,
        material.macos ?? "按层级",
        fold(material.windows.opacity.light, material.windows.opacity.dark),
        tintCell(material),
      ],
    };
  });
  return [
    INTRO,
    "## 1 表面角色",
    "",
    table("角色", matrix.surfaces, matrix.themes),
    "",
    "## 2 内置材质",
    "",
    table("材质", builtIns, [
      { label: "用途" },
      { label: "glass" },
      { label: "ios" },
      { label: "macOS" },
      { label: "windows opacity" },
      { label: "tint" },
    ]),
    "",
    "## 3 层级 × 平台",
    "",
    "`materialMode(platformOs, version, place, nested = false, spec = null, options?)` 逐级往下决定材质怎么画：`window` 窗口材质，`glass` 系统玻璃，`native` 原生材质，`opaque` 只画不透明底色；画不了就直接用对应的 surface。`place` 是 8 个堆叠层级 `Layer`；层级的 host、`windowLevel` 与是否允许系统玻璃都由 `LAYERS[place]` 推出（系统玻璃只给 `chrome` 与 `dock` 层，即角色 `chrome` / `glass`，平台支持 iOS/macOS 26+、Android 13+）。嵌套在另一层材质里、终端、Android、Windows 的视图与窗口级层级、Linux、Web 与 iOS 的 popup 宿主永远是 `opaque`；`windowLevel` 为真表示窗口级层级（`chrome`：侧栏与标题栏带，下面没有应用页面内容）。",
    "",
    table(
      "层级",
      (Object.keys(LAYERS) as Layer[]).map((layer) => ({
        name: layer,
        cells: [
          ...PLATFORMS.map((platform) =>
            materialMode(platform.id, platform.version, layer, false, LAYER_SPEC),
          ),
          backdropCell(layer),
        ],
      })),
      [...PLATFORMS, { label: "macOS backdrop material" }],
    ),
    "",
    '表里的档位使用 `regular` 材质与现代平台版本（iOS 26、macOS 26、Windows 11、Android 13+、Linux/Web），按指针输入计算；触屏上 `popover` 与 `tooltip` 的 host 是 `view`（iOS 为 `native`，Windows 为 `opaque`），`popover` 的角色变成 `modal`。macOS 的 `chrome` 用 `sidebar` 且 `blending: "behindWindow"`；`popover` 桌面用 `menu`、触屏走 `modal` 的 `popover`（`withinWindow`）；`tooltip` 桌面用 `toolTip`（`behindWindow`），触屏走 `view` 的 `withinWindow`。`popup` 宿主用 `behindWindow` 并加 `state: "active"`（浮层不是 key window），其余视图用 `withinWindow`；Windows 的 `popup` 用 `popupWindows.backdrop { material: "blur" }`（Acrylic）；Windows 的 `view` 与窗口级 `chrome` 走 `opaque`。iOS 的 `backdropMaterial` 固定配 `blur(30px)` 的 `backdropFilter`。',
    "",
    '弹层统一经 `packages/ui/lib/layer.tsx` 的 `popupHost(resolveSurface({ layer, host: "popup" }))` 取 `{ popupMacos?, popupWindows?, style }`（`style` 是 `materialStyle`，宿主用 `control("popup").corner` 画圆角）；真实视图宿主经 `resolveSurface({ layer })` 配 `SurfaceFrame` 或直接展开 `platformProps` / `materialStyle` 取平台 props 与材质样式；只接样式的调用点取 `resolveSurface({ layer }).style`（自带独立底色）。',
    "",
    "## 4 部件（part）",
    "",
    "`resolveSurface` 可为 `chrome` / `popover` / `modal` 指定 `part`（缺省 `chrome: sidebar`、`popover: menu`、`modal: dialog`）；`part` 只决定 macOS 材质名与 Windows 画法，不加主题角色。`header` 永不取窗口材质或系统玻璃；触屏 `popover` 仍走 `modal` 的材质。",
    "",
    table(
      "part",
      Object.entries(PART_MATERIALS).flatMap(([layer, parts]) =>
        Object.entries(parts).map(([part, material]) => ({
          name: `${layer}.${part}`,
          cells: [material.macos, material.windows],
        })),
      ),
      [{ label: "macOS 材质" }, { label: "Windows 画法" }],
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
