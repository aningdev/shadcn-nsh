/**
 * The values the five core themes resolve to, as a page: `docs/theme-values.md`.
 *
 *   bun run docs:semantics           # write the page
 *   bun run docs:semantics --check   # exit 1 when the page is stale
 *
 * Reads the compiled themes directly from `packages/theme/themes` (`docs/theme.md`):
 * 1. colours   (`theme.json` `cssVars`)
 * 2. shape     (`tokens.radius`)
 * 3. typography (`metrics.typography`)
 * 4. metrics   (`metrics` dimensions, split by pointer/touch)
 * 5. feedback  (`feedback` hover/press/focus/disabled/passive)
 * 6. motion    (`motion` timings, spring, and presets)
 * 7. surfaces  (7 surface roles, light/dark folded)
 * 8. elevation (`elevation` shadow scales, light/dark folded)
 * 9. controls  (the control slots and the 2 control faces)
 */
import fs from "node:fs";
import path from "node:path";

import type { AppTheme, SurfaceSpec } from "../../packages/theme/spec";
import { CORE_THEMES } from "../../packages/theme/themes";

const ROOT = path.resolve(import.meta.dir, "../..");

/** The page this script writes, relative to the repo root. */
export const PAGE = "docs/theme-values.md";

/** A field no theme states, and the placeholder a table writes for it. */
export const MISSING = "—";

/** The core themes, in column order. A style preset is not in the table: its README has its values. */
export const COLUMNS = [
  { id: "nsh-gallery", label: "NSH Gallery" },
  { id: "shadcn", label: "shadcn/ui" },
  { id: "apple", label: "Apple" },
  { id: "material", label: "Material" },
  { id: "winui", label: "WinUI" },
] as const;

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Theme view consumed by `renderPage`. */
export interface Theme {
  id: string;
  label: string;
  colours: Json;
  spec: AppTheme["spec"];
}

const COLOUR = /^(?:oklch|rgba?|hsla?|hwb|lab|lch|color)\(|^#|^var\(--/;

export function isColour(value: unknown): value is string {
  return typeof value === "string" && COLOUR.test(value);
}

/** A value as a cell: numbers and booleans verbatim, strings in code spans, null/undefined as `—`. */
export function format(value: unknown): string {
  if (value === null || value === undefined) return MISSING;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (typeof value === "string") return code(value);
  if (isObject(value)) {
    if (
      "color" in value &&
      typeof value.color === "string" &&
      Object.keys(value).every((k) => k === "color" || k === "alpha")
    ) {
      return code(
        "alpha" in value && value.alpha !== undefined
          ? `${value.color}/${Math.round(Number(value.alpha) * 100)}`
          : value.color,
      );
    }
    if ("tint" in value && typeof value.tint === "string") {
      return code(
        "alpha" in value && value.alpha !== undefined
          ? `tint(${value.tint},${Math.round(Number(value.alpha) * 100)}%)`
          : `tint(${value.tint})`,
      );
    }
  }
  return code(JSON.stringify(value));
}

const code = (text: string) => `\`${text.replaceAll("|", "\\|")}\``;

/** Fold two values into one cell (`a` if equal, `a / b` if different). */
export function fold(a: unknown, b: unknown): string {
  if (a === undefined) return b === undefined ? MISSING : format(b);
  if (b === undefined) return format(a);
  return JSON.stringify(a) === JSON.stringify(b) ? format(a) : `${format(a)} / ${format(b)}`;
}

const union = (a: readonly string[], b: readonly string[]): string[] => [...new Set([...a, ...b])];
const keysOf = (a: Json, b: Json): string[] => union(Object.keys(a), Object.keys(b));

type Cells = Map<string, string>;

/** Read the five themes from `CORE_THEMES`. */
export function readThemes(): Theme[] {
  return COLUMNS.map(({ id, label }) => {
    const found = CORE_THEMES.find((t) => t.id === id);
    if (!found) throw new Error(`docs:semantics: missing theme ${id}`);
    return {
      id,
      label,
      colours: found.theme.cssVars as unknown as Json,
      spec: found.spec,
    };
  });
}

/** Colour roles in `theme.json` `cssVars`. */
export function colourCells(theme: Theme): Cells {
  const vars = theme.colours;
  const light = isObject(vars.light) ? vars.light : {};
  const dark = isObject(vars.dark) ? vars.dark : {};
  const shared = isObject(vars.theme) ? vars.theme : {};
  const cells: Cells = new Map();
  for (const role of union(Object.keys(light), Object.keys(dark))) {
    cells.set(role, fold(light[role], dark[role]));
  }
  for (const [name, value] of Object.entries(shared)) {
    if (isColour(value)) cells.set(name, fold(value, value));
  }
  return cells;
}

const isExprLeaf = (value: unknown): boolean =>
  isObject(value) &&
  (("color" in value &&
    typeof value.color === "string" &&
    Object.keys(value).every((k) => k === "color" || k === "alpha")) ||
    ("tint" in value && typeof value.tint === "string") ||
    ("surface" in value && typeof value.surface === "string" && Object.keys(value).length === 1) ||
    ("face" in value &&
      (value.face === "primary" || value.face === "raised") &&
      Object.keys(value).length === 1));

const isModePair = (value: unknown): value is { light: unknown; dark: unknown } =>
  isObject(value) && "light" in value && "dark" in value && Object.keys(value).length === 2;

const isSurfaceSpec = (value: unknown): value is SurfaceSpec =>
  isObject(value) &&
  // A control slot group states a face and an edge, which no surface does: `checked: { face, edge, gradient }`
  // is a slot group, and its `gradient` alone would read as a surface's.
  !("face" in value) &&
  !("edge" in value) &&
  !("ink" in value) &&
  !("light" in value && Object.keys(value).length === 2 && "dark" in value) &&
  ("background" in value ||
    "foreground" in value ||
    "gradient" in value ||
    "border" in value ||
    "borderTop" in value ||
    "borderBottom" in value ||
    "shadow" in value ||
    "material" in value ||
    "intensity" in value ||
    "elevation" in value ||
    ("light" in value && isObject(value.light)) ||
    ("dark" in value && isObject(value.dark)));

function resolveSurfaceSide(spec: SurfaceSpec, mode: "light" | "dark"): Json {
  const out: Json = {};
  for (const [k, v] of Object.entries(spec)) {
    if (k === "light" || k === "dark") continue;
    out[k] = v;
  }
  const override = spec[mode];
  if (isObject(override)) {
    for (const [k, v] of Object.entries(override)) {
      if (v !== undefined) out[k] = v;
    }
  }
  return out;
}

/** Walk a part of a spec, folding `{ pointer, touch }`, `{ light, dark }`, and `SurfaceSpec`. */
export function walkCells(node: unknown, prefix: string, cells: Cells = new Map()): Cells {
  if (isObject(node)) {
    const faceField = /(?:^|\.)(?:face|edge|shade|[A-Za-z]+Face)$/.test(prefix);
    if (isExprLeaf(node) && (!("face" in node) || faceField)) {
      cells.set(prefix, format(node));
      return cells;
    }
    if ("pointer" in node && "touch" in node && Object.keys(node).length === 2) {
      foldTier(node, prefix, cells);
      return cells;
    }
    if (isModePair(node)) {
      pair(node.light, node.dark, prefix, cells);
      return cells;
    }
    if (isSurfaceSpec(node)) {
      const light = resolveSurfaceSide(node, "light");
      const dark = resolveSurfaceSide(node, "dark");
      for (const field of keysOf(light, dark)) {
        cells.set(`${prefix}.${field}`, fold(light[field], dark[field]));
      }
      return cells;
    }
    for (const [key, child] of Object.entries(node)) {
      if (child !== undefined) walkCells(child, `${prefix}.${key}`, cells);
    }
    return cells;
  }
  cells.set(prefix, format(node));
  return cells;
}

function foldTier(tier: Json, at: string, cells: Cells): void {
  const { pointer, touch } = tier;
  if (isObject(pointer) && isObject(touch)) {
    for (const key of keysOf(pointer, touch)) {
      cells.set(`${at}.${key}`, fold(pointer[key], touch[key]));
    }
    return;
  }
  cells.set(at, fold(pointer, touch));
}

function pair(a: unknown, b: unknown, at: string, cells: Cells): void {
  if ((isObject(a) && !isExprLeaf(a)) || (isObject(b) && !isExprLeaf(b))) {
    const left = isObject(a) ? a : {};
    const right = isObject(b) ? b : {};
    for (const key of keysOf(left, right)) pair(left[key], right[key], `${at}.${key}`, cells);
    return;
  }
  if (a === undefined && b === undefined) return;
  cells.set(at, fold(a, b));
}

export function surfaceCells(theme: Theme): Cells {
  const cells: Cells = new Map();
  for (const [role, spec] of Object.entries(theme.spec.surfaces)) {
    walkCells(spec, `surfaces.${role}`, cells);
  }
  return cells;
}

export function elevationCells(theme: Theme): Cells {
  const cells: Cells = new Map();
  pair(theme.spec.elevation.light, theme.spec.elevation.dark, "elevation", cells);
  return cells;
}

export function metricsCells(theme: Theme): Cells {
  const cells: Cells = new Map();
  const { typography: _typography, ...rest } = theme.spec.metrics;
  walkCells(rest, "metrics", cells);
  return cells;
}

export interface Section {
  id: string;
  title?: string;
  field: string;
  note: string;
  rows: (theme: Theme) => Cells;
}

export const SECTIONS: Section[] = [
  {
    id: "colours",
    title: "颜色角色（`theme.json`）",
    field: "角色",
    note: "`theme.json` 的 `cssVars`：29 个亮暗角色（19 个调色板键、编译派生的 `primary-line`、4 个配对前景、5 个图表系列）与 1 个外观无关角色（`scrim`）。`primary` 是主操作的填充；`primary-ink` 是强调色的墨色（链接、强调文字），未设时等于 `primary`；`primary-line` 是强调色的线与标记（字段获焦边、caret、指示条、勾），由编译器派生：`primary` 对页面、卡片与浮层都达到 `3:1` 时就是它，否则取 `primary-ink`。",
    rows: colourCells,
  },
  {
    id: "shape",
    field: "字段",
    note: "圆角刻度与圆角曲率（`continuous` 或 `circular`）。",
    rows: (t) => walkCells(t.spec.tokens.radius, "shape"),
  },
  {
    id: "typography",
    field: "字段",
    note: "8 个字阶角色的字重与字距（字号与行高共享于 `SHARED_TYPE_SCALE`）。",
    rows: (t) => walkCells(t.spec.metrics.typography, "typography"),
  },
  {
    id: "metrics",
    field: "字段",
    note: "指针（左）与触屏（右）两档的尺寸、密度、命中范围、图标与线宽。线宽是主题写的点值：运行时不足 1 点取一个设备像素（`1 / pixelRatio()`），1 点及以上取整到设备像素。",
    rows: metricsCells,
  },
  {
    id: "feedback",
    field: "字段",
    note: "统一的交互反馈原语：hover、press、focus、disabled、passive。",
    rows: (t) => walkCells(t.spec.feedback, "feedback"),
  },
  {
    id: "motion",
    field: "字段",
    note: "过渡时长与缓动、默认弹簧与 snappy / smooth / bouncy 分档，以及入场、指示器、展开和按压预设。",
    rows: (t) => walkCells(t.spec.motion, "motion"),
  },
  {
    id: "surfaces",
    field: "字段",
    note: "7 个纯结构表面角色（`card`、`chrome`、`inset`、`overlay`、`modal`、`hint`、`dock`），亮暗差异折在一格。主色面与凸起控件面归在 `controls.face`。",
    rows: surfaceCells,
  },
  {
    id: "elevation",
    field: "字段",
    note: "亮暗两套投影刻度与硬边高光。",
    rows: elevationCells,
  },
  {
    id: "controls",
    field: "字段",
    note: "19 个控件组的稀疏配方，没有布尔特征开关；零星保留项通过数值退化实现（如 `switch.thumb.on`）。滑杆与进度条共读 `track`（面、阴影、边），单选框、进度点与滑杆手柄共读 `dot`（外围环与状态环宽，内点由容器减两倍环宽得出）。`face.primary` 是主色控件面，`face.raised` 是凸起控件面，二者的层级、边框与投影与表面角色同构。",
    rows: (t) => walkCells(t.spec.controls, "controls"),
  },
];

const DESCRIPTIONS: Record<string, string> = {
  // theme.json 29 per-mode colour roles
  background: "页面画布的底",
  card: "卡片与面板的底",
  popover: "浮层与菜单的底",
  muted: "弱化容器的底与浅底",
  foreground: "页面与各类面上的默认正文及图标墨色",
  "muted-foreground": "次要文字与图标",
  primary: "主操作与强调色的填充",
  "primary-foreground": "主操作填充上的字与图标",
  "primary-ink": "强调色的墨色：链接、强调文字与随文字的图标（缺省 `primary`）",
  "primary-line":
    "强调色的线与标记：字段获焦边、caret、指示条、勾（派生：`primary` 达到 3:1 时取它，否则 `primary-ink`）",
  secondary: "次操作控件的填充",
  accent: "悬停与选中项的浅高亮底",
  border: "容器与控件的常规发丝线",
  line: "井内与内容区的分隔发丝线",
  input: "表单字段与控件边的线",
  ring: "焦点环的线",
  info: "提示状态的语义色",
  success: "成功与增长（上涨）的语义色",
  warning: "警告状态的语义色",
  destructive: "危险操作与错误的语义色",
  "card-foreground": "卡片与面板底上的字与图标（缺省同 `foreground`）",
  "popover-foreground": "浮层与菜单底上的字与图标（缺省同 `foreground`）",
  "secondary-foreground": "次操作填充上的字与图标（缺省同 `foreground`）",
  "accent-foreground": "悬停与选中浅底上的字与图标（缺省同 `foreground`）",
  "chart-1": "图表第 1 系列（缺省 `primary`）",
  "chart-2": "图表第 2 系列（缺省 `info`）",
  "chart-3": "图表第 3 系列（缺省 `success`）",
  "chart-4": "图表第 4 系列（缺省 `warning`）",
  "chart-5": "图表第 5 系列（缺省 `destructive`）",
  scrim: "模态与抽屉背后的遮罩",

  // shape
  "shape.control": "常规控件圆角",
  "shape.container": "卡片与面板容器圆角",
  "shape.modal": "浮层与模态框圆角",
  "shape.curve": "圆角曲率：连续曲线（Apple）还是圆弧",

  // metrics
  "metrics.height.sm": "小档控件高度",
  "metrics.height.md": "中档控件高度",
  "metrics.height.lg": "大档控件与行高",
  "metrics.icon.sm": "小档图标尺寸",
  "metrics.icon.md": "中档图标尺寸",
  "metrics.icon.lg": "大档图标尺寸",
  "metrics.density.pad": "页面内边距",
  "metrics.density.gap": "页面区块间距",
  "metrics.control.padding": "控件水平内边距",
  "metrics.control.gap": "控件内图标与文字间距",
  "metrics.item.inset": "列表选中行相对容器边的缩进",
  "metrics.item.pad": "列表行内边距",
  "metrics.item.bleed": "列表首行之上与末行之下留白",
  "metrics.hit": "触控目标最小边长（0 表示不补范围）",
  "metrics.stroke.hairline": "发丝线宽（点，不足 1 点即一个设备像素）",
  "metrics.stroke.control": "控件描边线宽",

  // feedback
  "feedback.hover.overlay": "悬停状态的墨色叠层透明度（0 不叠层）",
  "feedback.hover.fill": "通用悬停底色",
  "feedback.hover.faceOpacity": "填充控件在指针下时的不透明度；写了 `primary.face` 时不读",
  "feedback.hover.primary.face": "主色面悬停时换的底色；none 沿用自身底色，按 `faceOpacity` 淡化",
  "feedback.hover.destructiveTint": "破坏性裸控件在指针下的蒙色浓度",
  "feedback.hover.grow": "指针下的放大倍数（1 不放大）",
  "feedback.press.scale": "按下缩放倍数（1 不缩放）",
  "feedback.press.compactScale": "紧凑控件（图标按钮、选择框）的按下缩放倍数",
  "feedback.press.tint": "无自身表面的控件按下时的墨色蒙层浓度",
  "feedback.press.destructiveTint": "破坏性控件按下时的蒙色浓度",
  "feedback.press.translateX": "按下水平位移（pt）",
  "feedback.press.translateY": "按下垂直位移（pt）",
  "feedback.press.stretch":
    "鼠标按下拖动时沿方向的最大拉伸比例（0 不拉伸；触摸与键盘只取按下深度）",
  "feedback.press.follow": "鼠标按下时可朝指针移动的距离（pt，0 不动）",
  "feedback.press.overlay": "按下状态的墨色叠层透明度",
  "feedback.press.primary.opacity": "主色面按下时的不透明度",
  "feedback.press.primary.face": "主色面按下时换的底色",
  "feedback.press.primary.ink": "主色面按下时换的前景色",
  "feedback.press.primary.shadow": "主色面按下时的阴影；缺省沿用静止阴影",
  "feedback.focus.style": "焦点环画法：halo / outline / double",
  "feedback.focus.width": "焦点环线宽",
  "feedback.focus.offset": "焦点环外扩偏移",
  "feedback.focus.haloOpacity": "halo 焦点环的透明度（0..1）",
  "feedback.focus.innerColor": "double 焦点环的内分隔线颜色",
  "feedback.disabled.contentOpacity": "禁用态内容透明度",
  "feedback.disabled.triggerOpacity": "禁用且自身是触发器的行（子菜单）的透明度",
  "feedback.disabled.replaceFace": "禁用时是否整面替换为 disabled.surface",
  "feedback.passive.restOpacity": "非交互指示器（如滚动条滑块）静止透明度",
  "feedback.passive.pressedOpacity": "非交互指示器按下透明度",
  "feedback.passive.valueOpacity": "只读数值文字的透明度",

  // motion
  "motion.spring.stiffness": "物理弹性刚度",
  "motion.spring.damping": "物理弹性阻尼",
  "motion.spring.mass": "物理弹性质量",
  "motion.springs.snappy.stiffness": "灵敏弹簧刚度",
  "motion.springs.snappy.damping": "灵敏弹簧阻尼",
  "motion.springs.snappy.mass": "灵敏弹簧质量",
  "motion.springs.smooth.stiffness": "顺滑弹簧刚度",
  "motion.springs.smooth.damping": "顺滑弹簧阻尼",
  "motion.springs.smooth.mass": "顺滑弹簧质量",
  "motion.springs.bouncy.stiffness": "回弹弹簧刚度",
  "motion.springs.bouncy.damping": "回弹弹簧阻尼",
  "motion.springs.bouncy.mass": "回弹弹簧质量",
  "motion.presets.popoverEnter.fromScale": "弹出层入场初始缩放",
  "motion.presets.popoverEnter.fromY": "弹出层入场初始 Y 偏移",
  "motion.presets.popoverEnter.timing": "弹出层入场使用的时序档位",
  "motion.presets.popoverEnter.spring":
    "弹出层入场弹簧：true 用默认弹簧，或 snappy / smooth / bouncy",
  "motion.presets.dialogEnter.fromScale": "对话框入场初始缩放",
  "motion.presets.dialogEnter.fromY": "对话框入场初始 Y 偏移",
  "motion.presets.dialogEnter.timing": "对话框入场使用的时序档位",
  "motion.presets.dialogEnter.spring":
    "对话框入场弹簧：true 用默认弹簧，或 snappy / smooth / bouncy",
  "motion.presets.indicatorGlide.timing": "指示器/滑块滑动使用的时序档位",
  "motion.presets.indicatorGlide.spring":
    "指示器滑动弹簧：true 用默认弹簧，或 snappy / smooth / bouncy",
  "motion.presets.reveal.spring": "展开面板的弹簧：true 用默认弹簧，或 snappy / smooth / bouncy",
  "motion.presets.press.timing": "按压下沉使用的 CSS 时序（缺省跟随 motion.fast）",
  "motion.presets.press.timing.duration": "按压下沉的时长（ms）",
  "motion.presets.press.timing.easing": "按压下沉的缓动曲线",
  "motion.presets.press.spring": "按压过渡的弹簧：true 用默认弹簧，或 snappy / smooth / bouncy",
  "motion.presets.spin.duration": "加载旋转循环时长（ms）",
  "motion.presets.spin.easing": "加载旋转循环缓动曲线",
  "motion.presets.pulse.duration": "脉冲循环时长（ms）",
  "motion.presets.pulse.easing": "脉冲循环缓动曲线",
  "motion.presets.sweep.duration": "不确定进度条扫动周期（ms）",
  "motion.presets.sweep.easing": "不确定进度条扫动缓动曲线",
  "motion.presets.shake.duration": "拒绝抖动时长（ms）",
  "motion.presets.shake.easing": "拒绝抖动缓动曲线",
  "motion.presets.themeSwitch.kind": "运行时切换主题的屏幕过渡方式",
  "motion.presets.themeSwitch.duration": "运行时切换主题过渡时长",

  // elevation
  "elevation.sm": "控件投影",
  "elevation.md": "卡片投影",
  "elevation.lg": "浮层投影",
  "elevation.xl": "模态框投影",
  "elevation.inset": "凹槽内阴影",
  "elevation.edgeSurface": "凸起表面的高光硬边",
  "elevation.edgeAccent": "强调面的高光与投影边",
  "elevation.edgeSurface.pointer": "指针端凸起表面的高光硬边",
  "elevation.edgeSurface.touch": "触屏端凸起表面的高光硬边",
  "elevation.edgeAccent.pointer": "指针端强调面的高光与投影边",
  "elevation.edgeAccent.touch": "触屏端强调面的高光与投影边",

  // controls
  "controls.button.corner.sm": "小号按钮圆角策略",
  "controls.button.corner.md": "中号按钮圆角策略",
  "controls.button.corner.lg": "大号按钮圆角策略",
  "controls.button.pressed.face": "选中按钮的底面",
  "controls.button.pressed.ink": "选中按钮的前景色",
  "controls.button.tinted.face": "着色开关选中时的底色",
  "controls.button.tinted.edge": "着色开关选中时的描边",
  "controls.button.secondary.face":
    "次要按钮的底面；颜色是平的填充，{ face: raised } 是带边与投影的凸起面",
  "controls.button.secondary.hover":
    "次要按钮悬停时的底面；none 走 feedback 的状态层（凸起面走 feedback.hover.surface）",
  "controls.button.secondary.press":
    "次要按钮按下时的底面；none 走 feedback 的状态层（凸起面走 feedback.press.surface）",
  "controls.button.outline.face": "描边按钮的浅底；none 为无底",
  "controls.button.outline.edge": "描边按钮的边；所有主题都有",
  "controls.button.outline.hover": "描边按钮悬停时的底；none 走 feedback 的状态层",
  "controls.button.outline.press": "描边按钮按下时的底；none 走 feedback 的状态层",
  "controls.button.outline.shade": "描边按钮的投影；none 为平的",
  "controls.button.outline.pressShade": "描边按钮按下时的投影；缺省沿用静止投影",
  "controls.button.destructive.edge": "危险按钮的边",
  "controls.button.shade": "按钮使用的表面角色",
  "controls.badge.corner": "徽章圆角策略",
  "controls.badge.field.corner": "字段内徽章（组合框已选值）的圆角策略",
  "controls.badge.field.face": "字段内徽章的底色；none 为空底",
  "controls.badge.field.edge": "字段内徽章的描边色；none 无描边",
  "controls.field.face": "输入框底色",
  "controls.field.soft.face": "`soft` 变体的静止底色（不画静止边）",
  "controls.field.soft.hover": "`soft` 变体悬停时的底色；none 沿用静止底色",
  "controls.field.hover.face": "指针悬停时输入框底色；none 沿用静止底色",
  "controls.field.hover.edge": "指针悬停时输入框边框色；none 不描边",
  "controls.field.shade":
    "输入框静止时取阴影的表面角色，只取 boxShadow，底色仍是 face；none 无阴影",
  "controls.field.edge.sides": "输入框是否绘制左右与上边框",
  "controls.field.edge.color": "输入框四周边框色",
  "controls.field.edge.bottom": "输入框底边颜色",
  "controls.field.focus.line": "输入框获焦时是否加粗底线",
  "controls.field.focus.width": "输入框获焦线宽",
  "controls.field.focus.color":
    "输入框获焦的颜色：primary-line 与 caret 同色，ring 与控件焦点环同色；报错时恒为 destructive",
  "controls.field.focus.shape":
    "输入框获焦的画法：edge 为边加两道描边，ring 为主题焦点环，halo 为边加 width 宽的半透明光晕",
  "controls.field.focus.face": "输入框获焦时底色；none 沿用静止底色",
  "controls.choice.size": "选择控件命中或视觉方框外尺寸",
  "controls.choice.box": "选择控件框体尺寸",
  "controls.choice.corner": "复选框圆角策略",
  "controls.choice.cell": "网格单元选择（日历日期）的圆角策略；full 为圆",
  "controls.choice.face": "未选中选择框底色",
  "controls.choice.shade": "选择框表面角色",
  "controls.choice.edge.width": "选择框描边宽",
  "controls.choice.edge.color": "选择框默认描边色",
  "controls.choice.edge.disabled": "选择框禁用态描边色，`none` 表示禁用时无边",
  "controls.choice.checked.face": "复选框选中底面",
  "controls.choice.radio.checked.face": "单选框选中面",
  "controls.dot.inset": "单选框、进度点与滑杆手柄内点外围环的静止宽度；内点直径 = 容器 - 2 × 该值",
  "controls.dot.hover": "外围环悬停宽度（缺省与静止相同）",
  "controls.dot.pressed": "外围环按下宽度（缺省与静止相同）",
  "controls.dot.edge.width": "指示点内描边线宽",
  "controls.dot.edge.color": "指示点内描边色；none 无描边",
  "controls.dot.color": "滑杆手柄内点颜色；缺省时手柄是一整盘（无内点）",
  "controls.switch.corner": "开关轨道的圆角；`full` 是胶囊，0 是方形",
  "controls.switch.thumb.corner": "开关旋钮的圆角；`full` 是圆",
  "controls.switch.size": "默认开关轨道宽高 `[w, h]`",
  "controls.switch.trackOffFace": "开关关闭态轨道底色",
  "controls.switch.trackOffShade": "开关关闭态轨道取阴影的表面角色；none 为平的",
  "controls.switch.small.size": "小号开关轨道宽高 `[w, h]`",
  "controls.switch.small.thumb": "小号开关滑块尺寸",
  "controls.switch.edge.off": "开关关闭态边框宽",
  "controls.switch.edge.on": "开关打开态边框宽",
  "controls.switch.edge.color": "开关边框色",
  "controls.switch.thumb.size": "开关滑块常态尺寸",
  "controls.switch.thumb.on": "开关滑块打开态尺寸（`same` 表示不变，Material 为放大）",
  "controls.switch.thumb.press": "开关滑块按下态尺寸",
  "controls.switch.thumb.hover": "开关滑块悬停态尺寸（省略同常态，WinUI 为放大）",
  "controls.switch.thumb.pressOpacity":
    "开关滑块按下时的不透明度（Liquid Glass 抬起变透明；省略为 1）",
  "controls.switch.thumb.face": "开关滑块常态底色",
  "controls.switch.thumb.gradient": "开关滑块常态渐变",
  "controls.switch.thumb.edge": "开关滑块常态边色",
  "controls.switch.thumb.shadow": "开关滑块投影",
  "controls.switch.thumb.checked.face": "开关滑块打开态底色",
  "controls.switch.thumb.checked.edge": "开关滑块打开态边色",
  "controls.switch.thumb.checked.gradient": "开关滑块打开态渐变",
  "controls.slider.height": "滑杆轨道粗细",
  "controls.slider.band": "滑杆容器高度",
  "controls.slider.thumb.size": "滑杆手柄尺寸",
  "controls.slider.thumb.dragging": "滑杆手柄按下尺寸",
  "controls.slider.thumb.draggingOpacity": "滑杆手柄拖动时的不透明度（省略为 1）",
  "controls.slider.thumb.face": "滑杆手柄底色",
  "controls.slider.thumb.gradient": "滑杆手柄渐变",
  "controls.slider.thumb.edge": "滑杆手柄边色",
  "controls.slider.thumb.shadow": "滑杆手柄投影",
  "controls.progress.height": "进度条高度",
  "controls.progress.thinHeight": "卡片内容里的细进度条高度（toast）",
  "controls.progress.sweep": "不确定进度条扫动方式：单条或双条",
  "controls.scrollbar.thickness": "滚动条拇指粗细（指针 / 触屏）",
  "controls.track.corner": "轨道及其填充的圆角，至多一半高；`full` 是胶囊，0 是方形",
  "controls.slider.range":
    "滑杆进度段自己的平色，代替 `fill`；`transparent` 为不画，省略则与进度条同取 `fill`",
  "controls.slider.thumb.corner": "滑杆旋钮的圆角，至多一半短边；`full` 是圆",
  "controls.choice.checked.edge": "勾选后的边色；省略取勾选面自己的边",
  "controls.choice.checked.ink": "勾选标记的墨色；省略取主色控件面的墨",
  "controls.choice.radio.checked.edge": "单选框选中后的边色；省略取选中面自己的边",
  "controls.choice.radio.checked.ink": "单选框选中点的墨色；省略沿用 `dot.color` 或主色控件面的墨",
  "controls.track.face":
    '滑杆与进度条轨道未填的底色；`resolveSurface({ role: "inset" })` 为主题凹槽',
  "controls.track.shade": "轨道借用的表面角色阴影（none 无阴影）",
  "controls.track.edge.color": "轨道边色",
  "controls.track.edge.width": "轨道边宽",
  "controls.fill.gradient":
    "滑杆与进度条填充的底色/渐变；null 沿用主色控件面（`controlFace(primary)`）的渐变或纯色",
  "controls.fill.edge": "滑杆与进度条填充的描边色；none 不描边",
  "controls.fill.highlight": "滑杆与进度条填充的内高光阴影；none 无高光",
  "controls.spinner.trackOpacity": "环形加载器底环透明度",
  "controls.spinner.shape": "加载器形状：环、缺口弧或十二辐花瓣",
  "controls.popup.corner": "弹出层圆角策略",
  "controls.list.item.highlight": "列表临时高亮（键盘或指针）底色",
  "controls.list.item.selected": "列表持久选中项底色",
  "controls.list.item.selectedMaterial":
    "列表持久选中项材质：system 在 macOS 上让列表行与树行用系统选中材质代替选中底色；省略用选中底色",
  "controls.list.item.selectedHover": "列表选中项在指针下的底色",
  "controls.list.item.hover": "列表行指针悬停底色",
  "controls.list.item.selectedMark":
    "列表选中行标记形态：尾随对勾（check）或前置 3×16 强调竖条（pill）",
  "controls.list.item.selectedWeight": "列表选中行标题字重（缺省为行自身字重）",
  "controls.list.item.rowHeight.title": "列表单行行的最小高度（指针 / 触屏）",
  "controls.list.item.rowHeight.detail": "列表双行行的最小高度（指针 / 触屏）",
  "controls.list.option.highlight": "弹出选项与 Command 行聚焦高亮底色",
  "controls.list.option.selected": "弹出选项已选行底色，比高亮轻一档",
  "controls.list.option.ink": "弹出选项与 Command 当前行的墨色（标题、备注、图标、标记）",
  "controls.tabs.track.face": "标签栏轨道底色",
  "controls.tabs.track.edge.color": "标签栏轨道边色",
  "controls.tabs.track.edge.width": "标签栏轨道边宽",
  "controls.tabs.track.corner": "标签栏轨道圆角策略",
  "controls.tabs.track.shade": "标签栏轨道投影所借的表面角色（`none` 为无投影）",
  "controls.tabs.selectedWeight": "选中标签的文字字重（缺省为 `label` 字重）",
  "controls.tabs.indicator.background": "标签栏选中滑块底色",
  "controls.tabs.indicator.foreground": "标签栏选中滑块前景色",
  "controls.tabs.indicator.gradient": "标签栏选中滑块渐变",
  "controls.tabs.indicator.border": "标签栏选中滑块边色",
  "controls.tabs.indicator.borderTop": "标签栏选中滑块上边",
  "controls.tabs.indicator.borderBottom": "标签栏选中滑块下边",
  "controls.tabs.indicator.shadow": "标签栏选中滑块投影",
  "controls.tabs.indicator.elevation": "标签栏选中滑块的平台阴影高度（dp）",
  "controls.toolbar.track.face": "工具栏与 ToggleGroup 轨道底色（`none` 为无底色）",
  "controls.toolbar.track.edge.color": "工具栏与 ToggleGroup 轨道边色（`none` 为无边）",
  "controls.toolbar.track.edge.width": "工具栏与 ToggleGroup 轨道边宽",
  "controls.toolbar.track.corner": "工具栏与 ToggleGroup 轨道圆角策略",
  "controls.toolbar.track.shade": "工具栏与 ToggleGroup 轨道投影所借的表面角色（`none` 为无投影）",
  "controls.well.edge": "输入井（Well）边框色",
};

const NOUNS: Record<string, string> = {
  micro: "最小号说明（计数、轴标签）",
  caption: "小号说明",
  detail: "分组标题",
  body: "正文",
  label: "控件标签",
  title: "区块标题",
  headline: "页面标题",
  display: "大号标题",
  instant: "状态淡变",
  fast: "微交互",
  base: "日常反馈",
  slow: "大面过渡",
  slower: "大面与主题过渡",
  card: "卡片面",
  chrome: "窗口边框面",
  raised: "凸起控件面",
  inset: "凹槽井面",
  overlay: "菜单与浮层面",
  modal: "对话框与抽屉面",
  hint: "提示面",
  dock: "底栏面",
  primary: "主色填充面（含进度与选中填充）",
};

const FIELD_NOUNS: Record<string, Record<string, string>> = {
  typography: { fontWeight: "字重", letterSpacing: "字距" },
  motion: { duration: "时长（ms）", easing: "缓动曲线" },
  surfaces: {
    background: "底",
    foreground: "前景色",
    gradient: "渐变",
    border: "边",
    borderTop: "上边",
    borderBottom: "下边",
    shadow: "投影",
    material: "材质",
    intensity: "材质强度",
    sheen: "内高光",
    elevation: "平台阴影高度（dp）",
  },
};

const FEEDBACK_SURFACE_NOUNS: Record<string, string> = {
  hover: "悬停表面",
  press: "按下表面",
  disabled: "禁用表面",
};

/** Resolve Chinese description for a row path, throwing on unknown keys. */
export function meaning(at: string): string {
  const known = DESCRIPTIONS[at] ?? composed(at);
  if (known === undefined || known === "") {
    throw new Error(`docs:semantics: no description for \`${at}\`; add one to DESCRIPTIONS`);
  }
  return known;
}

function composed(at: string): string | undefined {
  const parts = at.split(".");
  const tail = parts.slice(-2);
  if (parts[0] === "controls" && tail[0] === "face" && tail[1] === "face") {
    return "控件底面（`primary` 主色面 / `raised` 凸起面）";
  }
  if (parts[0] === "controls" && tail[0] === "shade" && tail[1] === "face") {
    return "控件投影所借的控件面（`primary` / `raised`）";
  }
  if (parts[0] === "controls" && parts.at(-1) === "face") {
    return "控件引用的控件面（`primary` / `raised`）";
  }
  if (parts[0] === "controls" && parts[1] === "face" && parts.length === 4) {
    const owner = parts[2] === "primary" ? "主色控件面" : "凸起控件面";
    const leaf = FIELD_NOUNS.surfaces?.[parts[3]!];
    if (leaf) return `${owner}的${leaf}`;
  }
  if (parts[0] === "feedback" && parts[2] === "surface" && parts.length === 4) {
    const owner = FEEDBACK_SURFACE_NOUNS[parts[1]!];
    const leaf = FIELD_NOUNS.surfaces?.[parts[3]!];
    if (owner && leaf) return `${owner}的${leaf}`;
  }
  const [group, noun, field] = parts;
  if (group === undefined || noun === undefined || field === undefined || parts.length !== 3) {
    return undefined;
  }
  const owner = NOUNS[noun];
  const leaf = FIELD_NOUNS[group]?.[field];
  if (owner === undefined || leaf === undefined) return undefined;
  return `${owner}的${leaf}`;
}

const DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

/** A small count in Chinese numerals, so the intro follows the theme list instead of hardcoding it. */
export function chineseCount(count: number): string {
  if (!Number.isInteger(count) || count < 0) throw new Error(`docs:semantics: bad count ${count}`);
  if (count === 2) return "两";
  if (count < 10) return DIGITS[count]!;
  if (count < 100) {
    const tens = Math.floor(count / 10);
    const ones = count % 10;
    return `${tens === 1 ? "" : DIGITS[tens]}十${ones === 0 ? "" : DIGITS[ones]}`;
  }
  return String(count);
}

function intro(themes: Theme[]): string {
  const names = themes.map((theme) => theme.label).join("、");
  return `# 每套主题解析后的值

> 本页由 \`bun run docs:semantics\` 生成，请勿手改：修改 \`packages/theme/themes/\` 源码或生成器 \`scripts/theme/semantics.ts\` 后重新生成。\`bun run check:theme\` 会校验一致性。

本页列出${chineseCount(themes.length)}套主题（${names}）解析后的语义字段。架构与角色见 [\`theme.md\`](theme.md)，组件怎么读这些值见 [\`component-authoring.md\`](component-authoring.md)。

- **两值折叠**：\`a / b\` 表示两组取值不同（颜色与 \`surfaces\`/\`elevation\` 为 \`light / dark\`，\`metrics\` 为 \`pointer / touch\`）；一致时仅写一项。
- **缺省标记**：\`—\` 表示该字段未设置或为 \`null\`。
`;
}

export function renderPage(themes: Theme[] = readThemes()): string {
  const parts = [intro(themes)];
  SECTIONS.forEach((section, index) => {
    const perTheme = themes.map((theme) => section.rows(theme));
    const rows = merged(perTheme);
    parts.push(renderSection(section, index + 1, themes, rows));
  });
  return parts.join("\n");
}

function merged(perTheme: Cells[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  perTheme.forEach((cellsOfTheme, column) => {
    for (const [at, cell] of cellsOfTheme) {
      const row = out.get(at) ?? perTheme.map(() => MISSING);
      row[column] = cell;
      out.set(at, row);
    }
  });
  for (const [at, row] of out) if (row.every((cell) => cell === MISSING)) out.delete(at);
  return out;
}

function renderSection(
  section: Section,
  number: number,
  themes: Theme[],
  rows: Map<string, string[]>,
): string {
  const head = `| ${section.field} | 说明 | ${themes.map((theme) => theme.label).join(" | ")} |`;
  const rule = `| --- | --- | ${themes.map(() => "---").join(" | ")} |`;
  const body = [...rows].map(
    ([at, cells]) => `| ${code(at)} | ${meaning(at)} | ${cells.join(" | ")} |`,
  );
  return `## ${number} ${section.title ?? section.id}\n\n${section.note}\n\n${[head, rule, ...body].join("\n")}\n`;
}

export function rowCount(themes: Theme[] = readThemes()): number {
  return SECTIONS.reduce((total, section) => total + merged(themes.map(section.rows)).size, 0);
}

/** Verify `docs/theme-values.md` matches the rendered semantics table. */
export function checkSemantics(repoRoot = ROOT): { rowTotal: number; error: string | null } {
  const page = path.join(repoRoot, PAGE);
  const rendered = renderPage();
  const current = fs.existsSync(page) ? fs.readFileSync(page, "utf8") : "";
  const rowTotal = rowCount();
  if (current !== rendered) {
    return { rowTotal, error: `docs:semantics: ${PAGE} is stale; run \`bun run docs:semantics\`` };
  }
  return { rowTotal, error: null };
}

if (import.meta.main) {
  const page = path.join(ROOT, PAGE);
  if (process.argv.includes("--check")) {
    const { rowTotal, error } = checkSemantics(ROOT);
    if (error) {
      console.error(error);
      process.exit(1);
    }
    console.log(`docs:semantics: ${PAGE} is current (${rowTotal} rows).`);
  } else {
    fs.writeFileSync(page, renderPage());
    console.log(`docs:semantics: wrote ${PAGE} (${rowCount()} rows).`);
  }
}
