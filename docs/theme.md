# 主题

Theme v7 的现行契约。**材质**是一个可选通道：表面写材质名（`clear` / `glass` / `mist` / `frosted` / `acrylic` / `smoked` / `mica`），运行时按材质表、平台与宿主沿阶梯落档：系统窗口 → 系统玻璃 → 原生材质 → **CSS** → **Solid**（角色自己的不透明底，`material: null` 总是 Solid）。表面只用 CSS 与平台 props 表达（背景、边、阴影、`backdropFilter`、`glassEffect`、弹层平台 props）；平台、宿主与嵌套由 `materialMode` 决定落点，减弱动态由编译器按确定的档位回退，组件层不分支。实现细节写在 `packages/theme` 的代码注释里。

真源是 `packages/theme/themes/<id>/index.ts`：`nsh-gallery` 写出完整的 `base` `ThemeSpec`，其余主题用 `defineTheme({ extends: base })` 只写差异。`themes/native` 的 `nativeTheme()` 在 `platform.os` 为 `ios` / `macos` 时返回 Apple，`android` 返回 Material，`windows` 返回 WinUI 3，其余返回 NSH Gallery。

`bun run theme:build` 从解析后的 spec 单向导出三样东西。运行时只读 `theme.json` 与 TypeScript spec：

| 产物                       | 用途                                     |
| -------------------------- | ---------------------------------------- |
| `theme.json`               | NSH `setTheme` 与 Tailwind 读的 CSS 变量 |
| `{light,dark}.tokens.json` | W3C DTCG 2025.10 交换文件，运行时不读    |
| `DESIGN.md`                | 随 registry 分发的设计说明，生成，不手改 |

解析后的全表是 [`theme-values.md`](theme-values.md)（`bun run docs:semantics` 生成，不手改）。写一套新主题的步骤见 [`skills/shadcn-nsh/SKILL.md`](../skills/shadcn-nsh/SKILL.md)，八个轴各取值的效果见 [`customizing.md`](../apps/website/content/docs/customizing.md)。

## 核心主题与风格预设

主题就是一份配置。随库分发的主题分两级，`packages/theme/themes/index.ts` 的 `CORE_THEMES` 与 `STYLE_PRESETS` 是名单的真源：

| 级别                 | 主题                                                                                                                                | 承诺                                                                                           |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **核心主题**（5 套） | `nsh-gallery`、`shadcn`、`apple`、`material`、`winui`                                                                               | 优先还原并保证：每个组件、浅色与深色、各平台都对照原设计语言验收                               |
| **风格预设**         | `heroui`、`coss`、`solid-glass`、`bisel`、`win98`、`winxp`、`arwes`、`system-css`、`retroui`、`webtui`、`omarchy`、`glisse`、`aqua` | 只保证核心控件（按钮、字段、选择、开关、列表、菜单、卡片、对话框）像原组件库，其余组件取推导值 |

规则：

- **冲突时核心主题优先。** 不为预设改核心主题的取值、几何或画法，也不为预设放宽交互基线（[`baseline.md`](baseline.md)）。
- **预设只有配置。** 预设的差异全部写在 `themes/<id>/index.ts`；组件与运行时不按主题 id 分支。契约表达不了的（切角、点阵、位图边框、自带字体、声音）记进该预设 README 的「有意取舍」。
- **预设不单独构成加槽的理由。** 新槽仍要过[加槽的门槛](#加槽的门槛)，并且不改变核心主题的画法。
- **门禁相同。** 预设同样过 `check:theme`（构建、lint、对比度）与单测；原库本身低于对比度下限的配色，调到达标，或写明出处的 `ContrastWaiver`。
- **写明出处。** 预设的 README 写原组件库的地址、取值来源与取舍；仓库 `README.md` / `README.zh.md` 的预设表带原库地址，改编自第三方的取值在 `NOTICE` 列出版权。

## 垂直四层架构

```mermaid
flowchart TB
  subgraph L1 ["L1 范式组合层 · ThemeParadigm（8 个正交创作轴）"]
    direction LR
    P_Elev["corner · size · border · borderContrast\nshadow · interaction\nspeed · bounce"]
  end

  subgraph L2 ["L2 语义规范层 · ThemeSpec"]
    direction LR
    S_Tok["tokens\n19 调色板键 + 派生前景与图表 + 圆角 + 字体"]
    S_Met["metrics & elevation\n双端尺寸刻度 + 投影表"]
    S_Surf["surfaces（7 个结构面）\n填充 + 材质通道"]
    S_Ctrl["controls（19 组槽位）\n支持 { surface } 引用材质"]
    S_Mot["feedback & motion\n光影动力学 + 弹簧 + 转场预设"]
  end

  subgraph L3 ["L3 响应式编译层 · Runtime Memo"]
    Epoch["epoch = selectedTheme × colorScheme × pixelRatio × shadersAvailable × reduceMotion（5 个信号）"]
    Compiler["compileSurfaceLayer()\n按当前档位产出 ViewStyle + platformProps"]
    Epoch --> Compiler
  end

  subgraph L4 ["L4 渲染原语与产物层"]
    direction LR
    Out_CSS["theme.json（L0 基线）\nCSS 变量"]
    Out_Space["SurfaceFrame\n表面与控件面的唯一渲染器"]
    Out_Time["ThemeTransition\n全屏主题转场唯一渲染器"]
  end

  L1 -- "expandParadigm()" --> L2
  L2 -- "theme:build" --> Out_CSS
  L2 --> L3 --> Out_Space & Out_Time
```

| 层级                | 模块路径                                          | 职责边界                                                                                                                                                                                                                                                                                                                |
| ------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **L0 基线输出层**   | `theme.json`                                      | 92 个共享变量（7 个字体 / 圆角 / scrim，加 85 个数值、字号、焦点与时长）与明暗各 28 个语义色（19 个调色板键、4 个配对前景、5 个图表系列），供 Tailwind 类名与纯 CSS 兜底消费                                                                                                                                            |
| **L1 范式组合层**   | `packages/theme/paradigm.ts`、`seeds.ts`          | 8 个正交的创作轴：`corner`（圆角）、`size`（尺寸档位）、`border`（边宽）、`borderContrast`（边显隐）、`shadow`（阴影深度）、`interaction`（交互反馈）、`speed`（时长与切换）、`bounce`（弹簧与按压形变）；以及 3 个连续旋钮 `seeds`（`radius`、`controlHeight`、`duration`）。两者展开后都不留在解析后的 `ThemeSpec` 上 |
| **L2 语义规范层**   | `packages/theme/schema.ts`                        | 解析后的完整 `ThemeSpec`。`SurfaceLayer` 是不透明底色加可选的 `glass`（见下文「材质」）；`sheen` 是内光通道                                                                                                                                                                                                             |
| **L3 响应式编译层** | `packages/theme/runtime/*`                        | `epoch` 订阅 `selectedTheme`、`colorScheme`、`pixelRatio`、`shadersAvailable`、`reduceMotion` 五个信号。任一变化，整张派生缓存表作废重算；`compileSurfaceLayer` 直接产出对应档位的样式与 uniform                                                                                                                        |
| **L4 渲染原语层**   | `packages/ui/lib/surface-look.tsx` / `motion.tsx` | 表面统一经 `<SurfaceFrame>` 渲染，主题切换统一经 `<ThemeTransition>`；组件层不写主题 ID 分支                                                                                                                                                                                                                            |

## 两层数据契约与稀疏合并

**`theme.json`。** `compileNshTheme()` 只写出以下键：

`cssVars.theme`（92 个，明暗共用）：

| 键                                      | 来源                                              |
| --------------------------------------- | ------------------------------------------------- |
| `font-sans` / `font-mono`               | `tokens.font`，缺省 `system-ui` / `monospace`     |
| `radius`                                | 与 `radius-md` 相同，等于 `tokens.radius.control` |
| `radius-md` / `radius-lg` / `radius-xl` | `control` / `container` / `modal`，单位 px        |
| `scrim`                                 | `tokens.fixed`                                    |
| 数值、字号、焦点与时长（85 个）         | 见下表                                            |

**数值、字号、焦点与时长（85 个）。** 分档的值始终写两份，即使两档相等：裸名是指针档，`-touch` 是触屏档。

| 分组       | 键                                                                                               | 来源与单位                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| 高度       | `height-{sm,md,lg}`、`height-{sm,md,lg}-touch`                                                   | `metrics.height` 两档，px                                                                                          |
| 图标       | `icon-{sm,md,lg}`、`icon-{sm,md,lg}-touch`                                                       | `metrics.icon` 两档，px                                                                                            |
| 密度       | `density-{pad,gap}`、`density-{pad,gap}-touch`                                                   | `metrics.density` 两档，px                                                                                         |
| 控件间距   | `control-{padding,gap}`、`control-{padding,gap}-touch`                                           | `metrics.control` 两档，px                                                                                         |
| 列表项     | `item-{inset,pad,bleed}`、`item-{inset,pad,bleed}-touch`                                         | `metrics.item` 两档，px                                                                                            |
| 命中区     | `hit`、`hit-touch`                                                                               | `metrics.hit` 两档，px                                                                                             |
| 字号与行高 | `text-<role>`、`text-<role>--line-height`、`text-<role>-touch`、`text-<role>-touch--line-height` | `micro` / `caption` / `detail` / `body` / `label` / `title` / `headline` / `display`，`SHARED_TYPE_SCALE` 两档，px |
| 字重与字距 | `text-<role>--font-weight`、`text-<role>--letter-spacing`                                        | `metrics.typography[role]`，字重无单位、字距 px；不分档                                                            |
| 描边与焦点 | `stroke-hairline`、`stroke-control`、`focus-width`、`focus-offset`                               | `metrics.stroke` 与 `feedback.focus`，px                                                                           |
| 时长       | `duration-{instant,fast,base,slow,slower}`                                                       | `motion` 各角色时长，无单位毫秒字符串（如 `"180"`）                                                                |

字号变量绝不叫 `font-size-*`：NSH 把 `font-*` 读成字体族。

`theme.json` 里的数值可以直接在类名里读，例如在 `cssVars.theme` 把 `height-md` 改成 `40px`、`height-md-touch` 改成 `48px` 后使用 `h-(--height-md)`；组件经 `metrics.height.md` 读到同一个值。**编辑 `theme.json` 只改构建时主题**：`selectTheme(theme)` 换掉整套主题，不会与编辑后的 `theme.json` 合并；它也绕过了 `defineTheme()` 的检查（4pt 网格、触屏不小于指针等），这些检查只发生在 TypeScript spec 经 `defineTheme()` 编译时。反过来，应用改构建时主题复制来的 spec 里这些数值时，要同时改 `theme.json` 的同名键（与颜色、圆角一样），否则仍以旧 token 为准。

`cssVars.light` 与 `cssVars.dark` 各 28 键。19 个调色板键来自 `tokens.light` / `tokens.dark`：`background`、`card`、`popover`、`muted`、`foreground`、`muted-foreground`、`primary`、`primary-foreground`、`primary-ink`、`secondary`、`accent`、`border`、`line`、`input`、`ring`、`info`、`success`、`warning`、`destructive`。`primary` 是主操作的填充；`primary-ink` 是强调色当墨用的角色（链接、图标、指示条、选中标记、焦点边与 caret），调色板里可选，缺省 `var(--primary)`。其余是编译出的派生键，每个面都有配对的墨色：

- `card-foreground`、`popover-foreground`、`secondary-foreground`、`accent-foreground`：调色板里可选，缺省 `var(--foreground)`。
- `chart-1` … `chart-5`：调色板里可选，缺省依次为 `var(--primary)`、`var(--info)`、`var(--success)`、`var(--warning)`、`var(--destructive)`；设计语言有自己图表色的主题写上（shadcn/ui）。

`scrim` 与圆角、字体一样放在 `cssVars.theme`，不随外观变。照片与媒体的底、以及盖在上面的浅色字，是 `packages/theme/media.ts` 的 `MEDIA_GROUND` / `MEDIA_INK` 常量，不进 `theme.json`，也没有对应的 Tailwind 类。`Plot` 在深色格上用页面自己的墨色：亮色下 `data-dark:text-background`，暗色下 `dark:data-dark:text-foreground`。`sidebar-*` 不在契约里，任何主题都不导出；`check:sidebar`（`bun scripts/lint/sidebar.ts`）在产品与应用里拒绝这些类名与变量。

**`ThemeSpec`。** 颜色以外的外观源在 `ThemeSpec`；其中 `metrics`、字号、焦点与 `motion` 时长也编译进 `theme.json`（运行时 token 优先、spec 兜底），其余字段仍只在 spec：

| 字段        | 内容                                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accent`    | `"theme"`（默认，用主题自己的 `primary`）或 `"system"`（跟随平台系统强调色）                                                                      |
| `tokens`    | 上面的调色板，外加 `tintAlpha` 与可选的 `tints`                                                                                                   |
| `metrics`   | `pointer` / `touch` 两档的高度、图标、密度、控件 padding、行 inset 与列表上下留白、命中区，以及 `stroke`（发丝与控件线，按密度取整）与字重 / 字距 |
| `elevation` | 每种外观的影子刻度：`sm` / `md` / `lg` / `xl` / `inset`，可选 `edgeSurface` / `edgeAccent`                                                        |
| `surfaces`  | 7 个结构面（`card`、`chrome`、`inset`、`overlay`、`modal`、`hint`、`glass`；`chrome` 是页面旁的窗口框层：侧边栏与它上方的标题栏带，无投影）       |
| `feedback`  | `hover` / `press` / `focus` / `disabled` / `passive`                                                                                              |
| `motion`    | 四档时长、弹簧、入场与主题切换预设                                                                                                                |
| `controls`  | 19 组控件槽                                                                                                                                       |
| `meta`      | 给人读的概述、对比度豁免 `contrastWaivers`、不上格尺寸的 `scaleCitations`                                                                         |

**系统强调色。**

- `accent: "system"` 的内置主题 Apple、Material、WinUI 3 运行时读 NSH 的 `accentColor()`；值为 `null` 时或在 Web 上用主题自己的 `primary`（Web 上 `accentColor()` 分不出用户设置与浏览器默认）。
- 要固定品牌色，在 patch 的 `tokens.light.primary` / `tokens.dark.primary` 显式写 `primary`：该 patch 解析为 `accent: "theme"`，除非同时写了 `accent: "system"`；`nsh-gallery` 与 `shadcn` 默认 `accent: "theme"`。
- 替换系统色时 `primary` 取系统色，`primary-foreground` 取白（白对系统色达到 `3:1` 时；达不到如黄色则按对比度选白或近黑）；`ring` 与 `primary-ink` 在同色相上调整明度直到对各个面达到非文字 `3:1` / 文字 `4.5:1`，`tints.primary` 等派生色一并重算。
- 系统色变化经响应式值触发重新应用主题，运行时缓存随 `accentColor()` 失效。
- `packages/ui/system-*` 把 `accentColor` 设为当前主题的 `primary`。

**合并顺序与稀疏规则。**

- `defineTheme` 的合并顺序：被扩展的主题，然后 L1 `paradigm`（`expandParadigm` 展开八个正交轴，不留在解析后的 spec 上），然后 `seeds`（从展开后的基座派生，不留在解析后的 spec 上），然后这次调用自己的 L2 字段，L2 胜出。
- 合并只有一份实现（`packages/theme/merge-spec.ts` 的 `mergeSpec`），`defineTheme` 与 `expandParadigm` 都走它。
- 弹簧参数、时序对、`{ color, alpha }`、`{ tint }` 均为原子值整份替换；`surfaces.<role>` 逐字段稀疏合并，`sheen` 数组仍整份替换。
- 稀疏覆写只写差异：与继承值相同的行会被 `check:theme` 拒绝，`tokens.light` / `tokens.dark` 的调色板整份写出，不在此列。

**`seeds` 旋钮。** 只写想动的旋钮，按差值派生，保留主题比例（`packages/theme/seeds.ts`）：

- `radius` 取与 `tokens.radius.control` 的差 Δ，`control`、`container`、`modal` 与 `controls` 里每个数字 `SlotCorner`（`Tiered` 两档、`sm` / `md` / `lg` 各档都算）同加 Δ 并下限 0，`curve` 与 `"control"` / `"container"` / `"full"` 引用不动。
- `controlHeight` 给 `md`（数字只动 `pointer`，或 `{ pointer, touch }` 分档），`sm` / `lg` 保持原距 `md` 的步长；结果不在 4pt 网格、`sm < 16` 或 `touch < pointer` 时 `defineTheme` 抛 `RangeError`。
- `duration` 取与 `motion.base.duration` 的比 k，把 `instant` / `fast` / `base` / `slow` / `slower` 与 `presets.themeSwitch.duration` 的时长乘 k 后四舍五入到整毫秒（`themeSwitch` 为 0 仍是 0），easing 与弹簧不动。
- `inheritedSpec` 返回已应用 `seeds` 的基座，重复行检查按派生后的值判定。

`tokens` 有一条例外：patch 带了 `light` 或 `dark` 时，被扩展主题的 `tints` 不再继承，`primary-ink` 回到 `var(--primary)`；该侧的调色板里未写出的派生墨色（`card-foreground`、`popover-foreground`、`secondary-foreground`、`accent-foreground`）也不再继承、按新调色板回到 `var(--foreground)`，写出的仍保留；另一侧没换调色板就照常继承。只改 `font`、`radius` 或 `fixed` 这类不带调色板的 patch 照常继承。

**运行时读取。** 组件不读 JSON。颜色用 `colors` / `tints` / `chart`，槽用 `control(name)`，都在 JSX 或 getter 里读。尺寸、字号、字重 / 字距、描边、焦点与时长经 `readNumberToken()`：先读 `theme.json` 的 token，值是有限数字就用它，否则用 spec 的值（没有 `theme.json` 或只写了部分键也能工作）。先取 token 再做终端行高 / 列宽换算与 `snapStroke`；分组 `metrics.*` 按 epoch 缓存，同一 epoch 内返回同一对象。所有面统一由 `resolveSurface(request)` 解析，`resolveSurface` 按主题、外观、系统色与输入档位缓存，同一请求返回同一对象；取面写法见 [`component-authoring.md`](component-authoring.md#层级)。

## 颜色、对比度、圆角、线宽与刻度

颜色只来自角色；组件、`lib` 与演示不写颜色字面量。

- 带透明度写 `oklch(L C H / a)` 或 `{ color, alpha }` / `{ tint, alpha }`。
- 由角色推导的颜色写相对该角色的表达式，不写死：`oklch(from {primary} calc(l + 0.03) c h / 0.12)`，通道是关键字（`l` / `c` / `h`，alpha 为 `alpha`）、数字或 `calc(<关键字> +|-|* <数>)`；运行时解析 token 后求值成 `oklch(…)`，解析不了保留原表达式。
- 调色板条目（`tokens.light` / `tokens.dark`）也可用同样的相对颜色，但只能引用 `{primary}`：`oklch(from {primary} <L> <C> <H>)`，`primary` 本身保持普通颜色，`defineTheme` 拒绝其他引用或不完整写法。
- 调色板保留源表达式，编译 `theme.json`、系统强调色、运行时颜色读取与对比度检查都在读取时按该侧 `primary` 求值，所以系统色或 patch 改了 `primary` 后中性色随之重染。
- `tints.primary|info|success|warning|destructive` 默认由 `tintAlpha` 从对应角色算出；主题可在 `tokens.tints` 改成实色（Material 的 tonal container、WinUI 的浅底）。

**组件不自己调透明度。** 颜色分量只在主题里有一个来源：状态底用 `tints.<tone>`，中性叠层用 `accent` / `border` / `line` / `feedback`（悬停、按下、禁用）。已由 `feedback` 给出的不透明度照旧读它；例外还有照片上的 `MEDIA_INK`、渐隐到 0 的渐变、图表数据系列自己的颜色，以及 `field-edge` 为保持 `outlineStyle: solid` 的 `0.004`。`code-block` 的高亮行仍是 8% 的 `foreground`。

**键先取 NSH 的。** NSH 主题已有的键能承载就不加自己的键。

- 强调色两个：`primary` 是主操作填充；`primary-ink` 是当字用的强调（链接、当前页、选中标记、指示）与 `Tone` 的 `"primary"`，缺省等于 `primary`。
- 焦点环与控件边仍由 `ring` / 控件槽决定。
- 没有另一个 `brand` 或 `accent` 色调。
- 安静的字只有一级，用 `muted-foreground`；凸起控制面与控制悬停取 `secondary`。
- `theme.json` 带全 NSH 自己主题的键（`card-foreground` 这类配对墨色与 `chart-*`），不带 `brand` 与 `sidebar-*`（`theme-contract.test.ts` 的 `REMOVED` 拦下它们回来），也没有 `surface`、`faint` 这类本库自加的键。

**身份色**：`identityColor(key)` 把一个键（人名、标签、频道名）哈希到十二个等距 OkLCH 色相之一，返回 `{ background, foreground, border }`，同一亮度与彩度，文字在两种外观下都过 AA。色相属于键，不属于主题；亮度跟外观（亮 / 暗）走。它是主题层的角色，组件只调用，不自己算色。

`bun run theme:contrast` 查 WCAG 2.2 对比，每一对带自己的 `required` 档。对子按主题角色命名，不按组件：

- **文字**与它所在的面至少 `4.5:1`（1.4.3）。强调色当字也是文字：`primary-ink` 对 `background` / `card` / `popover`。图标随所在文字角色一起查，不单列。
- **配对墨色**各自与它的填充成为一对：`card-foreground` / `popover-foreground` / `secondary-foreground` / `accent-foreground` 对各自的面。
- **非文字**至少 `3:1`（1.4.11）：焦点环 `ring` 对 `background` / `card` / `popover`；画出来的控件边（`controls.field.edge`、`controls.choice.edge`）对 `background` / `card`，但只在控件的填充**不**与所在的面分离（达不到下面的填充分离门槛，或没有填充）时才查。边为 `"none"` 的纯填充控件不查边。
- **填充分离**：选中或悬停的填充与 `background` / `card` / `popover` 的 OKLCH 亮度差至少 `0.015`，没有豁免。
- **豁免**：平台官方画法或主题有意的外观低于所在档的对子写在该主题的 `meta.contrastWaivers`（`fg`、`bg`、`source`）。不再失败的豁免或指向不存在的角色都是错误。

圆角三层：控件 `radius-md`，卡片与弹出层 `radius-lg`，对话框 `radius-xl`，且 `control ≤ container ≤ modal`。`tokens.radius.curve` 是 `continuous`（连续曲率）或 `circular`。嵌套的面用 `rounded(outer, inset)` 收成同心圆角。按钮角不单走层圆角：`controls.button.corner` 可以是点数、`"control"` / `"container"`，或 `"full"`（胶囊，`999`）。

线宽两档：`stroke.hairline` 是最细的一条线，`stroke.control` 是控件边。主题写在点（pt）上，运行时再按屏幕密度落到设备像素：点值小于 `1` 就是恰好一个设备像素（`1 / pixelRatio()`），`1` 及以上按 `Math.round(x * pixelRatio()) / pixelRatio()` 取整、最小一个设备像素，`0` 是不画。控件槽的边宽（`choice.edge.width`、`switch.edge.off` / `on`、`dot.edge.width`、`track.edge.width`）与 `insetEdge` / `outerEdge` 的线同样经过这一步；组件只读取整后的值，不自己算。

不设平台字阶。

- 八个角色（`micro`、`caption`、`detail`、`body`、`label`、`title`、`headline`、`display`）的字号与行高是共享的 `SHARED_TYPE_SCALE`（指针 / 触屏各一套，触屏不小于指针）。
- 主题只覆写 `metrics.typography` 的 `fontWeight` 与 `letterSpacing`。
- 字族默认系统字体；要换才写 `tokens.font`。
- 组件用 `font.size(role)` / `typeClass(role)` 取字号与字重，不写 `text-sm` 之类的固定类或 `fontSize: 12`；确实要为某一处固定时标 `// font: <原因>`。

`metrics` 的指针与触屏尺寸在 4px 格子上，触屏不小于对应的指针档。`hit.pointer` 是 `0`，`hit.touch` 至少 `44`。间距取 `4 / 8 / 12 / 16 / 24 / 32`，平台官方的例外写进 `meta.scaleCitations`。`item.inset` 是行的填充相对列表边的缩进，`item.bleed` 是列表首行之上与末行之下的留白：行不缩进的主题（Material、Apple 的触屏档）靠它让首末行避开容器的圆角，其余主题与 `inset` 同值。

**控件高度是同一组刻度。** `metrics.height` 的三档（`controlHeight.sm` / `.md` / `.lg`）是所有控件行的高度：`Button`、`IconButton`、`Toggle`、日历的一格和字段（`Input`、`Select`、`Combobox`、`NumberInput`、`DatePicker`、`ColorFields`、`TimeField`）都取同一档，默认是 `md`。`IconButton` 的 `xs` 没有自己的档，取 `sm` 下 4 点。字段不另读 `hit.touch`：触屏上它和按钮一起走该主题的触屏档。

## 线、边与行状态

**一条线只有一个角色。** 按它围住什么分四种，组件不自己发明线的颜色与粗细：

| 角色     | 围住什么                                                                                  | 取值                                                                                                                 |
| -------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `border` | 一个形状的外框：卡片、弹出层、菜单、对话框、sheet、表格与树的框                           | 表面角色的边，`stroke.hairline`；容器不写 `border border-border` 自己画框                                            |
| `line`   | 同一个面上的分隔：`Separator`、表格的表头 / 行 / 表尾横线、列表分隔、工具栏与菜单的分隔线 | `stroke.hairline`，永远不是阴影                                                                                      |
| `input`  | 控件的轮廓：字段、选择器触发器                                                            | `stroke.control`                                                                                                     |
| `ring`   | 焦点                                                                                      | `ring` 色，宽度、画法（`solid` / `halo` / `double`）与 `halo` 透明度（`haloOpacity`，默认 `0.3`）取 `feedback.focus` |

**`line` 可见但安静。** 叠在 `background`、`card`、`popover` 与 chrome 面上的对比度落在 1.15 到 1.65 之间（亮暗两种外观都一样），`check:theme` 的不变量 7c 检查。

**状态不画成线。** 选中、悬停、焦点都不靠在形上添一条边来表示：表格里选中的单元格用填充或 `ring` 的内描边，行按下面的表取值。线只用来围住和分隔。

**边与影只有一个来源。** 一个容器（卡片、弹出层、菜单、对话框、sheet、表格、树）的边和投影都来自它的表面角色：边取角色的 `border`（材质自带 `edge` 时取材质的 `edge`，见「材质」里的玻璃边），投影取同一角色在 `elevation` 轴上的那一档。组件不为容器另加边，也不自己叠影；`resolveSurface({ role, elevation: false })` / `resolveSurface({ layer, elevation: false })` 就是去掉投影的那一份，给内联在页面上的面用，同一面在一屏里只出现一次影。菜单在手机上的 sheet 取 `modal` 面，和桌面的弹出层一样有边与影。

**行状态。** 行的高亮只有一个来源：

| 状态                                                   | 取自                                                                             |
| ------------------------------------------------------ | -------------------------------------------------------------------------------- |
| 悬停                                                   | `list.item.hover`（前景色状态层，不用 `accent`）                                 |
| 临时高亮（键盘或指针在持久列表、树、表格与日历）       | `list.item.highlight` + `list.item.edge`                                         |
| 临时高亮（键盘或指针在弹出选项、Command 行与菜单行）   | `list.option.highlight` + `list.option.edge`                                     |
| 弹出选项的已选行                                       | `list.option.selected`，加 `list.item.selectedMark` 的标记                       |
| 持续选中（Listbox、Tree、表格行、侧栏项）              | `list.item.selected`；行内文字保持 `foreground`；键盘焦点用 `ring` 的内描边      |
| 持续选中在指针下                                       | `list.item.selectedHover`（比 `selected` 更重一档）；行内文字仍保持 `foreground` |
| 强选中（日历的一格、打开的开关、分段控件选中的那一段） | `primary`                                                                        |

组件不为行写 `bg-accent` 或 `bg-primary/15`，一律取 `control("list")` 的 `highlightClass` / `selectedClass` / `selectedFillClass` / `hoverClass` 与 `itemRadius()`。

- 弹出选项的持久选中铺 `list.option.selected`（比高亮轻一档；触屏 sheet 不铺，只留标记），按 `list.item.selectedMark` 留标记（`check` 尾随对勾，`pill` 前置 3×16 强调竖条，WinUI 用后者）；Command 行只报语义；弹出选项（含 Combobox）最小行高取 `list.item.rowHeight` 的 `title` / `detail`。
- 临时高亮铺 `list.option.highlight`，菜单行也读它；官方画廊是品牌着色 wash；Apple 是实心 `primary`（AppKit 菜单当前行），行内标题、备注、图标、标记与危险色一并换成 `primary-foreground`（`control("list").option.contentInk`，组件经 `currentRowInk` 取）；其余主题是前景色透明叠加。只想换文字颜色时写 `list.option.ink`（Omarchy 用 `primary-ink`）；不写时实心 `primary` 高亮自动用 `primary-foreground`，其余保持行自己的墨色。
- 持续列表的悬停、临时高亮与选中都是前景色中性状态层，不用 `accent` 或 `primary` 着色，行内文字保持 `foreground`；要彩色选中由应用在行上设置。
- 各主题的 `list.item.edge` 与 `list.option.edge` 都是 `none`：行不描边。

**系统选中材质（`list.item.selectedMaterial`）。** Apple 写 `"system"`：macOS 上 Listbox 行（侧栏导航也是它）与 Tree 的默认行选中时，用系统的 `selection` 材质（`withinWindow`）代替 `list.item.selected` 填充，悬停在材质上叠 `list.item.hover`。组件读 `control("list").selectedRow` 的 `class` 与 `platformProps`；只收 class 的行（`DataTable`、应用自绘的树行）读 `selectedClass`，保持填充。其他平台与主题、弹出选项、日历格、分页都用填充。

## 表面：role、layer 与材质

| 词                                 | 回答的问题                                   | 谁定                                                  | 在哪                                              |
| ---------------------------------- | -------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------- |
| **surface role**（表面角色，7 个） | 这是哪一种面：卡片、井、侧栏、菜单、对话框…… | **主题**填每个角色的值                                | 主题 spec 的 `surfaces.<role>`                    |
| **layer**（层级，8 个）            | 这块面浮在第几层、挂在什么宿主上             | **本库**，固定，不进主题                              | `packages/theme/runtime/layers.ts` 的 `LAYERS`    |
| **material**（材质）               | 半透明的面在这个平台上怎么画                 | 主题写材质名与 `tint`，**运行时**按材质表与平台选画法 | `surfaces.<role>.material` → `materialMode`       |
| **control face**（控件面，2 个）   | 控件自己的填充：实心、选中、静止凸起         | **主题**填值                                          | 主题 spec 的 `controls.face.<face>`，**不是表面** |

```mermaid
flowchart LR
  T["主题 surfaces.&lt;role&gt;<br/>底色 · 墨色 · 边 · 投影 · material"] --> R["7 个 surface role"]
  L["LAYERS（本库固定）<br/>layer → role + 宿主"] --> R
  R --> A["resolveSurface({ role })<br/>页面里的面"]
  R --> B["resolveSurface({ layer })<br/>浮在页面上的层"]
  B --> P["按平台 × 宿主选画法<br/>窗口材质 / 系统玻璃 / 原生材质 / 不透明"]
  A --> C1["Card、CodeBlock、Plot……"]
  P --> C2["Dialog、Popover、Toast、Tooltip、侧栏……"]
  F["主题 controls.face.&lt;face&gt;<br/>primary · raised"] --> G["controlFace(face)<br/>控件的填充，无材质、无层级"]
  G --> C3["Button、Checkbox、Switch、Select 框、DockArea……"]
```

控件的填充（实心按钮、选中的选择框、静止的凸起按钮与 chip，以及悬在内容上的小控件 DockArea、RefreshIndicator、不透明的 Carousel 箭头）是控件面，不是表面：它们没有层级、不带材质，不要把它们加回 `surfaces`。

### 7 个表面角色

角色分两族：页面里的 2 个（in-flow，不带材质）与浮层的 5 个（layer 角色，可带材质）。控件的两个面（`primary`、`raised`）另有 `controls.face` 契约，见下文[控件面](#控件面controlsface-的-2-个角色)。

| 角色      | 语义                                                | 怎么取                                                                                                    | 本库里的使用者                                                  | 材质               |
| --------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------ |
| `card`    | 承载内容的面：卡片、分区                            | `resolveSurface({ role: "card" })`                                                                        | Card、Alert、Table、Tree、DiffView、SwipeActions 行底           | 不允许             |
| `inset`   | 沉入宿主的面：字段、轨道、井                        | `resolveSurface({ role: "inset" })`                                                                       | CodeBlock、Item 凹槽、TitleBar 搜索框、Plot                     | 不允许             |
| `chrome`  | 页面旁的窗口框：侧栏与它上方的标题栏带；无投影      | `resolveSurface({ layer: "chrome" })`                                                                     | SplitView 侧栏                                                  | 允许               |
| `glass`   | 照片或媒体上的控件                                  | `resolveSurface({ layer: "dock" })`                                                                       | Carousel 悬浮钮、ImageViewer 工具条                             | 允许（含系统玻璃） |
| `modal`   | 页面等它的面：对话框、sheet、触屏菜单               | `resolveSurface({ layer: "modal" })` / `popupHost(resolveSurface({ layer: "modal", host: "popup" }))`     | Dialog、Sheet；触屏上的 Menu、Select、Combobox、DatePicker 面板 | 允许               |
| `overlay` | 页面浮在其下的面：菜单、popover、select 列表、toast | `popupHost(resolveSurface({ layer: "popover", host: "popup" }))` / `resolveSurface({ layer: "toast" })`   | Popover、HoverCard、ColorPicker、桌面菜单与列表、Toast          | 允许               |
| `hint`    | 小提示面；与页面同向还是反色由主题定                | `popupHost(resolveSurface({ layer: "tooltip", host: "popup" }))` / `resolveSurface({ layer: "tooltip" })` | Tooltip、Plot 读数                                              | 允许               |

layer 与 role 的对应（完整列见下文[层级与材质](#层级与材质)）：`base` → 组件自选 2 个 in-flow 角色之一；`sticky` → 无角色（页面底 + 分割线）；`chrome` → `chrome`；`dock` → `glass`；`modal` → `modal`；`popover` → 桌面 `overlay`、触屏 `modal`；`toast` → `overlay`；`tooltip` → `hint`。

### 一个角色能配什么

`surfaces.<role>` 每一项都是同一组字段，可以两种外观共用，也可以拆进 `light` / `dark`：

| 字段                                    | 作用                                                                                                                                                                                                              |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `background`                            | 底色，**必须不透明**（材质另走 `material`）                                                                                                                                                                       |
| `foreground`                            | 面上的墨色                                                                                                                                                                                                        |
| `gradient`                              | 画在底色上的渐变                                                                                                                                                                                                  |
| `border` / `borderTop` / `borderBottom` | 边与单侧描边                                                                                                                                                                                                      |
| `shadow` / `sheen`                      | 外投影与内高光                                                                                                                                                                                                    |
| `elevation`                             | Android 高度                                                                                                                                                                                                      |
| `material`                              | 仅 `chrome` / `overlay` / `modal` / `hint` / `glass`：材质名（`clear` / `glass` / `mist` / `frosted` / `acrylic` / `smoked` / `mica`……或主题覆盖/自定义的名称）；`null` 表示不用材质、总是 Solid，见[材质](#材质) |

省略的字段取中性值（无渐变、无投影、无材质）。

**`chrome` 的两种边线。** `surfaces.chrome.border` 是侧栏对着页面的那条边：SplitView 侧栏取它，写 `null` 时不画边（WinUI、Material）。`surfaces.chrome.borderBottom` 是标题栏、SplitView 页头与 NavStack 页头下面的线：写 `null`（或 `"transparent"`）时不画线（Apple、WinUI、Material），写颜色时以 `stroke.hairline` 画（shadcn、NSH Gallery）。头部没有底线时，滚动内容贴着头部落下，应由该滚动区声明渐隐：库组件持有的、位于该头部下方的滚动区由该组件传入 `fadingEdgeLength={{ start: 12 }}`（当前这些头部不持有滚动区）；应用自己的滚动区同样传 `fadingEdgeLength={{ start: 12 }}`（有线时省略）。

### 控件面：`controls.face` 的 2 个角色

`primary` 与 `raised` 不是表面角色，不进 `surfaces`，也不参与层级材质。它们是控件自己的面，写在 `controls.face.primary` / `controls.face.raised`：前者是品牌自己的面（实心按钮、开启的开关、选中格），后者是高出页面的小面（静止的按钮、chip、pill）。两者共用[一个角色能配什么](#一个角色能配什么)里的字段（`background`、`foreground`、`gradient`、`border` / `borderTop` / `borderBottom`、`shadow`、`sheen`、`elevation`），可分别写进 `light` / `dark`；不支持 `material`，`background` 仍须不透明。控件槽位里的面写 `{ face: "primary" }` 或 `{ face: "raised" }` 引用它们，由 `controlFace()` 解析成带角色的控件面；`resolveSurface({ role })` 不接受这两个名字。

## 材质

**材质表是系统材质与 CSS 材质的唯一描述。** 每个表面角色都有一块不透明底色（`SurfaceLayer.background` 必须解析成 alpha ≥ 0.999 的颜色，`scripts/theme/invariants.ts` 拒绝半透明底色）；材质是可选的第二通道，只写材质名：

```ts
interface MaterialFields {
  glass?: "regular" | "clear"; // 支持的平台画系统玻璃；省略不画玻璃
  ios?: BackdropMaterial; // iOS 的 backdropMaterial 名称；根材质必填
  macos?: NonNullable<MacOsBackdrop["material"]>; // macOS 语义材质名；省略按层级取默认
  blur?: number; // CSS 档的 backdropFilter 模糊半径（px）；根材质必填
  saturate?: number; // CSS 档的饱和度倍数；根材质必填
  opacity?: { light: number; dark: number }; // CSS 档填充不透明度；根材质必填，运行时再抬到阅读/Linux 下限
  tint?: TintExpr | { light: TintExpr; dark: TintExpr }; // 颜色，或 { fill: alpha } 即该层自己的底色；省略时原生由系统着色、CSS 填充不染
}

type MaterialDefinition = MaterialFields &
  (
    | { extends: string }
    | {
        extends?: undefined;
        ios: BackdropMaterial;
        blur: number;
        saturate: number;
        opacity: { light: number; dark: number };
      }
  );

type MaterialOverride = MaterialFields;

interface Material extends MaterialFields {
  name: string;
  ios: BackdropMaterial;
  blur: number;
  saturate: number;
  opacity: { light: number; dark: number };
}
```

- **材质表**：`packages/theme/materials.ts` 的 `materials` 是 7 个内置材质（`clear`、`glass`、`mist`、`frosted`、`acrylic`、`smoked`、`mica`）的唯一来源；`defineMaterials` 用 `extends` 复用已有材质，`materialOf(theme, name)` 给出某套主题下的结果（材质表加该主题的覆盖），字段 `tint` 支持按外观分写。`clear` 与 `glass` 是不带 tint 的玻璃类，`mist` / `frosted` 也是玻璃类，用该层自己的底色着色（`tint: { fill: alpha }`，反色的 tooltip 上同样成立）；`acrylic` / `smoked` / `mica` 不是玻璃类，其中只有 `smoked` 带 tint。是否玻璃类由有没有 `glass` 键判定。
- **表面只写材质名**：`surfaces.<role>.material: MaterialName | null`；`null` 或省略（主题继承到无材质时）表示不用材质，固定画 **Solid**，不随平台变化。`material` 的允许角色仍是 `chrome`、`overlay`、`modal`、`hint`、`glass`；`glass` 系统玻璃只在支持 Liquid Glass 且层级为 `chrome` / `dock`（角色 `chrome` / `glass`）时绘制。iOS `backdropMaterial` 始终配固定 30px 的 `backdropFilter`（`IOS_MATERIAL_BLUR_PX`），只在 `materialIntensity` 低于 0.5 时变小。
- **玻璃强度（`materialIntensity`）**：`0..1`，缺省 `0.5`，即材质表的原值。四种玻璃类材质（`clear` / `glass` / `mist` / `frosted`）的模糊、填充不透明度、自身底色的 `tint` 与 CSS 高光按它一起变：往 0 更透，往 1 更厚；`acrylic` / `smoked` / `mica` 不变。主题写 `ThemeSpec.materialIntensity` 定缺省（沿 `extends` 继承），应用用 `setMaterialIntensity(value | null)` 在运行时改，`null` 回到主题的值，`materialIntensity()` 读当前值。它管整个应用，不是组件参数。阅读层仍受下面的下限约束，所以弹层与对话框变化很小；`chrome` 与 `dock` 没有下限，低于 0.5 时文字可能不到 4.5:1，由应用自己取舍。主题写的值要过 `theme:contrast`。系统玻璃与 macOS / Windows 的系统材质没有连续强度，不跟着变；CSS 档不画折射。
- **`ThemeSpec.materials`**：主题或补丁只能覆盖材质表里已有的名字与字段，`defineTheme` 拒绝未知材质名、未知字段和非法值；覆盖按字段替换（`opacity`、`tint` 整项替换），多级 `extends` 通过 `mergeMaterial` 合并。表面不直接内联材质参数。
- **内置主题**：Apple 的 `chrome` / `overlay` / `hint` 用 `acrylic`，`modal` 用 `mica`，`glass` 用 `glass`；WinUI 3 的 `chrome` / `modal` 用 `mica`，`overlay` / `hint` / `glass` 用 `acrylic`；NSH Gallery 仅 `glass` 用 `glass`；Material 与 shadcn/ui 不带材质。七种内置材质及其平台参数、五套核心主题的角色选择见 [`theme-materials.md`](theme-materials.md)。
- **五档阶梯**：`materialMode` 依次是 `window` → `glass` → `native` → `css` → `opaque`（Solid）。前四档都画不了（或 `material: null`、嵌套、`options.terminal`）时使用 Solid —— 角色自己的不透明底，没有平台 props、没有 `backdropFilter`。**chrome 不写死 Solid**：它按同一阶梯落档，web、Windows 视图、Android 31+ 视图与 Linux 都能画 CSS 档，系统窗口/玻璃/原生可画时照常画。web 与 Linux 的 view 和 popup 都画 CSS，Windows 与 Android 31+ 只有 view 画 CSS。

**三层分工与新增材质。**

| 层             | 负责什么                                                                                    | 写在哪                                                                |
| -------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 材质表定义     | 每种材质的平台参数（系统玻璃、iOS 名称、macOS 名称、CSS blur/saturate/opacity、`tint`）     | `packages/theme/materials.ts` 的 `materials = defineMaterials({ … })` |
| 主题           | 每个表面角色选哪个材质名；需要时按名字覆盖已有材质的少量字段                                | `ThemeSpec.surfaces.<role>.material` / `ThemeSpec.materials`          |
| 使用处与运行时 | 只读解析后的 `material` 与 `materialMode`，决定 `glassEffect` / 平台 props / CSS 模糊与高光 | `packages/theme/runtime/surfaces.ts`、`layers.ts` 与组件              |

新增一个自定义材质：在材质表的 `defineMaterials` 里加一项——根材质写 `ios`、`blur`、`saturate` 与 `opacity`，子材质用 `extends` 复用父材质，可选 `glass` / `macos` / `tint`；`defineMaterials` 会保留键名的字面量类型并在未知父级或循环时抛错。主题在允许的角色上写这个材质名即可使用；使用处不内联材质参数，也不认识具体材质名。七种内置材质的用途见 [`theme-materials.md`](theme-materials.md#2-内置材质)。

### 层级与材质

**层级是库决定的结构，不进主题。** 主题只填 7 个 `SurfaceRole` 的值；运行时由层级通过 `LAYERS` 推出角色、宿主与平台材质通道（指针/触屏判断沿用运行时已有的平台读法）。`layerRole(layer)` / `layerHost(layer)` 按当前指针/触屏读表，`resolveSurface({ layer, nested: true })` 取有角色层解析后的表面；没有角色的 `base` / `sticky` 不走 `resolveSurface({ layer })`，只由组件在 in-flow 角色里选面或画页面底与分割线。

| 层级      | 角色（桌面 / 触屏）          | host 桌面 | host 触屏 | windowLevel | scrim | macOS backdrop material                                               |
| --------- | ---------------------------- | --------- | --------- | ----------- | ----- | --------------------------------------------------------------------- |
| `base`    | card/inset（组件自选）       | view      | view      | –           | –     | 无材质                                                                |
| `sticky`  | 无（页面 background + line） | view      | view      | –           | –     | 无                                                                    |
| `chrome`  | chrome                       | view      | view      | true        | –     | sidebar, behindWindow                                                 |
| `dock`    | glass                        | view      | view      | –           | –     | hudWindow, withinWindow                                               |
| `modal`   | modal                        | view      | view      | –           | true  | popover, withinWindow                                                 |
| `popover` | overlay / modal              | popup     | view      | –           | –     | 桌面 menu（popup，behindWindow，state active）；触屏走 modal 的 sheet |
| `toast`   | overlay                      | view      | view      | –           | –     | popover, withinWindow                                                 |
| `tooltip` | hint                         | popup     | view      | –           | –     | toolTip（popup，behindWindow，state active）                          |

- **7 个角色分两族。** in-flow：`card` / `inset`，没有材质；layer 角色：`chrome` / `overlay` / `modal` / `hint` / `glass`。`base` 层由组件在自己的 in-flow 角色里选面；`sticky` 没有角色，只画页面底与分割线。`overlay` 不再分 `popover` 与 `toast`，`glass` 不再分 `dock` 与媒体控件——同层共用同一个角色与材质定义。
- **投影表示离页面的距离，不是堆叠次序。** `shadow` 字段（`dock` `md`、`modal` `xl`、`popover` / `toast` `lg`、`tooltip` `sm`，其余 `null`）只供文档与断言使用。
- **scrim 只给 `modal`。** `windowLevel` 只给 `chrome`（侧栏与标题栏带，下面没有应用页面内容）。
- **放置规则。** 桌面上锚定的浮层用 `popup` 窗口；无锚点的或触屏上的画进最上层 `modal` 层，没有 `modal` 时进根 `Overlay`。
- **部件（`part`）**：`chrome`、`popover`、`modal` 三层的 `resolveSurface` 可带 `part`，缺省 `chrome: sidebar`、`popover: menu`、`modal: dialog`。`part` 只决定 macOS 材质名与 Windows 画法（`window` 窗口材质、`popup-blur` 弹层模糊、`surface` Solid），不加主题角色；完整表见 [`theme-materials.md`](theme-materials.md#4-部件part)。`chrome.header` 永不取窗口材质或系统玻璃（内容层 `window.content` 已是它的底）；`macos` 触屏 `popover` 用 `modal` 的材质。TitleBar 用 `chrome.titlebar`，Popover / HoverCard / ColorPicker 的面板用 `popover.popover`，菜单与列表弹层保持缺省 `popover.menu`；主题写了 `window.parts: "system"`（Apple）时，macOS 上 SplitView 内容栏的页头用 `chrome.header`，ImageViewer 的底用 `modal.fullscreen`；其余情况保持页面底色与不透明底。
- **已知缺口。** 桌面上打开的 `popup` 菜单会盖住 `toast`（需要 `nsh/base` 的非激活 `popup`，记为能力缺口）。

### 材质落在哪个通道：`materialMode`

`materialMode(platformOs, version, place, nested, spec, options?)` 是唯一一张表，按顺序取第一个命中的模式：`"window"`（系统窗口材质）、`"glass"`（系统玻璃）、`"native"`（原生材质）、`"css"`（CSS 模糊与半透明填充）、`"opaque"`（Solid：只画角色不透明底色）。`resolveSurface({ layer })` 按层级解析并缓存。`place` 是 `Layer`（8 个堆叠层级）：层级的 host、`windowLevel` 与是否允许系统玻璃全部由 `LAYERS[place]` 推出（系统玻璃只给 `chrome` 与 `dock`，即角色 `chrome` / `glass`）。`nested` 为真表示这层材质套在另一层材质里；`options.touch` 选触屏 host（缺省是桌面/指针 host；运行时的 `layerRole` / `layerHost` / `resolveSurface({ layer })` 按本次运行的指针/触屏档位读表）；`options.terminal` 让终端一律 Solid。

- **阶梯**：
  1. `window`：只在 macOS / Windows 的窗口级 `chrome`、应用声明了非 `none` 的 `window.backdrop`（运行时 `declareWindowBackdrop`），且当前主题的 `window.backdrop` 也非 `none` 时命中；两端任一为 `none` 就继续往下。
  2. `glass`：材质带 `glass`、层级是 `chrome` / `dock` 且平台支持 `glassEffect`（iOS 26+、macOS 26+、Android 13+）时命中。Android ≤ 12 继续往下。
  3. `native`：iOS / macOS 的视图、macOS 与 Windows 的 `popup`、Windows 弹层（`popupWindows.backdrop`）命中；平台能画平台材质。iOS `popup` 不命中，继续往下。
  4. `css`：无材质（`material: null`）不命中；web 与 Windows 的视图、Android 31+ 的视图、**Linux 的视图与弹层**用 CSS 写填充、`backdropFilter`（`blur(...) saturate(...)`）、玻璃高光；iOS popup、嵌套与终端继续往下。
  5. `opaque`（Solid）：以上都不命中，或 `material: null`、嵌套、终端；只画角色不透明底。
- **`window` 不是主题单方面画的材质。**
  - 主题用 `window?.backdrop` 声明“我要哪种系统窗口材质”（Apple `sidebar`，WinUI 3 `window`），应用在 `nsh.json` 写同一个 `window.backdrop` 并用 `declareWindowBackdrop` 同步声明；两端都有才进 `window` 档。
  - 命中后 `chrome` 整面不画自己的底色、投影与窗口内分隔线，应用根与侧栏内容也不铺页面底色，由系统窗口材质透出；侧栏（`SplitView` / `NavStack`）与其余面保持原样。
  - 主题可再用 `window.content` 给内容栏一层自己的面：`face` 是很薄的填充，`corner` 是左上圆角，`edge` 是上、左两边的边；`windowContentSurface()` 只在 `window` 档且主题声明了 `window.content` 时返回它的解析样式。
  - `SplitView` 每列自己画这层（侧栏不画，侧栏收起、内容占满整窗时用 `{ rounded: false }` 只画填充），列内页面经 `WindowPaneContext` 知道材质已由列处理，不再叠画 face、角、边或 header 底色；独立 `NavStack` 的 `NavPage` 只用 `{ rounded: false }` 画 face。
  - 不声明 `window.content` 的主题，内容栏仍是不透明页面底色。
  - 切到无 `window.backdrop` 的主题（如 shadcn/ui）立即按同一阶梯重新落档并恢复分隔线。
  - macOS 运行时可把 `windowBackdrop()` 经 `currentWindow().set({ backdrop })` 同步给当前窗口，非真实窗口或非 macOS 不生效。
- **glass（系统玻璃）**：写 `glassEffect`；带 `tint` 时同时写 `glassTintColor`，没写 `tint` 不填底色。Android 13+ 且角色允许时可画系统玻璃；Android ≤ 12 走 `css`（Android 31+）或 `opaque`（≤ 30）。
- **native（iOS）**：`backdropMaterial` 取材质表的 `ios` 名称（`ultraThin` / `thin` / `regular` / `thick` / `chrome` 等 NSH 值），并写 `backdropFilter: blur(30px)`（`IOS_MATERIAL_BLUR_PX`；玻璃类材质在 `materialIntensity` 低于 0.5 时按比例变小，30 已是系统材质的全强度，高于 0.5 不再加）；`backdropMaterial` 只有配这个模糊才会真正绘制系统材质。NSH 按视图背景色的亮度选材质的浅色或深色版本，没有背景色就取浅色；所以没有 `tint` 时铺该层自己的 `background`，alpha 0.01（`IOS_MATERIAL_SCHEME_ALPHA`），只定明暗，看不见。
- **native（macOS）**：`macosMaterial(layer, host)` 按层级给 `macos.backdrop`。
  - `chrome` → `sidebar`（`blending: "behindWindow"`）；`dock` → 玻璃材质（`withinWindow`）；`modal` → `popover`（`withinWindow`）；`toast` → `popover`（`withinWindow`）。
  - `popover` 桌面 `menu`（`popup`，`behindWindow`，`state: "active"`），触屏 `modal` 的 `popover`（`view`，`withinWindow`）。
  - `tooltip` 桌面 `toolTip`（`popup`，`behindWindow`，`state: "active"`），触屏 `view` 的 `withinWindow`。
  - `popup` 宿主用 `behindWindow` 加 `state: "active"`（浮层不是 key window），其余视图用 `withinWindow`；`base` / `sticky` 无材质。
  - `resolveSurface({ layer, host })` 指定宿主，盖过层级自己的：应用铺在窗口视图里的自有表面用 `resolveSurface({ layer: "popover", host: "view" })` 的 `platformProps` 与 `materialStyle` 铺在 `View` 上，桌面 `popover` 仍是 `menu` 但用 `withinWindow`。
  - 锚定 `Overlay` 在桌面是自己的弹出窗口，身后无窗口内容可混：应用在 `Overlay` 里放 `PopoverPanel`，它在桌面取 `{ host: "popup" }`，与 `nsh/base` 弹层同材质；触屏留在窗口里，取 `view`。
- **native（Windows）**：`popup` 用 `popupWindows.backdrop { material: "blur" }`，那是不带色调的系统模糊；运行时在其上把材质 `tint`（若有）叠在角色填充上，再乘材质 `opacity`（同样抬到阅读下限：浅 0.85、深 0.96），合起来才是 Acrylic；没有显式 `tint` 时不再额外叠加其他东西。窗口级 `chrome` 与页面里的 `view` 走 `css`（web / 31+ Android 同档），Android ≤ 30 与终端走 Solid。
- **css**：`materialStyle` 写半透明的角色填充（`materialFillColor` 叠 `tint` 后取材质 `opacity`，再抬到阅读与 Linux 下限）与 `backdropFilter: blur(Npx) saturate(S)`；`style` 另外有自己的不透明角色底。**Linux 的视图与弹层也走 CSS 档但不写 `backdropFilter`**：只画抬高的不透明填充与（玻璃类）高光，平台没有模糊。**玻璃类材质（定义了 `glass` 键：`clear` / `glass` / `mist` / `frosted`）**在 CSS 档加 135° 高光渐变与顶部 1px 内高光：渐变 `linear-gradient(135deg, 白 α .10 0%, 0 38%, 0 68%, 白 α .04 100%)`（浅色；深色 α .08 / .03），顶部内高光 `inset 0 1px 0 rgba(255,255,255,.5)`（浅）/ `.2`（深）；这些 α 是 `materialIntensity` 0.5 时的值（`materialHighlight`）；角色自带 `gradient` / `sheen` 时各自跳过，避免叠两层。非玻璃类（`acrylic` / `smoked` / `mica`）不加。
- **native / glass 的两份样式**：解析结果同时有 `style` 与 `materialStyle`。`style` 是独立样式，native / glass / css 下也以角色的 `background` 作不透明底，css 下不带 `backdropFilter`（不透明底后面的模糊看不见），单通道视图没有平台 props 仍完整可见；`materialStyle` 是材质本身，native / glass 下是裸平台材质（显式写了 `tint` 时铺该 tint 的底色），CSS 下是半透明填充与 `backdropFilter`，opaque 下两者相同。
- **opaque / Solid**：只画角色的不透明 `background`，没有平台 props、没有 `backdropFilter`（`material: null`、嵌套、iOS `popup`、Android `popup` 与 Android ≤ 30、终端）。
- **阅读下限与 Linux 下限**：阅读层（`modal`、`popover`、`toast`、`tooltip`）的填充不透明度至少浅 0.85、深 0.96，Safari 不画模糊时文字仍可读；Linux 没有模糊，所有层至少浅 0.92、深 0.96。其他平台的 `chrome` 与 `dock` 用材质表的 `opacity`。Windows 弹层的填充用同一套下限；其余原生材质与系统玻璃不铺这层填充。

各层级的完整落点（含 macOS backdrop material 与触屏差异）见 [`theme-materials.md`](theme-materials.md#3-层级-平台)。触屏上 `popover` 与 `tooltip` 的 host 是 `view`（`popover` 的角色变成 `modal`）。

- **宿主由层级决定。** 调用点的入口不变：
  - **`view`**：`chrome`、`dock`、`modal`、`toast` 与触屏的 `popover` / `tooltip` 落在视图树的真实材质宿主（`DialogContent`、`Tooltip`、`Toast`、`SplitViewSidebar`、`Carousel` 等），用 `resolveSurface({ layer })` 经 `<SurfaceFrame look={...} skin={...}>` 或 `look.platformProps` / `look.materialStyle` 接 `materialStyle` 与平台 props；需要自己接宿主视图时直接用 `<SurfaceFrame look={...} skin={...}>` 或展开解析结果的 `platformProps` / `materialStyle`。只取样式、不接平台材质通道的宿主用 `resolveSurface({ layer }).style`，它自带独立底色。
  - **`popup`**：`nsh/base` 的弹层盒统一经 `popupHost(resolveSurface({ layer, host: "popup" }))`（即 `resolveSurface({ layer, host: "popup" })`） 取 `{ popupMacos?, popupWindows?, style }`（`style` 是 `materialStyle`）；宿主把平台 props 交给弹层盒（Popover、Menu、Select、Combobox、Command 等），并铺 `rounded(control("popup").corner)` 的弹层圆角。`popupContentLook(resolveSurface({ layer, host: "popup" }))` 给弹层里层内容框（不再重复平台 props）。
  - **触屏 sheet**：Menu、Select、Combobox、DatePicker 的面板经 `popupHost(resolveSurface({ layer: "modal", host: "popup" }))` 取 `modal` 面。它们的盒子是 base 弹层，接不了 iOS / Android 材质，所以走 `modal` 角色的解析结果（Android 31+ 为 CSS，iOS 为 Solid，Android ≤ 30 Solid）；Sheet 是视图，画平台材质。
- **`card`**：卡片、Alert、Attachment、Table、Tree 经 `cardSurface(...)` 统一取 `resolveSurface({ role: "card" })`（需要裁切的宿主传 `elevation: false` 取 body）；Plot tooltip 用 `resolveSurface({ layer: "tooltip" })`，Editor 查找条无投影，ImageViewer 关闭钮用 `resolveSurface({ layer: "dock" })`。

真实视图宿主直接从解析结果取 `look.platformProps`（交给宿主视图的 `ios` / `macos` / `windows` / `android` 平台 props）与 `look.materialStyle`（填充、边、阴影、模糊、玻璃高光与 `glassEffect`，不另铺独立不透明底）；`look.style` 是自带独立底色的完整样式，`look.boxShadow` 是单独投影。`SurfaceFrame` 走 `materialStyle`，并用上下文记录外层是否材质，`drawnSurface` 据此按 `materialMode(..., nested = true)` 降到 `opaque`，只换掉 `skin`（面自身的样式）里的底色与玻璃；调用方的 `class` / `style` 盖在它上面。

**材质只画一次。** 材质表面套材质表面时，内层按 `materialMode(..., nested = true)` 走 Solid：保留填充、渐变、边、角与投影，不画第二层模糊、平台材质或玻璃高光。

### 可读性是算出来的

系统材质本身不画固定填充，因此可读性在这些地方计算：**有 `tint` 的原生材质**（把 `tint` 叠在 `glass` 角色的 `background` 上算角色墨色与 `muted-foreground` ≥ 4.5:1），以及 **CSS 档的每个填充**（有效不透明度的填充叠在纯黑与纯白上，玻璃类再叠高光最亮处，正文墨色 ≥ 4.5:1；`muted-foreground` 只报告最低值）。每个材质 × 层级 × 主题 × 明暗都检查，没有豁免。`tint` 为 `{ light, dark }` 时按外观分别算。

- `scripts/theme/contrast.ts`（`bun run theme:contrast`）按这一规则检查每个 CSS 材质 × 每套主题 × 明暗，以及原生有 tint 的材质；用系统玻璃的角色，边色（`GLASS_EDGE` 等）不得比该角色的底色更暗，由 `scripts/theme/invariants.ts` 检查；不带玻璃的材质不受此限（WinUI 浮层本来就用深色描边）。
- 外层 wash、填充与页面的对比仍按合成后的颜色检查；不透明角色（Solid）按原样检查。

每套主题用了哪些材质及每个角色选了什么由 `bun run docs:materials` 生成到 [`theme-materials.md`](theme-materials.md)，`docs:semantics` 生成字体/颜色语义到 [`theme-values.md`](theme-values.md)，`bun run check:theme` 校验它们不过期。

### CSS 与 GPU

`ViewStyle` 能表达的一律留在 CSS：背景色与渐变、`boxShadow`（外投影与 `inset`）、`backdropFilter`、`glassEffect`、边。**外投影永远是 CSS `boxShadow`**，表面不渲染着色器。CSS 档的模糊/饱和度、填充和玻璃高光都是普通 CSS（`backdropFilter: blur(...) saturate(...)` 与 `linear-gradient` / `inset boxShadow`），Linux 无 `backdropFilter` 时只保留抬高填充与高光。ProgressiveBlur 以 5 层带 mask 的 `backdropFilter` 渐进模糊大图，最强层等于它的 `blur` 参数，不依赖 SVG 或着色器。主题切换转场（`ThemeTransition`）与 `press-stretch` 仍由着色器/几何完成。

### 降级档位

`reduceMotion()` 消除前庭诱因（位移、缩放），**不剥夺静态材质、模糊与高光**。`compileSurfaceLayer()` 按平台、宿主与嵌套确定性地选档，组件层不分支：

| 档位                    | 条件                                                                                                 | 行为                                                                                                                                                                                                                                                 |
| ----------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1 · 系统玻璃**        | `materialMode === "glass"`（iOS/macOS 26+、Android 13+，角色 `chrome`/`glass`，且材质带 `glass`）    | `glassEffect: "regular" \| "clear"`；仅当给了 `tint` 时写 `glassTintColor` 与其自己的 alpha 底色                                                                                                                                                     |
| **2 · 原生**            | `materialMode === "native"`（iOS / macOS 的视图层级；macOS 与 Windows 的 popup；触屏弹层的 view）    | `backdropMaterial`（配 `blur(30px)`）/ `macos.backdrop` / `popupWindows.backdrop`；显式 `tint` 铺自己的 alpha；无 `tint` 时 macOS 不铺填充，iOS 只铺 alpha 0.01 的角色填充来定材质明暗，Windows 把 `tint` 叠在角色填充上再乘抬过阅读下限的 `opacity` |
| **3 · CSS**             | `materialMode === "css"`（web / Windows 视图、Android 31+ 视图、Linux 视图与弹层）                   | `materialStyle` 半透明填充（含 `tint`、抬到阅读下限/Linux 下限）+ `backdropFilter: blur(Npx) saturate(S)`（Linux 无 `backdropFilter`）；玻璃类加 135° 高光渐变与顶部内高光，外层自带 gradient/sheen 或嵌套时跳过                                     |
| **4 · 不透明（Solid）** | `materialMode === "opaque"`（Android ≤ 30、iOS popup、任何 nested、终端、无材质或 `material: null`） | 只画角色不透明填充；无 `backdropFilter`、无平台 props                                                                                                                                                                                                |
| **5 · 减弱动态**        | `reduceMotion()`                                                                                     | 同 1–4；弹簧、拉伸、`fromBlur` 归零，转场 0ms                                                                                                                                                                                                        |

字符终端的档位与表现见 [`ARCHITECTURE.md`](ARCHITECTURE.md#终端)。

**已知限制。** NSH 没有读取系统“降低透明度”设置的 API，本库不探测该设置，材质仍按上表档位绘制。

## 材质 × 动效协同与交互反馈

**时序角色。** `motion.instant|fast|base|slow|slower` 是 `{ duration, easing }`，时长满足 `instant ≤ fast ≤ base ≤ slow ≤ slower`；下表是默认主题的取值，各主题可以保留自己的刻度（完整取值见 [`theme-values.md`](theme-values.md)）。

| 角色      | 默认  | 用途                                 |
| --------- | ----- | ------------------------------------ |
| `instant` | 120ms | 状态颜色与透明度的即时反馈           |
| `fast`    | 180ms | 按压、控件状态反馈与指示器滑动       |
| `base`    | 240ms | 入场、移动就位、日常反馈与对话框入场 |
| `slow`    | 360ms | 揭示（reveal）、菜单与对话框入场     |
| `slower`  | 500ms | 大面与主题过渡                       |

**时序与弹簧约束。**

- 循环动画有独立角色：`motion.presets.spin`（spinner）、`pulse`（骨架、等待标题、流式光标）、`sweep`（不确定进度条，`Progress` 读 `motion.sweep`）、`shake`（拒绝抖动）；组件不写死这些时长。
- 缓动固定四类：**入场 out**（`out-cubic`）、**移动 in-out**（`in-out-cubic`）、**离场 in**（离场角色曲线的加速孪生：`out-cubic` → `in-cubic`，Material 的 `standard` / `emphasized-decelerate` → `emphasized-accelerate`，WinUI 的 `decelerate` / `point-to-point` → `accelerate`）、**按压 soft-settle**；读具名缓动，不写字面曲线。
- 弹簧由 `stiffness`、`damping`、可选 `mass` 定义，阻尼比 `ζ = damping / (2 * sqrt(stiffness * mass))` 在 `[0.55, 1.5]`；预设支持 `spring: true` 或 `"snappy" | "smooth" | "bouncy"`，`spring: false` 不用弹簧，`motion.spring` 与 `motion.springs.*` 可写 `null` 清掉继承（角色为 `null` 但同层 `spring` 仍在时走该弹簧，纯时序要连 `spring` 也清）。
- 按压预设 `motion.presets.press` 可写 `timing`（缺省 `motion.instant`）与 `spring`；`bounce: "none"` 的按压下沉用 180ms `soft-settle`（`cubic-bezier(0.22, 1, 0.36, 1)`），整档不继承弹簧。
- 主题切换预设 `motion.presets.themeSwitch` 为 `none` / `fade` / `dissolve` / `radial-wipe`。

**`bounce` 轴是弹簧与按压形变，与表面材质和 `speed` 正交。**

- `paradigm.bounce` 只铺弹簧、按压形变与浮层弹簧入场，先于显式的 `interaction` 轴，L2 字段（`motion` / `feedback`）优先。
- `speed` 只改时长、缓动与主题切换，与 `bounce` 可叠加。
- 主题只写 `bounce: "high"` 这类单值即可；材质在 `surfaces.<role>` 里按角色定义。
- 三档的弹簧刻度在 stiffness 420、mass 1 上，`ζ` 如下表：

| `paradigm.bounce` | 性格         | `ζ`                      | 按压                                                  | 浮层入场                              |
| ----------------- | ------------ | ------------------------ | ----------------------------------------------------- | ------------------------------------- |
| `high`            | 液态、体积感 | 0.73                     | `scale 0.98` + 体积守恒拉伸                           | `fromScale 0.94` + `fromBlur 4`，弹簧 |
| `low`             | 平顺、柔和   | 0.93                     | `scale 0.97`，柔和前景洗色                            | `fromScale 0.96`，`smooth` 弹簧       |
| `none`            | 干脆、即时   | 无弹簧（清空继承的弹簧） | `scale 0.97` / 紧凑 0.95，180ms `soft-settle`，零拉伸 | `opacity + scale`，`out-cubic` 时序   |

`shadow` 轴与 `bounce` 正交：`none` 无投影，`sm`、`md`、`lg` 都是柔和的模糊投影并逐级加深（`sm` 仅微微抬起：卡片与 raised 用小影、浮层用中影、模态用大影；`md` 是柔影刻度并让 raised 也有投影；`lg` 再深一级；三者都没有发丝环或 spread 环）；`corner` 从 `none` / `sm` / `md` / `lg` / `full` 逐级变大，`size` 从 `sm` / `md` / `lg` 逐级变高，`speed` 从 `off` / `fast` / `normal` / `slow` 逐级变慢。

**体积守恒的按压。**

- `feedback.press.scale` 与 `compactScale` 合法区间 `[0.85, 1.10]`，既可下沉（`< 1`）、刚体（`= 1`），也可微鼓（`> 1`）。
- `press.stretch` / `press.follow` 驱动指针拖拽的拉伸与跟随，公式在 `packages/ui/lib/press-stretch.tsx`：`share = d / (d + h)`（`d` 为指针到中心的距离，`h` 为较短边之半），`along = 1 + stretch × |u| × share`（`u` 为指向指针的单位向量，按轴取），体积守恒的缩放映到按下的下沉上：`scaleX = sink × alongX / sqrt(alongY)`、`scaleY = sink × alongY / sqrt(alongX)`；平移是 `u × follow × share`，再加上 `press.translateX` / `press.translateY`。
- 内部文字与图标以 `inverseX/Y = 1 / scale` 抵消保持端正，松手按 `motion.presets.press` 弹回。
- 触屏、键盘与读屏没有指针位置，只取 `scale` 与 `translateX` / `translateY`。位移与缩放互不依赖，`scale` 为 `1` 时照样位移；各自不超过 4 点，减弱动态时都不做。

**浮层的入场与退场。**

- `motion.presets.{popoverEnter, dialogEnter}` 可带 `fromBlur`（经 NSH `filter: blur()` 从微雾凝结对焦；扁平主题缺省 `0`）。
- 入场按预设的 `timing` 与 `spring`，缓动以 `out` 为主。
- 退场是同一组关键帧倒放，**只用时序曲线，不用弹簧**，时长取进场角色低一档（`base → fast`、`fast → instant`，其余依次降一档，`instant` 保持），缓动改用该角色曲线的加速孪生（见上）。
- `DialogContent` 消费 `dialogEnter`（可带 `transitionShader`），`Popover` / `HoverCard` / `Tooltip` / 颜色选择器与列表浮层消费 `popoverEnter`（经 `lib/popup` 的 `popInStyles`，宿主弹层通过 `popupStartingStyle` / `popupEndingStyle` 拿到同一组起始帧与退场时序）。
- 两者都由 `presetFrameStyles` 用 CSS transition 表达，打断时从当前值反向。
- Windows 上弹出层入场的缩放取 `1`，只做淡入与滑动：宿主按弹窗当前画面（含变换）调整窗口大小，只有 12pt 余量，高列表的缩放会逐帧改变窗口尺寸。

**减弱动态。** 见上表档位 4：弹簧瞬时、拉伸与 `fromBlur` 归零、`ThemeTransition` 0ms、状态过渡不设 `transitionProperty` 且 `transitionDuration: 0`、循环动画停住并留住静止的一笔（spinner 的环、进度条中点、骨架/等待标题/流式光标不脉冲、拒绝不抖动）；静态材质不变。控件内容交替时的微失焦淡入（Optical Content Swap）不属于契约。动效写法规则见 [`component-authoring.md`](component-authoring.md#动效)。

**工程边界。** 为保持 Copy-into-app 的封装与原生焦点、读屏树，库不引入跨组件的距离场粘连（Metaball），也不引入破坏 `nsh/base` 弹层定位与移动端 Sheet 降级的拉丝断颈（Gooey Neck）。

## 组件引入、三级寻址与控件槽位

材质只在 `surfaces.<role>` 上定义，组件通过语义角色与 `FaceExpr` 消费材质，不在组件 Props 上暴露具体材质名（不写 `<Button material="...">`）。

```mermaid
flowchart LR
  M["材质表\nios / macos / blur / saturate / opacity / glass / tint\n主题按名字引用或覆盖"]
  S["7 个语义表面\nsurfaces.&lt;role&gt;\n（不透明底色 + 可选 material）"]
  F["控件面表达式 FaceExpr\nColorExpr | { surface: &lt;role&gt; }\n（resolveFaceExpr 保留 style 与 platformProps）"]
  U1["容器组件（Card、DialogContent 等）\n通过 SurfaceFrame 绘制 resolveSurface({ role }) / resolveSurface({ layer })"]
  U2["Button / Slider / Switch / Tabs\n读取 control() 解析出的 Face"]
  M -- "主题定义" --> S
  S --> U1
  S -- "{ surface: 'glass' | 'inset' }" --> F --> U2
```

### 三类组件宿主

`nsh/base` 对部分内部部件只开放 `ViewStyle` 而非子 JSX 插槽（本库不改 `nsh/base`），组件按宿主能力分三类落地：

| 宿主类别                  | 组件                                                                                                                                                                           | 通路                                                                                                                                                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. 自有视图容器**       | `Card` / `PopoverPanel`（in-flow / 浮层）；`DialogContent`、`SheetContent`、`PopoverContent`、`HoverCard`、`Toast`、`Tooltip`、`SplitView`（`chrome` 侧栏）、`Carousel` 悬浮钮 | `Card` 是 `View` 铺 `cardSurface()` + 布局；层级宿主统一经 `<SurfaceFrame look={resolveSurface({ layer })} …>` 或解析结果的 `platformProps` / `materialStyle`；普通 `<View>` 宿主                                                                             |
| **2. 带子插槽的交互控件** | `Button` / `IconButton` / `RoundButton` / `Toggle`；有 `renderThumb` 的 `Slider` 旋钮                                                                                          | 槽位 `FaceExpr`（`button.pressed.face`、`slider.thumb.draggingFace`）解析出材质时，挂 `<SurfaceFrame>` 层                                                                                                                                                     |
| **3. 闭合样式部件**       | `Switch.thumbStyle`、`Tabs.indicatorStyle`、`Menu` / `Select` / `Combobox` 的弹层、`Command` 的 `style`                                                                        | 把 `ResolvedSurface.style` 展开进对应 `*Style` prop：弹层用 `popupHost(resolveSurface({ layer, host: "popup" }))`（或 `resolveSurface({ layer }).style` + `popupMacos` / `popupWindows`），内联浮层本体用 `resolveSurface({ layer, elevation: false }).style` |

**`SurfaceFrame` 的外层节点必须稳定。** 外层节点与子内容的父节点在主题变化时不换，只重画表面；子内容换父节点会重新挂载，丢掉其中持有的状态。所以组件不得按主题或材质在两种外层节点之间切换，要让外观随主题变，就改 `look`，不要换树。

### 三方角色使用范式

- **主题作者**：L1 写 `paradigm: { corner: "lg", shadow: "md" }` 与可选的 `seeds: { radius, controlHeight, duration }`；L2 在 `surfaces.<role>` 里给角色不透明底色，并在允许的角色上按需写材质名（如 `material: "acrylic"`）；要改某个内置材质的平台参数就在 `ThemeSpec.materials` 里按名字覆盖少量字段。
- **组件作者**：按视觉语义读 `resolveSurface({ layer })` / `popupHost(resolveSurface({ layer, host: "popup" }))`（浮层与外部层级）或 `resolveSurface({ role })`（页面里的 in-flow 面），槽读 `control(name)`；容器用 `<SurfaceFrame>`，不点名材质或主题 ID，也不在组件 Props 上暴露材质名。能按的玻璃（`Carousel` 的悬浮钮）传 `interactive: true`，系统玻璃自己回应按压；没有玻璃时不起作用。
- **应用开发者**：标准组件零材质 prop 开箱即用；区块用 `Card`，挂在自己的 `Overlay` 或编辑器气泡里的面板用 `PopoverPanel`；不传材质名、不 import `SurfaceFrame`。确有自绘表面时用 `resolveSurface(...)` 的 `platformProps` 与 `materialStyle` 铺在 `View` 上，并在绘制时读取。

### 19 组控件槽位

面（`face`、`trackOffFace`、`track.face`、`switch.thumb.{face,checked.face}`、`slider.thumb.{face,draggingFace}` 等）可以写 `{ surface: <role> }`，取该层角色的解析结果（`resolveFaceExpr` 完整保留 `style` 与 `platformProps`）；轨道、关态开关与选择框的井这样复用 `{ surface: "inset" }`，旋钮与玻璃按钮复用 `{ surface: "glass" }` 或 `{ face: "raised" }`，一个主题改一处即全局生效。`"full"` 是胶囊；旋钮按下尺寸与静止相同则没有形变，不同则绕中心变大（`expand`）；按下不让旋钮离开原位，桌面端松开时按下态先于新值结束，偏移的旋钮会先回弹再滑走。

| 槽          | 主题通常在这里分叉                                                                                                                                                                                                                                                                                                                                                                             |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `button`    | 分档圆角、选中底与墨、着色开关的洗与边、次要 / 描边的底与边、破坏性的边、面的影子                                                                                                                                                                                                                                                                                                              |
| `badge`     | 圆角（`"full"` 或层圆角）；字段内徽章（`field`，组合框的已选值）的圆角、底与边                                                                                                                                                                                                                                                                                                                 |
| `field`     | 底色（静止、悬停、焦点）、悬停边色、静止时铺的表面、四边还是只有底边、焦点画法、选择器触发器静止时的样子                                                                                                                                                                                                                                                                                       |
| `choice`    | 盒尺寸、圆角、未选底、边宽、勾选后的面、边与标记墨色（`checked.{face,edge,ink}`、`radio.checked.{face,edge,ink}`）；选中点的环宽读共享的 `dot`；网格单元（日历的日期）的圆角 `cell`（`"full"`：Apple、Material、WinUI）                                                                                                                                                                        |
| `dot`       | 指示点外围环的静止 / 悬停 / 按下宽度与内描边：单选框选中点、进度点与滑杆手柄内点共用，内点 = 容器 - 2 × 环宽（单选框与进度点从 `choice.size` 取容器，滑杆从 `slider.thumb.size`）；内点色只给滑杆（WinUI）                                                                                                                                                                                     |
| `switch`    | 轨道与旋钮的宽高（`size`、`small.size`、`thumb.size`）与圆角（`corner`、`thumb.corner`，至多一半高，`"full"` 是胶囊与圆，`0` 是方形）、关时的边；旋钮的面（`thumb.face`）与打开态的面、边、渐变（`thumb.checked.{face,edge,gradient}`）；旋钮在指针下（`thumb.hover`）与按下时（`thumb.press`）的尺寸，按下时的不透明度（`thumb.pressOpacity`）；关闭态轨道取阴影的表面角色（`trackOffShade`） |
| `track`     | 滑杆与进度条共用的轨道：未填的底、借用的表面阴影、边色与边宽、圆角（`corner`，填充同圆角，`0` 是方形）                                                                                                                                                                                                                                                                                         |
| `fill`      | 滑杆进度段与进度条填充：渐变（`gradient`，`null` 沿用强调面的渐变或纯色）、描边色（`edge`）与内高光（`highlight`）；官方画廊用 `finishes.json` 的渐变、边与内高光                                                                                                                                                                                                                              |
| `slider`    | 轨高（`height`）、带宽、进度段自己的平色（`range`，省略取 `fill`，`"transparent"` 不画）、旋钮圆角（`thumb.corner`）、旋钮静止与拖动的尺寸（`thumb.size` / `thumb.dragging`）及面（`thumb.face` / `thumb.draggingFace`，`FaceExpr`）、拖动时的不透明度（`thumb.draggingOpacity`）；盘内的强调点读 `dot`（WinUI）                                                                               |
| `progress`  | 标准条高（`height`）与卡片内容里的细条（`thinHeight`，toast）；步骤点读 `dot`；不确定进度的扫动 `sweep`（`"single"`：单条；`"dual"`：一长一短两条，WinUI）                                                                                                                                                                                                                                     |
| `scrollbar` | 拇指的粗细（指针 6 点 / 触屏 3 点）；角固定为胶囊                                                                                                                                                                                                                                                                                                                                              |
| `splitter`  | 手柄的宽度；长度是手柄自身的几何                                                                                                                                                                                                                                                                                                                                                               |
| `chart`     | 图表标记的尺寸与切出线外的环宽（`mark.size` / `mark.ring`）；图例色块的边长与圆角（`legend.size` / `legend.corner`）                                                                                                                                                                                                                                                                           |
| `spinner`   | 槽的不透明度（`0` 是无槽；Apple、Material、WinUI）与形状 `shape`（`"ring"`：环；`"arc"`：缺口弧，WinUI；`"petals"`：十二辐花瓣，Apple）                                                                                                                                                                                                                                                        |
| `popup`     | 弹出层圆角                                                                                                                                                                                                                                                                                                                                                                                     |
| `list`      | 行（`item`）的聚焦高亮、持久选中、指针悬停与行边；弹出选项与 Command 行（`option`）的聚焦高亮与边，在官方画廊与持久列表分开                                                                                                                                                                                                                                                                    |
| `tabs`      | 轨道的面、边、圆角；选中标签字重；选中的那块面 `indicator`（自己的边、影与材质，与表面一样写；它的 `foreground` 是选中标签与图标的墨色，分段控件同用）                                                                                                                                                                                                                                         |
| `toolbar`   | `ToggleGroup` 用的那条轨道的面、边与圆角                                                                                                                                                                                                                                                                                                                                                       |
| `well`      | 井的边，或 `"none"`                                                                                                                                                                                                                                                                                                                                                                            |

**`secondary` 一定有底，`outline` 一定有边。**

- `button.secondary.face` 写颜色时是平的填充，没有边和投影，且要在页面底与卡片上都看得出来。
- `hover` / `press` 是各状态的底，写 `"none"` 时走 `feedback` 的状态层（Material）。
- 写 `{ face: "raised" }` 时是整个凸起控制面，连边与投影（NSH Gallery、WinUI），悬停与按下取 `feedback.hover.surface` / `feedback.press.surface`。
- 主按钮的状态写在 `feedback`：`hover.primary.face` 是悬停底色，`"none"` 时按 `hover.faceOpacity` 整体淡化；`press.primary` 的 `face`、`ink`、`shadow` 是按下时的底、墨与阴影，省略的沿用静止值。
- `disabled` 只在 `feedback.disabled.replaceFace` 的主题里读，`"none"` 取禁用面的底。
- `button.outline` 必有 `edge`；`face` / `hover` / `press` 是边内各状态的浅底，`shade` 是投影，`pressShade` 是按下时的投影，省略时沿用 `shade`。
- `face` 写 `"none"`（WinUI、Material）时静止无底，悬停与按下走 `feedback` 的状态层；有底的主题三个都写。
- 所有状态保留边，禁用只淡化内容。
- 面的 `borderTop` / `borderBottom` 是这一边自己的描边色，与 `border` 不同才写；控件的 `shade`（`field.shade`、`button.shade` 等）只借面的阴影，不带这些边。

`button.pressed.{face,ink}` 是所有选中态的底与墨（`Toggle` 与 `ToggleGroup` 里选中的部件、`Button` 的选中）。`face` 是 `ModeOrFlat<FaceExpr>`，内建主题每个外观写一个颜色——官方画廊的中性 `on`（浅色 `oklch(0.89487 0.00554 274.959)`、深色 `oklch(0.42689 0.01421 264.414)`），墨取 `foreground`。底是颜色而不是 `{ surface }` 时控件不铺材质层，影子仍取这个面的影子。`button.tinted.{face,edge}` 是 `Toggle` 的 `variant="tinted"` 打开时的洗与边：两者各是一个颜色加 alpha 份额（`{ color, alpha }`），页面从这两层里透出来；着色开关两种状态都用同样的文字墨，它的图标在打开时取 `primary`；壳的左侧按 `aria-pressed:` 取 `button.tinted.face`。

`field.trigger` 管 select、combobox、日期、颜色与时间这些选择器 `default` 变体静止时的样子。`"field"` 是字段自己的井。`"button"` 是标准按钮：面与边读 `controlFace("raised")`，悬停与焦点走按钮的 `feedback.hover.surface` 与焦点环；只有正在输入的 combobox 换成字段的底、边与焦点画法。`soft` 与 `ghost` 变体在所有主题里都按字段自己的画法（`field.soft.*`；`ghost` 静止无底无边），不读 `button`。

每个槽的边是 `EdgeSpec`：`{ color, width }`。

- `switch.edge` 每态各一个宽度（`off` / `on`）；`field.edge` 另有 `sides` 与 `bottom`，线宽取 `metrics.stroke.control`；`choice.edge` 另有 `disabled`；`dot.edge` 是圆点内那一圈（WinUI glyph 边）；轨道槽（`track.edge`、`tabs.track.edge`、`toolbar.track.edge`）与面槽同样写 `color` 与 `width`。
- `color: "none"` 不画边，`width` 不读；`switch.edge` 每态宽度写 `0` 也在那一态收起描边（Material、WinUI 开启态）。
- `choice.edge.disabled` 省略时沿用启用态边色，写 `"none"` 禁用时无边。
- 解析后的边在 `edge` 下：`switch.edge.{off,on,color}`、`choice.edge.{width,color,disabledColor}`、`dot.edge.{width,color}`；取表面阴影的槽（`button`、`choice`、`track`）解析出的阴影叫 `shadow`，`choice.edge.color` 与 `disabledColor` 为 `null` 时无边。
- 字段边按解析后的颜色拼类名，调色板 token、`oklch()` 字面量、按明暗写的值都得到有效边框类。

`field.focus` 只管字段获焦的形：`line` 只加粗底线（宽 `width`），否则 `shape` 为 `"edge"`（边加两道控件描边）或 `"ring"`（主题的 `feedback.focus` 环）。颜色不归主题：字段获焦恒为 `primary-ink`（报错时 `destructive`），控件的键盘焦点恒为 `ring`。

`field.face` 是字段静止底色，`field.hover.face` / `field.focus.face` 是悬停与焦点在字段里时的底色，`"none"` 沿用静止底色；`field.hover.edge` 是字段与选择器触发器悬停/打开时的边框色，`"none"` 不描边；ghost 与 soft 字段不换焦点底色。

- 字段与选择器触发器共用 `FieldVariant`（`default` / `soft` / `ghost`）：`default` 读 `field.face`、`field.edge`、`field.trigger`；`soft` 读 `field.soft.face` / `field.soft.hover`，静止无边无阴影；`ghost` 静止无底无边；三者 invalid 都画 `destructive` 边，几何不变。
- `field.soft.face` 是 `soft` 静止底色，`field.soft.hover` 是悬停底色，`"none"` 沿用静止；`soft` 不画静止边与阴影，悬停加深底色，获焦保留焦点边与焦点环，invalid 与 disabled 照常。
- nsh 里视图 hover 高于 focus-within，带外框的字段（`InputGroup`、`NumberInput`、combobox、`ColorFields`）焦点进来后撤掉悬停（`fieldLook` 的 `hasKeys`）。
- `field.shade` 是字段静止时取阴影的表面角色，与 `button.shade`、`choice.shade` 一样只取 `boxShadow`；底色始终是 `field.face`，`"none"` 不加阴影。

### 加槽的门槛

槽是契约里最贵的键：每加一个，每套主题都要有取值（可以沿用缺省），组件按值画的分支也多一路。新槽三条都满足才加：

1. 差异写不成已有层角色或槽上的值（`resolveSurface({ role })`、`field`、`choice`、`list`、`popup` 等）。先复用最近的槽：分段控件读 `tabs`，标签式的小块读 `badge`。
2. 差异在某个设计语言里有出处：一份平台规范（HIG、Material、Fluent），或一套真实主题要它，在上面这张表或该主题的 README 里点名。缺省值让不设它的主题画法不变。契约要表达的是设计语言，不只是随库分发的主题：第三方主题与以后扩展到别的主题上的取值都算。
3. 是值，不是结构：组件按值画同一种画法，不因槽值换一套布局。

新槽按它服务的层或角色命名，不按组件命名。过不了第 1 条、只属于一个组件的差异，留在该组件的 look 里，从已有的值推出来。门槛只管新键，不回溯已有键：已有键按现行契约为准。

控件组按控件命名（`slider`、`progress`），两件以上控件共用的按角色命名：轨道叫 `track`，指示点叫 `dot`。没有控件的角色组也按角色命名（`chart`）。组内的值按角色命名（`face`、`shade`、`edge`、`ink`、`height`），不为某个组件的部位另起一套。

[`theme-values.md`](theme-values.md) 列出五套核心主题（NSH Gallery、shadcn/ui、Apple、Material、WinUI 3）解析后的值。平台主题的依据与有意不做的原生差异写在 `themes/apple`、`themes/material`、`themes/winui` 的 README，不在组件里加分支；风格预设的取值来源与取舍写在各自目录的 README。

## 系统控件

主题不决定控件由谁来画。系统控件由应用 opt-in [`nsh-system-controls`](https://github.com/longbridge/nsh-system-controls)（见 [`ARCHITECTURE.md`](ARCHITECTURE.md#platform-modules)），它的外观、动效、触感与读屏由系统负责，不读主题的槽值。

## 作者工作流

改 `themes/<id>/index.ts`，然后：

```sh
bun run theme:build           # 导出 theme.json、DTCG、DESIGN.md
bun run check:theme           # build --check + lint + contrast + semantics --check + materials --check
bun run theme:contrast        # 单独跑 WCAG 2 AA 与填充分离
bun run docs:semantics        # 重写 docs/theme-values.md
bun run theme:diff            # 与 origin/main 比解析后的值；--same 不许已有键变
```

只改颜色时，`check:theme`、`theme:diff` 足够。改了尺寸、材质、状态或动效，打开受影响的演示看结果。契约（`schema.ts`、`seeds.ts`、`theme.ts`、`paradigm.ts`、`materials.ts`、`effects.ts`、`themes/nsh-gallery/index.ts`、导出脚本）或键的增删要先跑 `theme:diff`，再看每一套主题下的演示。`theme:diff` 把每个改动键分成颜色、其余值、契约（键的增删）。
