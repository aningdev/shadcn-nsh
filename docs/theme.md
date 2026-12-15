# 主题

Theme v7 的现行契约。三条主线：**材质**是一组通道（不是厂商种类），运行时只按通道分支；GPU 只画 CSS 画不出的两件事（边缘折射与颗粒）；一切环境差异（无 GPU、无法模糊、减弱动态、终端）由编译器按确定的档位回退，组件层不分支。实现细节（着色器参数、平台回退的取舍）写在 `packages/theme` 的代码注释里，本文只写契约。

真源是 `packages/theme/themes/<id>/index.ts`：`nsh-gallery` 写出完整的 `base` `ThemeSpec`；`shadcn`、`solid-glass`、`apple`、`material`、`winui` 用 `defineTheme({ extends: base })` 只写差异。`themes/native` 的 `nativeTheme()` 在 `platform.os` 为 `ios` / `macos` 时返回 Apple，`android` 返回 Material，`windows` 返回 WinUI 3，其余返回 NSH Gallery。

`bun run theme:build` 从解析后的 spec 单向导出三样东西。运行时只读 `theme.json` 与 TypeScript spec：

| 产物                       | 用途                                     |
| -------------------------- | ---------------------------------------- |
| `theme.json`               | NSH `setTheme` 与 Tailwind 读的 CSS 变量 |
| `{light,dark}.tokens.json` | W3C DTCG 2025.10 交换文件，运行时不读    |
| `DESIGN.md`                | 随 registry 分发的设计说明，生成，不手改 |

解析后的全表是 [`theme-values.md`](theme-values.md)（`bun run docs:semantics` 生成，不手改）。写一套新主题的轴与检查见 `.agents/skills/theme-designer/SKILL.md`。

## 垂直四层架构

```mermaid
flowchart TB
  subgraph L1 ["L1 范式组合层 · ThemeParadigm（8 个正交语义轴）"]
    direction LR
    P_Elev["elevation（几何高度）\nflat | hairline | soft-shadow"]
    P_Mat["material（角色 → 预设 ID 的映射）\nnone | { chrome, overlay, modal, glass, indicator }"]
    P_Phys["physics（物理性格）\nplain | droplet | smooth | settled"]
    P_Rest["shape · stroke · density · feedback · motion"]
  end

  subgraph L2 ["L2 语义规范层 · ThemeSpec"]
    direction LR
    S_Tok["tokens\n19 调色板键 + 派生前景与图表 + 圆角 + 字体"]
    S_Met["metrics & elevation\n双端尺寸刻度 + 投影表"]
    S_Surf["surfaces（9 个结构面）\n填充 + 材质通道 + texture"]
    S_Ctrl["controls（18 组槽位）\n支持 { surface } 引用材质"]
    S_Mot["feedback & motion\n光影动力学 + 弹簧 + 转场预设"]
  end

  subgraph L3 ["L3 响应式编译层 · Runtime Memo"]
    Epoch["epoch = selectedTheme × colorScheme × pixelRatio × shadersAvailable × reduceMotion（5 个信号）"]
    Compiler["compileSurfaceLayer()\n按当前档位产出 ViewStyle + platformProps + 着色器 uniforms"]
    Epoch --> Compiler
  end

  subgraph L4 ["L4 渲染原语与产物层"]
    direction LR
    Out_CSS["theme.json（L0 基线）\nCSS 变量"]
    Out_Space["SurfaceFrame\n材质与控件透镜唯一渲染器"]
    Out_Time["ThemeTransition\n全屏主题转场唯一渲染器"]
  end

  L1 -- "expandParadigm()" --> L2
  L2 -- "theme:build" --> Out_CSS
  L2 --> L3 --> Out_Space & Out_Time
```

| 层级                | 模块路径                                     | 职责边界                                                                                                                                                                                                                                |
| ------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **L0 基线输出层**   | `theme.json`                                 | 7 个共享变量与明暗各 28 个语义色（19 个调色板键、4 个配对前景、5 个图表系列），供 Tailwind 类名与纯 CSS 兜底消费                                                                                                                        |
| **L1 范式组合层**   | `packages/theme/paradigm.ts`                 | 8 个正交的创作轴：`elevation`（只管几何与投影）、`material`（角色到预设 ID 的映射，只管面）、`physics`（弹簧阻尼、按压形变、浮层入场，只管动）、`shape`、`stroke`、`density`、`feedback`、`motion`。展开后不留在解析后的 `ThemeSpec` 上 |
| **L2 语义规范层**   | `packages/theme/schema.ts`                   | 解析后的完整 `ThemeSpec`。`SurfaceLayer.material` 是预设 ID 或按通道覆写的 `MaterialSpec`（见下文「材质」）；静态肌理（`paper-grain`、`specular-rim`）在 `texture`，编译成 `grain` 与 `sheen` 通道                                      |
| **L3 响应式编译层** | `packages/theme/runtime/*`                   | `epoch` 订阅 `selectedTheme`、`colorScheme`、`pixelRatio`、`shadersAvailable`、`reduceMotion` 五个信号。任一变化，整张派生缓存表作废重算；`compileSurfaceLayer` 直接产出对应档位的样式与 uniform                                        |
| **L4 渲染原语层**   | `packages/ui/lib/surface.tsx` / `motion.tsx` | 材质与控件透镜统一经 `<SurfaceFrame>` 渲染，主题切换统一经 `<ThemeTransition>`；组件层不写着色器判断与主题 ID 分支                                                                                                                      |

## 两层数据契约与稀疏合并

**`theme.json`。** `compileNshTheme()` 只写出以下键：

`cssVars.theme`（7 个，明暗共用）：

| 键                                      | 来源                                              |
| --------------------------------------- | ------------------------------------------------- |
| `font-sans` / `font-mono`               | `tokens.font`，缺省 `system-ui` / `monospace`     |
| `radius`                                | 与 `radius-md` 相同，等于 `tokens.radius.control` |
| `radius-md` / `radius-lg` / `radius-xl` | `control` / `container` / `modal`，单位 px        |
| `scrim`                                 | `tokens.fixed`                                    |

`cssVars.light` 与 `cssVars.dark` 各 28 键。19 个调色板键来自 `tokens.light` / `tokens.dark`：`background`、`card`、`popover`、`muted`、`foreground`、`muted-foreground`、`primary`、`primary-foreground`、`primary-ink`、`secondary`、`accent`、`border`、`line`、`input`、`ring`、`info`、`success`、`warning`、`destructive`。`primary` 是主操作的填充；`primary-ink` 是强调色当墨用的角色（链接、图标、指示条、选中标记、焦点边与 caret），调色板里可选，缺省 `var(--primary)`。其余是编译出的派生键，每个面都有配对的墨色：

- `card-foreground`、`popover-foreground`、`secondary-foreground`、`accent-foreground`：调色板里可选，缺省 `var(--foreground)`。
- `chart-1` … `chart-5`：恒为 `var(--primary)`、`var(--info)`、`var(--success)`、`var(--warning)`、`var(--destructive)`，主题不另设。

`scrim` 与圆角、字体一样放在 `cssVars.theme`，不随外观变。照片与媒体的底、以及盖在上面的浅色字，是 `packages/theme/media.ts` 的 `MEDIA_GROUND` / `MEDIA_INK` 常量，不进 `theme.json`，也没有对应的 Tailwind 类。`Plot` 在深色格上用页面自己的墨色：亮色下 `data-dark:text-background`，暗色下 `dark:data-dark:text-foreground`。`sidebar-*` 不在契约里，任何主题都不导出；`check:sidebar`（`bun scripts/lint/sidebar.ts`）在产品与应用里拒绝这些类名与变量。

**`ThemeSpec`。** 颜色以外的外观都在这里，不进 `theme.json`：

| 字段        | 内容                                                                                                                                                             |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens`    | 上面的调色板，外加 `tintAlpha` 与可选的 `tints`                                                                                                                  |
| `metrics`   | `pointer` / `touch` 两档的高度、图标、密度、控件 padding、行 inset 与列表上下留白、命中区，以及 `stroke`（发丝与控件线，按密度取整）与字重 / 字距                |
| `elevation` | 每种外观的影子刻度：`sm` / `md` / `lg` / `xl` / `inset`，可选 `edgeSurface` / `edgeAccent`                                                                       |
| `surfaces`  | 9 个结构面（`card`、`chrome`、`raised`、`inset`、`overlay`、`modal`、`hint`、`glass`、`primary`；`chrome` 是页面旁的窗口框层：侧边栏与它上方的标题栏带，无投影） |
| `feedback`  | `hover` / `press` / `selected` / `focus` / `disabled` / `passive`                                                                                                |
| `motion`    | 四档时长、弹簧、入场与主题切换预设                                                                                                                               |
| `controls`  | 18 组控件槽                                                                                                                                                      |
| `meta`      | 给人读的概述、对比度豁免 `contrastWaivers`、不上格尺寸的 `scaleCitations`                                                                                        |

**合并顺序与稀疏规则。** `defineTheme` 的合并顺序：被扩展的主题，然后 L1 `paradigm`（`expandParadigm` 展开八个正交轴，不留在解析后的 spec 上），然后这次调用自己的 L2 字段，L2 胜出。合并只有一份实现（`packages/theme/merge-spec.ts` 的 `mergeSpec`），`defineTheme` 与 `expandParadigm` 都走它。材质规格、纹理规格、弹簧参数、时序对、`{ color, alpha }`、`{ tint }`、`{ surface }` 均为原子值整份替换，不能拼出半个材质。稀疏覆写只写差异：与继承值相同的行会被 `check:theme` 拒绝，`tokens.light` / `tokens.dark` 的调色板整份写出，不在此列。

`tokens` 有一条例外：patch 带了 `light` 或 `dark`（换了一套调色板）时，被扩展主题的 `tints` 与未写出的 `primary-ink` 不再继承，`primary-ink` 回到 `var(--primary)`；派生色是按新调色板算的，留旧的会与底色对不上。只改 `font`、`radius` 或 `fixed` 这类不带调色板的 patch 照常继承。

**运行时读取。** 组件不读 JSON。颜色用 `colors` / `tints` / `chart`，面用 `surface(role)`，槽用 `control(name)`，都在 JSX 或 getter 里读。`surfaceBody(role)` 是同一个面去掉高度（阴影刻度与 Android elevation）后的填充、边、圆角与材质，材质自带的高光仍在。内联在页面上的 `Command` 这样画；浮起它的对话框或弹出层画完整的 `surface(role)`，阴影只出现一次。

## 颜色、对比度、圆角、线宽与刻度

颜色只来自角色。组件、`lib` 与演示里不写颜色字面量。带透明度写成 `oklch(L C H / a)`，或 `{ color, alpha }` / `{ tint, alpha }`。`tints.primary|info|success|warning|destructive` 默认由 `tintAlpha` 从对应角色算出；主题可以在 `tokens.tints` 里改成实色（Material 的 tonal container、WinUI 的浅底就是这样）。

**组件不自己调透明度。** 颜色分量只在主题里有一个来源：状态底用 `tints.<tone>`，中性叠层用 `accent` / `border` / `line` / `feedback`（悬停、按下、禁用）。已由 `feedback` 给出的不透明度（按钮与填充面的悬停洗色、滑块的被动墨色、开关的禁用边、spinner 的轨道）照旧读它；例外还有照片上的 `MEDIA_INK` 常量、渐隐到 0 的渐变、图表里数据系列自己的颜色，以及 `field-edge` 那个只为保持 `outlineStyle: solid` 才非零的 `0.004`。`code-block` 的高亮行仍是 8% 的 `foreground`：shadcn 的 `accent` 与 `muted` 同值，而 `inset` 的底就是 `muted`，读 `colors.accent` 在那里看不见（#889）。

**键先取 NSH 的。** 一个含义 NSH 的主题已有键能承载，就用它，不再加我们自己的键。强调色有两个键：`primary` 是主操作的填充；`primary-ink` 是当字用的强调（链接、当前页、选中标记、指示）和 `Tone` 的 `"primary"`，缺省等于 `primary`。焦点环与控件边仍由 `ring` / 控件槽决定。没有另一个 `brand` 或 `accent` 色调。安静的字只有一级，用 `muted-foreground`；凸起控制面与控制悬停取 `secondary`。`theme.json` 带全 NSH 自己主题的键（`card-foreground` 这类配对墨色与 `chart-*`），不带 `brand` 与 `sidebar-*`（`theme-contract.test.ts` 的 `REMOVED` 拦下它们回来），也没有 `surface`、`faint` 这类本库自加的键。

**身份色**：`identityColor(key)` 把一个键（人名、标签、频道名）哈希到十二个等距 OkLCH 色相之一，返回 `{ background, foreground, border }`，同一亮度与彩度，所以每个身份视觉重量一致，文字在两种外观下都过 AA。色相属于键，不属于主题；亮度跟外观（亮 / 暗）走。它是主题层的角色，组件只调用，不自己算色。

`bun run theme:contrast` 查 WCAG 2.2 对比，每一对带自己的 `required` 档。对子按主题角色命名，不按组件：

- **文字**与它所在的面至少 `4.5:1`（1.4.3）。强调色当字也是文字：`primary-ink` 对 `background` / `card` / `popover`。图标随所在文字角色一起查，不单列。
- **配对墨色**各自与它的填充成为一对：`card-foreground` / `popover-foreground` / `secondary-foreground` / `accent-foreground` 对各自的面。
- **非文字**至少 `3:1`（1.4.11）：焦点环 `ring` 对 `background` / `card` / `popover`；画出来的控件边（`controls.field.edge`、`controls.choice.edge`）对 `background` / `card`，但只在控件的填充**不**与所在的面分离（达不到下面的填充分离门槛，或没有填充）时才查。填充已经分离，它就是辨认控件的依据，边不查也不豁免。边为 `"none"` 的纯填充控件不查边。
- **填充分离**：选中或悬停的填充与 `background` / `card` / `popover` 的 OKLCH 亮度差至少 `0.015`，没有豁免。
- **豁免**：平台官方画法或主题有意的外观低于所在档的对子（Apple 的 systemBlue 当 `primary-ink`）写在该主题的 `meta.contrastWaivers`（`fg`、`bg`、`source`）。不再失败的豁免或指向不存在的角色都是错误。

圆角三层：控件 `radius-md`，卡片与弹出层 `radius-lg`，对话框 `radius-xl`，且 `control ≤ container ≤ modal`。`tokens.radius.curve` 是 `continuous`（连续曲率）或 `circular`。嵌套的面用 `rounded(outer, inset)` 收成同心圆角。按钮角不单走层圆角：`controls.button.corner` 可以是点数、`"control"` / `"container"`，或 `"full"`（胶囊，`999`）。

线宽两档：`stroke.hairline` 是最细的一条线，`stroke.control` 是控件边。主题写在点（pt）上，运行时再按屏幕密度落到设备像素：点值小于 `1` 就是恰好一个设备像素（`1 / pixelRatio()`），`1` 及以上按 `Math.round(x * pixelRatio()) / pixelRatio()` 取整、最小一个设备像素，`0` 是不画。所以 Apple 的 `0.5` 在 3x 屏上是 1/3 点（一条锐利的线，而不是 1.5 像素的糊线），在 1x 屏上仍是 1 点；NSH Gallery 的 `1` 在哪种密度上都是一条线。控件槽的边宽（`choice.edge.width`、`switch.edge.off` / `on`、`dot.edge.width`、`track.edge.width`）与 `insetEdge` / `outerEdge` 的线同样经过这一步；组件只读取整后的值，不自己算。要把位置对齐到设备像素时用同一公式，见 [`component-authoring.md`](component-authoring.md#设备与环境)。

不设平台字阶。八个角色（`micro`、`caption`、`detail`、`body`、`label`、`title`、`headline`、`display`）的字号与行高是共享的 `SHARED_TYPE_SCALE`（指针 / 触屏各一套，触屏不小于指针）。主题只覆写 `metrics.typography` 的 `fontWeight` 与 `letterSpacing`。字族默认系统字体；要换才写 `tokens.font`。组件用 `font.size(role)` / `typeClass(role)` 取字号与字重，不写 `text-sm` 之类的固定类或 `fontSize: 12`；确实要为某一处固定时标 `// font: <原因>`。

`metrics` 的指针与触屏尺寸在 4px 格子上，触屏不小于对应的指针档。`hit.pointer` 是 `0`，`hit.touch` 至少 `44`。间距取 `4 / 8 / 12 / 16 / 24 / 32`，平台官方的例外写进 `meta.scaleCitations`。`item.inset` 是行的填充相对列表边的缩进，`item.bleed` 是列表首行之上与末行之下的留白：行不缩进的主题（Material、Apple 的触屏档）靠它让首末行避开容器的圆角，其余主题与 `inset` 同值。

**控件高度是同一组刻度。** `metrics.height` 的三档（`controlHeight.sm` / `.md` / `.lg`）是所有控件行的高度：`Button`、`IconButton`、`Toggle`、日历的一格和字段（`Input`、`Select`、`Combobox`、`NumberInput`、`DatePicker`、`ColorFields`、`TimeField`）都取同一档，`default` 是 `md`。所以一行里的按钮、图标按钮和字段等高；`IconButton` 的 `xs` 没有自己的档，取 `sm` 下 4 点。字段不另读 `hit.touch`：触屏上它和按钮一起走该主题的触屏档（NSH、shadcn、Material、WinUI 的 `md` 是 40，Apple 是 44）。

## 线、边与行状态

**一条线只有一个角色。** 按它围住什么分四种，组件不自己发明线的颜色与粗细：

| 角色     | 围住什么                                                                                                          | 取值                                                                      |
| -------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `border` | 一个形状的外框：卡片、弹出层、菜单、对话框、sheet、表格与树的框                                                   | 表面角色的边，`stroke.hairline`；容器不写 `border border-border` 自己画框 |
| `line`   | 同一个面上的分隔：`Separator`、表格的表头 / 行 / 表尾横线、列表分隔、标题栏与工具栏的下边线、侧栏对着页面的那条边 | `stroke.hairline`，永远不是阴影                                           |
| `input`  | 控件的轮廓：字段、选择器触发器                                                                                    | `stroke.control`                                                          |
| `ring`   | 焦点                                                                                                              | `ring` 色，宽度与画法（`solid` / `halo` / `double`）取 `feedback.focus`   |

**`line` 可见但安静。** 叠在 `background`、`card`、`popover` 与 chrome 面上的对比度落在 1.15 到 1.65 之间（亮暗两种外观都一样），`check:theme` 的不变量 7c 检查。太淡的线在 chrome 上消失，太重的线在暗色卡片上成了框。

**状态不画成线。** 选中、悬停、焦点都不靠在形上添一条边来表示：表格里选中的单元格用填充或 `ring` 的内描边，行按下面的表取值。线只用来围住和分隔。

**边与影只有一个来源。** 一个容器（卡片、弹出层、菜单、对话框、sheet、表格、树）的边和投影都来自它的表面角色：边取角色的 `border`（材质自带 `edge` 时取材质的 `edge`，见「材质」里的玻璃边），投影取同一角色在 `elevation` 轴上的那一档。组件不为容器另加边，也不自己叠影；`surfaceBody(role)` 就是去掉投影的那一份，给内联在页面上的面用，同一面在一屏里只出现一次影。菜单在手机上的 sheet 取 `modal` 面，和桌面的弹出层一样有边与影。

**行状态。** 行的高亮只有一个来源：

| 状态                                                   | 取自                                                                        |
| ------------------------------------------------------ | --------------------------------------------------------------------------- |
| 悬停                                                   | `list.item.hover`（缺省 `accent`）                                          |
| 临时高亮（键盘或指针在持久列表、树、表格与日历）       | `list.item.highlight` + `list.item.edge`                                    |
| 临时高亮（键盘或指针在弹出选项与 Command 行）          | `list.option.highlight` + `list.option.edge`                                |
| 持续选中（Listbox、Tree、表格行、侧栏项）              | `list.item.selected`；行内文字保持 `foreground`；键盘焦点用 `ring` 的内描边 |
| 强选中（日历的一格、打开的开关、分段控件选中的那一段） | `primary`                                                                   |

组件不为行写 `bg-accent` 或 `bg-primary/15`，一律取 `control("list")` 的 `highlightClass` / `selectedClass` / `selectedFillClass` / `hoverClass` 与 `itemRadius()`。弹出选项与 Command 行的持久选中不画底色：前者留 check 标记，后者只报语义；临时高亮铺 `list.option.highlight` 与 `list.option.edge`，官方画廊里是品牌着色 wash 加 30% 品牌墨边。

## 材质

**材质是一组通道，不是厂商种类。** 运行时只按通道分支，从不按名字。`SurfaceLayer.material` 是预设 ID（`"vibrancy/thick"`），或 `MaterialSpec`：`preset` 起步，其余字段逐通道覆写预设。

| 通道              | 含义                                                                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `fill`            | 填充：颜色、渐变层（`GradientSpec[]`，自上而下，每个色标都是 `ColorExpr`，对比度逐色标检查）或 `null`；缺省是层的 `background` × `tintAlpha` |
| `tintAlpha`       | 缺省填充的 alpha                                                                                                                             |
| `backdrop`        | `{ blur, saturate?, exact? }`，背后的实时模糊；`null` 不透（金属、云母）                                                                     |
| `edge`            | 一条发丝边                                                                                                                                   |
| `sheen`           | 内光，`{ x?, y, blur, spread?, color }`，画成 inset `boxShadow`                                                                              |
| `grain`           | `{ amount, tone? }`，GPU 颗粒与抗色带                                                                                                        |
| `optics`          | GPU 边缘折射                                                                                                                                 |
| `ink`             | 材质自带的前景（固定色预设）                                                                                                                 |
| `fallbackOpacity` | 平台不能模糊时填充抬到的不透明度                                                                                                             |
| `native`          | 交给平台画（`true`，或按平台给 `macos` / `ios` / `windows` / `glass`；某一平台写 `false` 只关掉它）                                          |

**预设。** 全部是 `packages/theme/materials.ts` 里的数据。

- 基础预设：`vibrancy/ultraThin|thin|regular|thick|chrome`、`liquid-glass/clear|regular`、`fluent-acrylic/thin|regular`、`fluent-mica/base|alt`。`liquid-glass` 是 `liquid` 类透明预设加 `optics`；`fluent-mica` 无 `backdrop`，填充就是角色的 `background` × `tintAlpha`，不叠品牌色晕、不带颗粒（真的 Mica 只从壁纸取一点淡色）。
- 系统预设（`SystemMaterialId`）：`system/sidebar|header|menu|sheet|tooltip|glass`。每个预设按角色给出平台的材质配方：iOS 的 `backdropMaterial`、macOS 的 AppKit 背板或 26 起的系统玻璃、Windows 11 的 `backdrop`、Android 的 elevation，同时保留一份 CSS 模糊与低 α 底色给没有原生材质的平台。见下面「系统材质预设」。
- 装饰预设（`DecorativeMaterialId`）：透明且随明暗的 `clear`、`frosted`、`liquid`、`satin`；透明且固定、自带 `ink` 的 `smoked`、`amber`、`pearl`、`obsidian`；不透的金属 `chrome-metal`、`aluminium`。随明暗的预设按外观各写一个填充值，浅色值是同一种白再强一点。应用用 `<ThemedSurface role material>` 或 `surface(role, { material })` 把它盖在角色的面上；角色保留圆角与投影，库内组件只用角色。

### 系统材质预设

系统预设是「角色 → 平台材质」的固定配方，不是厂商种类：`resolveMaterial` 仍只按通道产出，平台分支在预设数据里。表的完整版由 `bun run docs:materials` 生成到 [`theme-materials.md`](theme-materials.md#3-系统材质)，这里只说规则。

| 预设             | 角色      | iOS       | macOS                     | Windows | Android elevation |
| ---------------- | --------- | --------- | ------------------------- | ------- | ----------------- |
| `system/sidebar` | `chrome`  | `chrome`  | `sidebar`                 | —       | —                 |
| `system/header`  | `raised`  | `thin`    | `headerView`              | —       | 1                 |
| `system/menu`    | `overlay` | `regular` | `menu`                    | blur    | 3                 |
| `system/sheet`   | `modal`   | `thick`   | `sheet`                   | blur    | 6                 |
| `system/tooltip` | `hint`    | `regular` | `toolTip`                 | blur    | 6                 |
| `system/glass`   | `glass`   | `regular` | `popover` → 26 起系统玻璃 | blur    | 6                 |

- **macOS 26 / iOS 26 的系统玻璃。** `system/glass` 在 macOS 26 及以上不写 AppKit 背板，写 `glassEffect: "regular"`，由系统画 Liquid Glass；26 以下退回 `popover` 的 `NSVisualEffectView`。iOS 26 及以上同样用系统玻璃，26 以下用 `backdropMaterial: regular`。判定用当前的 `platform.os` 与 `platform.version`，测试经 `MaterialEnvironment.platform`、`macosVersion`、`iosVersion` 注入。
- **Android、Linux 与没有原生材质的平台。** Android 与 Linux/GPUI 不画 CSS 模糊来冒充材质：即使 API 31+ 能模糊，系统预设也只画 elevation 与 `fallbackOpacity` 的不透明底色。Web 画 CSS 替身：`blur` 加预设自己的 `tintAlpha` 底色（`system/glass` 保留模糊）；模糊不可用（Android 12 以下、headless、未知 OS）时填充抬到 `fallbackOpacity`。Web / Windows 上的 `system/sidebar`、`system/header` 保持不透明。
- **底色只写一次。** 原生路径保留层自己的 `backgroundColor`（画在系统玻璃之下），不再写 `glassTintColor`；iOS 会按 tint 的 α 再染一次。
- **按平台关掉。** `native` 可以写 `{ macos: false, ios: false, windows: false, glass: false }` 的任意子集：只关掉写 `false` 的平台，其余平台照旧原生；`native: false` 则一个平台都不交。关掉 iOS 的 `glass` 不会影响 macOS 的背板。
- **放哪。** 平台主题（`apple` / `material` / `winui`）的 `chrome`、`raised`、`overlay`、`modal`、`hint`、`glass` 六个角色直接引用 `system/sidebar`、`system/header`、`system/menu`、`system/sheet`、`system/tooltip`、`system/glass`，`nativeTheme()` 因此继承各平台的系统材质。`solid-glass`、`nsh-gallery`、`shadcn` 不套系统预设，保留各自的 `vibrancy` / `fluent-mica` 等材质。要在别的主题贴近系统外观，在 `surfaces` 里写 `{ material: "system/sidebar" }`，或在组件上 `surface(role, { material: "system/menu" })`。

每套主题用了哪些材质（表面角色与控件透镜的全表）由 `bun run docs:materials` 生成到 [`theme-materials.md`](theme-materials.md)，`bun run check:theme` 校验它不过期。

**玻璃的边是一条亮发丝，从不比玻璃本身更暗。** 半透明的面（带背后模糊的材质、`backdropFilter`，或浮层角色上 alpha 小于 1 的底）不画明显的暗边，亮暗两种外观都一样：边是光落在边缘的一线浅色。`vibrancy`、`liquid-glass`、`fluent-acrylic` 与装饰里的 `liquid`、`pearl`、`obsidian` 预设的 `edge` 都取 `GLASS_EDGE`（`materials.ts`，一对随明暗的白色：浅色 0.6、深色 0.18，深色值比 Apple 暗色环 0.1 高一点，仍落在 `sheen` 之下）；材质的 `edge` 优先于角色的 `border`，所以带这些预设的玻璃不用再写边。没有材质的玻璃角色（如 `glass` 只有 `backdropFilter`）把 `border` 写成 `GLASS_EDGE`。`scripts/theme/invariants.ts` 逐主题 × 外观 × 角色检查：边叠在玻璃面上（背后分别是纯黑与纯白，取更坏的）的亮度不得低于玻璃面本身，否则 `check:theme` 失败。

**精确模糊。** `backdrop.exact` 写一个不透明的 `maskImage`，让 NSH 按所写半径做无色调的模糊，而不是 macOS / iOS 的系统材质（灰色、半径固定）。macOS 上这条路径的标准差实测等于所写半径（点），与 CSS `blur(px)` 一致（2x 屏上 `blur(4px)` 是 8 个设备像素，`blur(24px)` 约 46）；半径小的预设看着仍糊，是因为 σ 本来就是那么大。蒙版会连视图自己画的外阴影一起裁成矩形（圆角之外露出方块），所以模糊与蒙版不放在表面自己的 `style` 上，而是单独一层：`ResolvedSurface.backdrop`（绝对定位铺满、`pointerEvents: none`，带 `backdropFilter` 与蒙版）。表面的 `style` 照常带填充、边、高光和外阴影；渲染者把这一层作为表面视图的第一个子节点（在着色器层和内容之下），并加上框架实际的圆角，让模糊裁成同一个形状（`SurfaceFrame`、`MaterialLayer`、`BackdropLayer`；胶囊同样是胶囊）。这一层与着色器层一样是响应式子节点，不改变内容的父节点。组件把表面交给自己的宿主视图时，用 `hostMaterial(look, { backdrop? })` 从同一次读取同时拿 `{ style, props }`：`props` 是交给平台材质的 view props（`ios` / `macos` / `windows` / `android`），能放 view props 的宿主展开它；`style` 带填充、边、外阴影和背景。填充一直保留：平台材质下它是主题定的低透明度垫底，平台什么都不画时（不透明窗口里的 Windows backdrop、只收 style 的基类宿主）它就是表面本身。需要不带蒙版的普通 `backdropFilter` 时传 `backdrop: true`：基类自己的视图放不下这一层、但能放模糊的宿主（菜单、列表的弹层）用 `popupSurface({ filter: true }).style`，不在上面叠自己的精确蒙版。系统材质与原生背景（非 `exact`）的 `backdropFilter` 仍在 `style` 上。

### 9 个表面角色

| 角色      | 语义                                           | 材质                                                           |
| --------- | ---------------------------------------------- | -------------------------------------------------------------- |
| `card`    | 承载内容的面：卡片、分区                       | 通常不透                                                       |
| `chrome`  | 页面旁的窗口框：侧栏与它上方的标题栏带；无投影 | 平台主题用 `system/sidebar`；其他用 `vibrancy` / `fluent-mica` |
| `raised`  | 高出页面的小面：静止的按钮、chip、pill         | 可透                                                           |
| `inset`   | 沉入宿主的面：字段、轨道、井                   | 不带材质                                                       |
| `overlay` | 页面浮在其下的面：菜单、popover、select 列表   | 阅读面                                                         |
| `modal`   | 页面等它的面：对话框、sheet                    | 阅读面                                                         |
| `hint`    | 反色面：tooltip                                | 阅读面                                                         |
| `glass`   | 照片或媒体上的控件与装饰层                     | 平台主题用 `system/glass`；其他可用 `liquid-glass/clear`       |
| `primary` | 品牌自己的面：实心按钮、开启的开关、主按钮高光 | 实色，可带渐变                                                 |

浮层不嵌套背景折射：`chrome` 用漫射或零穿透的材质，浮层（`overlay`、`modal`、`hint`）用单层透射材质，浮层里的 `inset` 与列表行只用半透明色晕。

**折射只属于 `glass`。** 只有 `glass` 是页面之上的一层玻璃：`check:theme` 逐主题 × 外观拒绝其它角色上的透镜（`isLens`：材质写了 `optics`），也拒绝 `button.secondary`、`tabs.indicator` 之类的控件面引用 `glass`；开关与滑块的滑块自己就是一层玻璃，写 `{ surface: "glass" }` 合法。阅读面只模糊、着色，不折射。运行时不问角色自己判断：`<SurfaceFrame>` 与 `<MaterialLayer>` 把材质里再套的材质降级成只留填充、边、角与投影的 tint（`drawnSurface`），第二层模糊、第二份 `optics`、`grain` 与平台材质都不画——`optics` 的采样图里没有嵌套模糊，画了也是黑的。浮层角色（`overlay`、`modal`、`hint`）不降级：它开在材质之上，不在里面。 这条规则在主题包里就是 `nestedSurface(look, insideMaterial)`（在材质里时只留填充、边、角与投影）与 `isMaterialSurface(look)`（这一层是不是材质），`@shadcn-nsh/theme` 直接导出；组件的 `drawnSurface` 只是把上下文里读到的答案交给它，自己的视图（画布、宿主 backdrop）走同一对函数。

**一个窗口同时最多画四片透镜。** 每片透镜要一张背景采样图和一次着色器渲染，所以只有先挂载的四片画 `optics`（`LENS_BUDGET`）；第五片画它的 tint，与材质里的透镜同一种降级，等有透镜卸载后接过空出的名额。

### 可读性是算出来的

`bun run theme:contrast` 把每个带材质的角色在两种外观下合成两条路径：(a) 回退路径，填充在 `fallbackOpacity` 下盖在纯黑与纯白上；(b) 实时路径，填充在自己的 alpha 下盖在纯黑与纯白上（渐变逐色标），都取最坏。**可读**当且仅当 (a) 的前景对比 ≥ 4.5，且 ((b) ≥ 4.5 或 `backdrop.blur` ≥ 12)。金属不透，(b) = (a)。报告对每个主题角色与每个预设打印可读标记（`presetReadability(id, mode)` 返回同一个值）。

阅读面（`overlay`、`modal`、`hint`）上的材质必须可读，`fallbackOpacity` ≥ 0.75，且不用 `liquid-glass/clear`；这由 `check:theme` 的不变量拒绝，不靠手写。装饰预设里 `clear`、`liquid`、`amber`、`obsidian`、`chrome-metal` 与暗色下的 `frosted` 不可读，只用来装饰，不放正文。

### CSS 与 GPU

`ViewStyle` 能表达的一律留在 CSS：背景色与渐变、`boxShadow`（外投影与 `inset`）、`backdropFilter`、边。**外投影永远是 CSS `boxShadow`，不进着色器。** 只有两件事上 GPU，由通道而不是名字选择：

- `optics`（`sample: backdrop`）：边缘折射。着色器只画折射的边带与边缘/菲涅尔/按压光，平坦的中间返回 alpha 0，让平台的实时模糊透出来；每次背景采样按 alpha 加权，图片没有像素处（嵌套模糊、系统玻璃与视频不在 NSH 的采样图里）输出 alpha 随之下降，露出 CSS 层，绝不画黑。着色器运行时 CSS `sheen` 关闭（它的边缘光取代之）。只允许用在有实色填充且有 `backdrop` 的透明材质上（不变量拒绝渐变填充或无 `backdrop` 的 `optics`）。圆角由 `<SurfaceFrame>` 从 `style` 与静态 `rounded-*` 类解析后以 `uniforms.corner` 传入。边带的宽度按帧短边的比例收窄（上限 35%，`LENS_EDGE_SHARE`）：24pt 的滑块拇指只留一道细边，不是一圈厚壳。`optics.adaptive`（0 到 1，默认 0）让填充回答背景自身的亮度：背景亮时加深、暗时提亮，同一语义色在亮暗两页都读得清（色相不动，只动深浅，由着色器按采样到的亮度直接算）。指针在帧上时，`uniforms.light` 给出本地光源：一圈跟随指针的柔光池加最近处的边缘光，`pressLight` 再叠在上面；图层（`<MaterialLayer>`）不收指针，宿主想点亮自己传 `uniforms.light`。
- `grain`（`sample: none`）：物理像素对齐的颗粒与消除 8-bit 色带的微抖动。

所有着色器都不读 `nsh.time`：`grain` 挂载时画 1 帧，`optics` 静止时画 1 帧，只在背后内容、尺寸或交互 `AnimatedValue` 变化时重绘。

### 回退档位

`reduceMotion()` 消除前庭诱因（位移、缩放、折射流动），**不剥夺静态材质、模糊与高光**。`compileSurfaceLayer()` 按能力与偏好确定性地选档，组件层不分支：

| 档位                   | 条件                                                                             | 行为                                                                                                        |
| ---------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **1 · 完整 GPU**       | `shadersAvailable()`，未减弱动态                                                 | CSS 通道（模糊、填充、边、`sheen`）加 `optics` / `grain` 着色器                                             |
| **2 · 减弱动态**       | `shadersAvailable()` 且 `reduceMotion()`                                         | 同 1，`optics` 取 `bend = 0`、`dispersion = 0`、`zoom = 1`；弹簧、拉伸、`fromBlur` 归零，转场 0ms           |
| **3 · 无 GPU，能模糊** | `!shadersAvailable()`                                                            | 不挂着色器，材质画它的 CSS 预设：`backdrop` + 在 `tintAlpha` 下的填充 + 边 + 材质写出的 `sheen`             |
| **3′ · 不能模糊**      | `!backdropAvailable(os, version)`（Android 12 / API 31 以下、headless、未知 OS） | 无 `backdropFilter`，填充抬到 `fallbackOpacity`，保证无模糊时仍满足上面的可读判定                           |
| **4 · 平台自己画**     | 见下                                                                             | 不挂着色器：iOS 的 `backdropMaterial`、macOS 的 `NSVisualEffectView` / `glassEffect`、Windows 的 `backdrop` |
| **5 · 字符终端**       | `platform.idiom === "terminal"`                                                  | 无材质、无模糊、无圆角：1 格边框加终端实色                                                                  |

**第 4 档的规则（与代码一致）。** iOS 上，预设带 `ios` 配方（`vibrancy` 与全部 `system/*`）就**无条件**交给系统 `backdropMaterial`，不需要 `native`；单独写 `ios: false` 关掉它。macOS 的 `macos.backdrop`、iOS / macOS 26 的 `glassEffect` 与 Windows 的 `backdrop` 只在材质写了 `native`（`true` 或该平台的对象，`false` 关掉该平台）时生效。`system/*` 预设把这条配方与 `native: true` 一起写好，应用只选 id。命中时填充只写 `backgroundColor`（画在玻璃下），不另写 `glassTintColor`（iOS 会叠两次）；`macos.backdrop` 一旦写出就盖住 `glassEffect`，要原生 Liquid Glass 的层不能同时声明它。`glassEffect` 之外保留 `backdropFilter`，供旧系统回退。实测：`regular` 在 macOS 与 iOS 真机都有真实模糊（iOS 真机 σ ≈ 13–15 pt，模拟器不模糊）；`clear` 在 iOS 真机几乎不模糊（σ ≈ 1.1 pt），只宜盖在照片与媒体上，不做阅读面。Windows 11 的窗口级 Mica 属于应用壳（`<Window backdrop>`），不是面级材质。

## 材质 × 动效协同与交互反馈

**时序与弹簧约束。** `motion.state|fast|default|slow` 是 `{ duration, easing }`，时长满足 `state ≤ fast ≤ default ≤ slow`。弹簧由 `stiffness`、`damping` 与可选 `mass` 定义，阻尼比 `ζ = damping / (2 * sqrt(stiffness * mass))` 落在 `[0.55, 1.5]`；预设支持 `spring: true` 或 `"snappy" | "smooth" | "bouncy"`。主题切换预设 `motion.presets.themeSwitch` 为 `none` / `fade` / `dissolve` / `radial-wipe`。

**`physics` 轴是物理性格，与材质正交。** `paradigm.material` 只铺面：一个从材质角色到预设 ID 或材质 spec 的映射，没写的角色保持基底主题的面。五个材质角色里四个是表面角色（`chrome` / `overlay` / `modal` / `glass`），`indicator` 不是：它写到 `controls.tabs.indicator`，即选中的标签那一块面（`paradigm.material` 写它时还会一并清掉该面的 `backdropFilter` 与 `texture`）。`liquid-glass` 家族落到 `glass` 以外的阅读面上时改成同名 preset 加 `optics: null`，只留模糊与着色；折射只属于 `glass` 与开关、滑块的拇指。`paradigm.physics` 只铺动（弹簧、按压形变、浮层入场），先于显式的 `motion` / `feedback` 轴，后者与 L2 字段优先。内置家族的两样配套在 `FOUNDATIONS[kind]`，可以展开使用或各取一半：`paradigm: { ...FOUNDATIONS["liquid-glass"], shape: "soft" }`。四档各写一个弹簧，刻度在 stiffness 420、mass 1 上，`ζ` 如下表；主题另写的 `motion.spring` 与 `motion.springs.*` 各有自己的数值，只受 `[0.55, 1.5]` 的区间约束。

| `paradigm.physics` | 家族                             | `ζ`    | 按压                                               | 浮层入场                              |
| ------------------ | -------------------------------- | ------ | -------------------------------------------------- | ------------------------------------- |
| `droplet`          | `liquid-glass`                   | 0.73   | `scale 0.98` + 体积守恒拉伸 + `press.light` 内发光 | `fromScale 0.94` + `fromBlur 4`，弹簧 |
| `smooth`           | `vibrancy`                       | 0.93   | `scale 0.97`，柔和前景洗色                         | `fromScale 0.96`，`smooth` 弹簧       |
| `settled`          | `fluent-acrylic` / `fluent-mica` | 1.02   | 刚体 `scale 1`，不形变不发光                       | `fromScale 0.98`、`fromY -6`，无过冲  |
| `plain`            | 无材质                           | 无弹簧 | `scale 0.98`，零拉伸                               | `opacity + scale`，`out-cubic` 时序   |

`motion` 轴的 `springy` 是它自己的弹簧（`ζ ≈ 0.83`），不属于 `physics`。

**体积守恒的按压。** `feedback.press.scale` 与 `compactScale` 合法区间 `[0.85, 1.10]`，既可下沉（`< 1`）、刚体（`= 1`），也可微鼓（`> 1`）。`press.stretch` / `press.follow` 驱动指针拖拽的拉伸与跟随，公式就在 `packages/ui/lib/press-stretch.tsx`：`share = d / (d + h)`（`d` 为指针到中心的距离，`h` 为较短边之半），`along = 1 + stretch × |u| × share`（`u` 为指向指针的单位向量，按轴取），体积守恒的缩放映到按下的下沉上：`scaleX = sink × alongX / sqrt(alongY)`、`scaleY = sink × alongY / sqrt(alongX)`；平移是 `u × follow × share`，纵向再加 `press.translateY`（`press.scale` 为 `1` 时不加）。内部文字与图标以 `inverseX/Y = 1 / scale` 抵消保持端正，松手按 `motion.presets.press` 弹回。触屏、键盘与读屏没有指针位置，只取 `scale` 与 `translateY`。

**浮层的入场与退场。** `motion.presets.{popoverEnter, dialogEnter}` 可带 `fromBlur`（经 NSH `filter: blur()` 从微雾凝结对焦；扁平主题缺省 `0`）。入场按预设的 `timing` 与 `spring`。退场是同一组关键帧倒放，**只用时序曲线，不用弹簧**，时长由 `exitTiming` 选：`"fast"` 走 `motion.fast`，`"state"`（缺省）沿用入场的时序角色。`DialogContent` 消费 `dialogEnter`（可带 `transitionShader`）。

**减弱动态。** 弹簧变瞬时，拉伸与 `fromBlur` 归零，`ThemeTransition` 0ms 瞬切；静态材质不变（见回退档位）。控件内容交替时的微失焦淡入（Optical Content Swap）曾在草案里出现，**没有实现，不属于契约**。

**工程边界。** 为保持 Copy-into-app 的封装与原生焦点、读屏树，库不引入跨组件的距离场粘连（Metaball），也不引入破坏 `nsh/base` 弹层定位与移动端 Sheet 降级的拉丝断颈（Gooey Neck）。

## 组件引入、三级寻址与控件槽位

材质只在 `surfaces.<role>` 上定义，组件通过语义角色与 `FaceExpr` 消费材质，不在组件 Props 上暴露具体材质名（不写 `<Button material="...">`）。

```mermaid
flowchart LR
  M["基础材质原语\nvibrancy · liquid-glass\nfluent-acrylic · fluent-mica"]
  S["9 个语义表面\nsurfaces.&lt;role&gt;\n（唯一挂载材质之处）"]
  F["控件面表达式 FaceExpr\nColorExpr | { surface: &lt;role&gt; }\n（resolveFaceExpr 完整保留 effect）"]
  U1["容器组件 & ThemedSurface\n通过 SurfaceFrame 绘制 surface(role)"]
  U2["Button / Slider / Switch / Tabs\n读取 control() 解析出的 Face"]

  M -- "主题定义" --> S
  S --> U1
  S -- "{ surface: 'glass' | 'raised' | 'inset' }" --> F --> U2
```

### 三类组件宿主

受限于 `nsh/base` 对部分内部部件只开放 `ViewStyle` 而非子 JSX 插槽（本库不改 `nsh/base`），组件按宿主能力分三类落地：

| 宿主类别                  | 组件                                                                                                                                                                    | 通路                                                                                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. 自有视图容器**       | `Card`、`DialogContent`、`SheetContent`、`PopoverContent`、`HoverCard`、`Command`、`Toast`、`Tooltip`、`SplitView`（`chrome` 侧栏）、`Carousel` 悬浮钮、`ThemedSurface` | 统一经 `<SurfaceFrame look={surface(role)}>`；无着色器时退化为普通 `<View>`                                                                       |
| **2. 带子插槽的交互控件** | `Button` / `IconButton` / `RoundButton` / `Toggle`；有 `renderThumb` 的 `Slider` 旋钮                                                                                   | 槽位 `FaceExpr`（`button.secondary.face`、`slider.thumb.draggingFace`）解析出着色器时，挂 `<SurfaceFrame>` 透镜层并接入 `pressLight` / `clearMix` |
| **3. 闭合样式部件**       | `Switch.thumbStyle`、`Tabs.indicatorStyle`、`Menu` / `Select` 的 `popupStyle`                                                                                           | 把 `ResolvedSurface.style` 直接展开进对应 `*Style` prop；CSS 通道全量，着色器等上游插槽                                                           |

**`SurfaceFrame` 的外层节点必须稳定。** 外层节点与子内容的父节点在主题或 GPU 变化时不换，只重画着色器层；子内容是否经着色器绘制，在 frame 创建时一次定下。原因：子内容换父节点会重新挂载，丢掉其中持有的状态（nsh 0.8.1 上还会中止，nsh 0.9.0 已修）。所以组件不得按主题或材质在两种外层节点之间切换，要让外观随主题变，就改 `look`，不要换树。

### 三方角色使用范式

- **主题作者**：L1 一键启用 `paradigm: { elevation: "soft-shadow", ...FOUNDATIONS["vibrancy"] }`，或分开写 `material: { overlay: "vibrancy/regular", glass: "frosted" }` 与 `physics: "smooth"`；L2 在 `surfaces.<role>` 里按角色指定材质，并在 `controls` 里用 `{ surface: "glass" }` 给次要按钮或旋钮透镜质感。
- **组件作者**：按视觉语义只读 `surface(role)` 或 `control(name)`，容器用 `<SurfaceFrame>`，不点名材质或主题 ID，也不在组件 Props 上暴露材质名。
- **应用开发者**：标准组件零材质 prop 开箱即用；自定义浮动面板用 `<ThemedSurface role="glass">`，要一种装饰外观再加 `material`。

### 19 组控件槽位

面（`face`、`trackOffFace`、`track.face`、`switch.thumb.{face,checked.face}`、`slider.thumb.{face,draggingFace}` 等）可以写 `{ surface: <role> }`，取该层角色的解析结果（`resolveFaceExpr` 完整保留 `style`、`platformProps` 与 `effect`）；轨道、关态开关与选择框的井这样复用 `{ surface: "inset" }`，旋钮与透镜按钮复用 `{ surface: "glass" }` 或 `{ surface: "raised" }`，一个主题改一处即全局生效。`"full"` 是胶囊；旋钮按下尺寸与静止相同则没有形变，不同则绕中心变大（`expand`）；按下不让旋钮离开原位，桌面端松开时按下态先于新值结束，偏移的旋钮会先回弹再滑走。

| 槽          | 主题通常在这里分叉                                                                                                                                                                                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `button`    | 分档圆角、选中底与墨、着色开关的洗与边、次要 / 描边的底与边、破坏性的边、面的影子                                                                                                                                                                                              |
| `badge`     | 圆角（`"full"` 或层圆角）；字段内徽章（`field`，组合框的已选值）的圆角、底与边                                                                                                                                                                                                 |
| `field`     | 底色（静止、悬停、焦点）、悬停边色、静止时铺的表面、四边还是只有底边、焦点画法、选择器触发器静止时的样子                                                                                                                                                                       |
| `choice`    | 盒尺寸、圆角、未选底、边宽、勾选后面；选中点读共享的 `dot`；网格单元（日历的日期）的圆角 `cell`（`"full"`：Apple、Material、WinUI）                                                                                                                                            |
| `dot`       | 指示点外围环的静止 / 悬停 / 按下宽度与内描边：单选框选中点、进度点与滑杆手柄内点共用，内点 = 容器 - 2 × 环宽（单选框与进度点从 `choice.size` 取容器，滑杆从 `slider.thumb.size`）；内点色只给滑杆（WinUI）                                                                     |
| `switch`    | 轨道与旋钮的宽高（`size`、`small.size`、`thumb.size`）、关时的边；旋钮的面（`thumb.face`）与打开态的面、边、渐变（`thumb.checked.{face,edge,gradient}`）；旋钮在指针下（`thumb.hover`）与按下时（`thumb.press`）的尺寸，按下时的不透明度（`thumb.pressOpacity`）或清透融化通道 |
| `track`     | 滑杆与进度条共用的轨道：未填的底、借用的表面阴影、边色与边宽                                                                                                                                                                                                                   |
| `fill`      | 滑杆进度段与进度条填充：渐变（`gradient`，`null` 沿用强调面的渐变或纯色）、描边色（`edge`）与内高光（`highlight`）；官方画廊用 `finishes.json` 的渐变、边与内高光                                                                                                              |
| `slider`    | 轨高（`height`）、带宽、旋钮静止与拖动的尺寸（`thumb.size` / `thumb.dragging`）及面（`thumb.face` / `thumb.draggingFace`，`FaceExpr`）、拖动时的不透明度（`thumb.draggingOpacity`）或清透融化通道；盘内的强调点读 `dot`（WinUI）                                               |
| `progress`  | 标准条高（`height`）与卡片内容里的细条（`thinHeight`，toast）；步骤点读 `dot`                                                                                                                                                                                                  |
| `scrollbar` | 拇指的粗细（指针 6 点 / 触屏 3 点）；角固定为胶囊                                                                                                                                                                                                                              |
| `splitter`  | 手柄的宽度；长度是手柄自身的几何                                                                                                                                                                                                                                               |
| `chart`     | 图表标记的尺寸与切出线外的环宽（`mark.size` / `mark.ring`）；图例色块的边长与圆角（`legend.size` / `legend.corner`）                                                                                                                                                           |
| `spinner`   | 槽的不透明度（`0` 是无槽；Apple、Material、WinUI）                                                                                                                                                                                                                             |
| `popup`     | 弹出层圆角                                                                                                                                                                                                                                                                     |
| `list`      | 行（`item`）的聚焦高亮、持久选中、指针悬停与行边；弹出选项与 Command 行（`option`）的聚焦高亮与边，在官方画廊与持久列表分开                                                                                                                                                    |
| `tabs`      | 轨道的面、边、圆角；选中标签字重；选中的那块面 `indicator`（自己的边、影与材质，与表面一样写）                                                                                                                                                                                 |
| `toolbar`   | `ToggleGroup` 用的那条轨道的面、边与圆角                                                                                                                                                                                                                                       |
| `well`      | 井的边，或 `"none"`                                                                                                                                                                                                                                                            |

`button.outline.face` 写 `"none"` 时描边按钮静止为空底、悬停取 `feedback.hover.fill`；给了面（颜色或 `{ surface }`）它就是凸起控件，悬停与按下走 `feedback.hover.surface` / `feedback.press.surface`（WinUI 的标准按钮）。`secondary.edge` 与 `outline.edge` 写 `{ surface }` 时取该面的整条描边，`borderTop` / `borderBottom` 的斜面一并带上。斜面是这一边自己的描边色（`borderTopColor` / `borderBottomColor`），与 `border` 不同的边才写，圆角照常画全；与 `border` 相同或 `transparent` 的边不写。控件的 `shade`（`field.shade`、`button.shade` 等）只借面的阴影，不带这些边。

`button.pressed.{face,ink}` 是所有选中态的底与墨（`Toggle` 与 `ToggleGroup` 里选中的部件、`Button` 的选中）。`face` 是 `ModeOrFlat<FaceExpr>`，内建主题每个外观写一个颜色——官方画廊的中性 `on`（浅色 `oklch(0.89487 0.00554 274.959)`、深色 `oklch(0.42689 0.01421 264.414)`），墨取 `foreground`，强调色因此仍只属于 filled 按钮与 `warning`。底是颜色而不是 `{ surface }` 时控件不铺材质层，影子仍取这个面的影子。`button.tint.{face,edge}` 是 `Toggle` 的 `variant="tint"` 打开时的洗与边：两者各是一个颜色加 alpha 份额（`{ color, alpha }`），页面从这两层里透出来；着色开关两种状态都用同样的文字墨（彩色 emoji 因此不会被单色化），它的图标在打开时取 `primary`；壳的左侧按 `aria-pressed:` 取 `button.tint.face`。

`field.trigger` 管 select、combobox、日期、颜色与时间这些选择器静止时的样子。`"field"` 是字段自己的井。`"button"` 是标准按钮：面与边直接读 `button.outline.{face,edge}`（不另写一份），悬停与焦点走按钮的 `feedback.hover.surface` 与焦点环；只有正在输入的 combobox 换成字段的底、边与焦点画法。终端不受影响。

每个槽的边是一个 `EdgeSpec`：`{ color, width }`。`switch.edge` 每态各一个宽度（`off` / `on`），`field.edge` 另有 `sides` 与 `bottom`，线宽取 `metrics.stroke.control`，`choice.edge` 另有 `disabled`，`dot.edge` 是圆点内的那一圈（WinUI 的 glyph 边），轨道槽（`track.edge`、`tabs.track.edge`、`toolbar.track.edge`）与面槽同样写 `color` 与 `width`。`color: "none"` 是“不画边”，此时 `width` 不读；`switch.edge` 的每态宽度写 `0` 也会在那一态收起描边（Material 与 WinUI 的开启态如此）。`choice.edge.disabled` 省略时沿用启用态的边色，写 `"none"` 则是禁用时无边。解析后的边放在 `edge` 下：`switch.edge.{off,on,color}`、`choice.edge.{width,color,disabledColor}`、`dot.edge.{width,color}`；取表面阴影的槽（`button`、`choice`、`track`）解析出的阴影叫 `shadow`，`choice.edge.color` 与 `disabledColor` 为 `null` 时没有边。字段的边按解析后的颜色拼类名，调色板 token 与 `oklch()` 字面量、按明暗写的值都得到有效的边框类。

`field.face` 是字段静止时的底色，`field.hover.face` 与 `field.focus.face` 是指针悬停和键盘焦点在字段里时的底色，`"none"` 沿用静止底色；`field.hover.edge` 是字段（以及选择器触发器）悬停与打开时的边框色，`"none"` 不描边；ghost 字段不换焦点底色。nsh 里视图的 hover 高于 focus-within，所以带外框的字段（`InputGroup`、`NumberInput`、combobox、`ColorFields`）在焦点进来后撤掉悬停（`fieldLook` 的 `hasKeys`）。`field.shade` 是字段静止时取阴影的表面角色，和 `button.shade`、`choice.shade` 一样只取它的 `boxShadow`；底色始终是 `field.face`，`"none"` 不加阴影。

**加槽的门槛。** 槽是契约里最贵的键：每加一个，六套主题都要有取值（可以沿用缺省），组件按值画的分支也多一路。新槽三条都满足才加：

1. 差异写不成已有层角色或槽上的值（`surface()`、`field`、`choice`、`list`、`popup` 等）。先复用最近的槽：分段控件读 `tabs`，标签式的小块读 `badge`。
2. 差异在某个设计语言里有出处：一份平台规范（HIG、Material、Fluent），或一套真实主题要它，在上面这张表或该主题的 README 里点名。缺省值让不设它的主题画法不变。契约要表达的是设计语言，不只是随库分发的六套主题：第三方主题与以后扩展到别的主题上的取值都算。
3. 是值，不是结构：组件按值画同一种画法，不因槽值换一套布局。

新槽按它服务的层或角色命名，不按组件命名。过不了第 1 条、只属于一个组件的差异，留在该组件的 look 里，从已有的值推出来。门槛只管新键，不回溯已有键：已有键按现行契约为准。

控件组按控件命名（`slider`、`progress`），两件以上控件共用的按角色命名：轨道叫 `track`，指示点叫 `dot`。没有控件的角色组也按角色命名（`chart`）。组内的值按角色命名（`face`、`shade`、`edge`、`ink`、`height`），不为某个组件的部位另起一套。

[`theme-values.md`](theme-values.md) 列出六套主题（NSH Gallery、shadcn/ui、Solid Glass、Apple、Material、WinUI 3）解析后的值。平台主题的依据与有意不做的原生差异写在 `themes/apple`、`themes/material`、`themes/winui` 的 README，不在组件里加分支。

## 系统控件

主题不决定控件由谁来画：`Switch`、`Tabs`、`DatePicker`、`TimeField` 在每个平台都画本库的 look，槽值照常作用。系统控件由应用 opt-in [`nsh-system-controls`](https://github.com/longbridge/nsh-system-controls)（见 [`ARCHITECTURE.md`](ARCHITECTURE.md#platform-modules)），它的外观、动效、触感与读屏由系统负责，不读主题。

## 作者工作流

改 `themes/<id>/index.ts`，然后：

```sh
bun run theme:build           # 导出 theme.json、DTCG、DESIGN.md
bun run check:theme           # build --check + lint + contrast + semantics --check + materials --check
bun run theme:contrast        # 单独跑 WCAG 2 AA 与填充分离
bun run docs:semantics        # 重写 docs/theme-values.md
bun run theme:diff            # 与 origin/main 比解析后的值；--same 不许已有键变
```

只改颜色时，`check:theme`、`theme:diff` 足够。改了尺寸、材质、状态或动效，打开受影响的演示看结果。契约（`schema.ts`、`theme.ts`、`paradigm.ts`、`materials.ts`、`effects.ts`、`themes/nsh-gallery/index.ts`、导出脚本）或键的增删要先跑 `theme:diff`，再看每一套主题下的演示。`theme:diff` 把每个改动键分成颜色、其余值、契约（键的增删）。
