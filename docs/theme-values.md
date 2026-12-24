# 每套主题解析后的值

> 本页由 `bun run docs:semantics` 生成，请勿手改：修改 `packages/theme/themes/` 源码或生成器 `scripts/theme/semantics.ts` 后重新生成。`bun run check:theme` 会校验一致性。

本页列出 Theme v7 下六套主题（NSH Gallery、shadcn/ui、HeroUI、Apple、Material、WinUI）解析后的语义字段。架构与角色见 [`theme.md`](theme.md)，组件怎么读这些值见 [`component-authoring.md`](component-authoring.md)。

- **两值折叠**：`a / b` 表示两组取值不同（颜色与 `surfaces`/`elevation` 为 `light / dark`，`metrics` 为 `pointer / touch`）；一致时仅写一项。
- **缺省标记**：`—` 表示该字段未设置或为 `null`。

## 1 颜色角色（`theme.json`）

`theme.json` 的 `cssVars`：28 个亮暗角色（19 个调色板键、4 个配对前景、5 个图表系列）与 1 个外观无关角色（`scrim`）。`primary` 是主操作的填充；`primary-ink` 是强调色的墨色（链接、指示条、选中标记），未设时等于 `primary`。

| 角色 | 说明 | NSH Gallery | shadcn/ui | HeroUI | Apple | Material | WinUI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `background` | 页面画布的底 | `oklch(0.97399 0.00397 286.326)` / `oklch(0.21297 0.01273 264.257)` | `oklch(1 0 0)` / `oklch(0.145 0 0)` | `oklch(0.9702 0 0)` / `oklch(0.12 0.005 285.823)` | `oklch(1 0 0)` / `oklch(0 0 0)` | `oklch(0.98379 0.01284 321.894)` / `oklch(0.18738 0.01241 300.422)` | `oklch(0.96415 0 0)` / `oklch(0.24353 0 0)` |
| `card` | 卡片与面板的底 | `oklch(1 0 0)` / `oklch(0.25145 0.01219 264.328)` | `oklch(1 0 0)` / `oklch(0.205 0 0)` | `oklch(1 0 0)` / `oklch(0.2103 0.0059 285.89)` | `oklch(1 0 0)` / `oklch(0.22728 0.00382 286.092)` | `oklch(0.96728 0.01181 313.217)` / `oklch(0.22652 0.00999 303.714)` | `oklch(0.98809 0 0)` / `oklch(0.28908 0 0)` |
| `popover` | 浮层与菜单的底 | `oklch(0.97997 0.00397 286.326)` / `oklch(0.25145 0.01219 264.328)` | `oklch(1 0 0)` / `oklch(0.205 0 0)` | `oklch(1 0 0)` / `oklch(0.2103 0.0059 285.89)` | `oklch(1 0 0)` / `oklch(0.2939 0.00358 286.177)` | `oklch(0.95363 0.01471 312.243)` / `oklch(0.24451 0.01344 298.463)` | `oklch(0.98212 0 0)` / `oklch(0.29313 0 0)` |
| `muted` | 弱化容器的底与浅底 | `oklch(0.95222 0.00415 271.369)` / `oklch(0.29661 0.01168 264.381)` | `oklch(0.97 0 0)` / `oklch(0.269 0 0)` | `oklch(0.94 0.001 286.38)` / `oklch(0.274 0.006 286.03)` | `oklch(0.93459 0.00268 286.348)` / `oklch(0.31868 0.00703 285.994)` | `oklch(0.91401 0.01366 314.754)` / `oklch(0.32979 0.01247 298.761)` | `oklch(0.94912 0 0)` / `oklch(0.22645 0 0)` |
| `foreground` | 页面与各类面上的默认正文及图标墨色 | `oklch(0.18636 0.01318 264.182)` / `oklch(0.95193 0.00289 264.542)` | `oklch(0.145 0 0)` / `oklch(0.985 0 0)` | `oklch(0.2103 0.0059 285.89)` / `oklch(0.9911 0 0)` | `oklch(0 0 0)` / `oklch(1 0 0)` | `oklch(0.22652 0.00999 303.714)` / `oklch(0.91401 0.01366 314.754)` | `oklch(0.21779 0 0)` / `oklch(1 0 0)` |
| `muted-foreground` | 次要文字与图标 | `oklch(0.49859 0.01219 261.766)` / `oklch(0.69819 0.01118 261.782)` | `oklch(0.556 0 0)` / `oklch(0.708 0 0)` | `oklch(0.5517 0.0138 285.94)` / `oklch(0.705 0.015 286.067)` | `oklch(0.53 0.0059 286.23)` / `oklch(0.68188 0.01016 286.127)` | `oklch(0.39805 0.01736 303.721)` / `oklch(0.82875 0.01776 308.223)` | `oklch(0.47478 0 0)` / `oklch(0.84522 0 0)` |
| `primary` | 主操作与强调色的填充 | `oklch(0.84755 0.18012 124.318)` / `oklch(0.88837 0.16324 123.959)` | `oklch(0.205 0 0)` / `oklch(0.922 0 0)` | `oklch(0.6204 0.195 253.83)` | `oklch(0.60276 0.21771 257.424)` / `oklch(0.62425 0.20558 255.486)` | `oklch(0.49552 0.13046 293.709)` / `oklch(0.83493 0.09457 298.018)` | `oklch(0.49147 0.15959 254.594)` / `oklch(0.80403 0.12199 230.822)` |
| `primary-foreground` | 主操作填充上的字与图标 | `oklch(0.19339 0.0197 121.819)` | `oklch(0.985 0 0)` / `oklch(0.205 0 0)` | `oklch(0.9911 0 0)` | `oklch(1 0 0)` | `oklch(1 0 0)` / `oklch(0.3251 0.13529 291.152)` | `oklch(1 0 0)` / `oklch(0 0 0)` |
| `secondary` | 次操作控件的填充 | `oklch(0.96724 0.00414 271.369)` / `oklch(0.32935 0.01092 271.072)` | `oklch(0.97 0 0)` / `oklch(0.269 0 0)` | `oklch(0.94 0.001 286.38)` / `oklch(0.274 0.006 286.03)` | `oklch(0.95241 0.00133 286.375)` / `oklch(0.31868 0.00703 285.994)` | `oklch(0.91633 0.03651 303.106)` / `oklch(0.40052 0.034 298.591)` | `oklch(0.98809 0 0)` / `oklch(0.29716 0 0)` |
| `accent` | 悬停与选中项的浅高亮底 | `oklch(0.93609 0.00346 247.86)` / `oklch(0.32053 0.01145 264.401)` | `oklch(0.97 0 0)` / `oklch(0.269 0 0)` | `oklch(0.94 0.001 286.38)` / `oklch(0.274 0.006 286.03)` | `oklch(0.93459 0.00268 286.348)` / `oklch(0.31868 0.00703 285.994)` | `oklch(0.91633 0.03651 303.106)` / `oklch(0.40052 0.034 298.591)` | `oklch(0.93705 0 0)` / `oklch(0.31714 0 0)` |
| `border` | 容器与控件的常规发丝线 | `oklch(0.84192 0.00298 264.54)` / `oklch(0.32447 0.01141 264.404)` | `oklch(0.922 0 0)` / `oklch(1 0 0 / 0.1)` | `oklch(0.9 0.004 286.32)` / `oklch(0.28 0.006 286.033)` | `oklch(0.89478 0.00135 286.373)` / `oklch(0.3301 0.00522 286.11)` | `oklch(0.82875 0.01776 308.223)` / `oklch(0.39805 0.01736 303.721)` | `oklch(0.92191 0 0)` / `oklch(0.30919 0 0)` |
| `line` | 井内与内容区的分隔发丝线 | `oklch(0.89 0.00403 286.32)` / `oklch(0.31 0.01156 264.391)` | `oklch(0.922 0 0)` / `oklch(1 0 0 / 0.1)` | `oklch(0.92 0.004 286.32)` / `oklch(0.28 0.006 286.033)` | `oklch(0.35885 0.01198 285.781 / 0.2)` / `oklch(0.44729 0.00645 286.136 / 0.6)` | `oklch(0.82875 0.01776 308.223)` / `oklch(0.33 0.01736 303.721)` | `oklch(0.89 0 0)` / `oklch(0.36 0 0)` |
| `input` | 表单字段与控件边的线 | `oklch(0.81386 0.003 264.54)` / `oklch(0.3556 0.01115 264.424)` | `oklch(0.922 0 0)` / `oklch(1 0 0 / 0.15)` | `oklch(0.9 0.004 286.32)` / `oklch(0.28 0.006 286.033)` | `oklch(0.82715 0.00276 286.339)` / `oklch(0.36496 0.00509 286.145)` | `oklch(0.56675 0.01627 308.142)` / `oklch(0.65664 0.01531 304.011)` | `oklch(0.62006 0 0)` / `oklch(0.68622 0 0)` |
| `ring` | 焦点环的线 | `oklch(0.7307 0.01549 264.473)` / `oklch(0.49837 0.01905 262.684)` | `oklch(0.708 0 0)` / `oklch(0.556 0 0)` | `oklch(0.6204 0.195 253.83)` | `oklch(0.60276 0.21771 257.424)` / `oklch(0.62425 0.20558 255.486)` | `oklch(0.48593 0.03575 299.615)` / `oklch(0.83027 0.03743 303.029)` | `oklch(0.21779 0 0)` / `oklch(1 0 0)` |
| `info` | 提示状态的语义色 | `oklch(0.53418 0.17531 266.181)` / `oklch(0.7377 0.13479 263.817)` | `oklch(0.546 0.245 262.881)` / `oklch(0.707 0.165 254.624)` | `oklch(0.4974 0.138 254.22)` / `oklch(0.7215 0.1418 253.83)` | `oklch(0.60276 0.21771 257.424)` / `oklch(0.62425 0.20558 255.486)` | `oklch(0.49488 0.19916 260.601)` / `oklch(0.82483 0.07966 260.263)` | `oklch(0.49147 0.15959 254.594)` / `oklch(0.80403 0.12199 230.822)` |
| `success` | 成功与增长（上涨）的语义色 | `oklch(0.56078 0.1232 159.355)` / `oklch(0.77932 0.14805 162.141)` | `oklch(0.508 0.118 165.612)` / `oklch(0.765 0.177 163.223)` | `oklch(0.5089 0.1088 151.75)` / `oklch(0.8033 0.1407 150.81)` | `oklch(0.55845 0.14614 147.502)` / `oklch(0.75555 0.20825 146.984)` | `oklch(0.46701 0.12465 148.199)` / `oklch(0.79187 0.1427 151.592)` | `oklch(0.50725 0.16489 142.658)` / `oklch(0.75934 0.17155 141.348)` |
| `warning` | 警告状态的语义色 | `oklch(0.5909 0.13245 65.117)` / `oklch(0.82449 0.14865 73.346)` | `oklch(0.555 0.163 48.998)` / `oklch(0.828 0.189 84.429)` | `oklch(0.5152 0.0823 71.27)` / `oklch(0.8669 0.1009 76.34)` | `oklch(0.54737 0.14708 48.886)` / `oklch(0.78237 0.17106 67.223)` | `oklch(0.4917 0.11532 59.988)` / `oklch(0.83272 0.14292 74.076)` | `oklch(0.53885 0.12069 65.216)` / `oklch(0.90397 0.18827 100.526)` |
| `destructive` | 危险操作与错误的语义色 | `oklch(0.58301 0.18974 19.874)` / `oklch(0.70034 0.19197 18.007)` | `oklch(0.577 0.245 27.325)` / `oklch(0.704 0.191 22.216)` | `oklch(0.4921 0.1478 24.92)` / `oklch(0.7023 0.1431 24.63)` | `oklch(0.65421 0.23214 28.659)` / `oklch(0.6633 0.22361 28.292)` | `oklch(0.50128 0.17832 28.705)` / `oklch(0.83449 0.06771 22.012)` | `oklch(0.53615 0.19119 30.071)` / `oklch(0.79111 0.12251 13.299)` |
| `primary-ink` | 强调色的墨色：链接、指示条、选中标记、图标与边线（缺省 `primary`） | `oklch(0.536 0.15368 133.676)` / `var(--primary)` | `var(--primary)` | `oklch(0.4974 0.138 254.22)` / `oklch(0.7215 0.1418 253.83)` | `var(--primary)` | `var(--primary)` | `oklch(0.38687 0.14996 259)` / `oklch(0.8943 0.08425 214.859)` |
| `card-foreground` | 卡片与面板底上的字与图标（缺省同 `foreground`） | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` |
| `popover-foreground` | 浮层与菜单底上的字与图标（缺省同 `foreground`） | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` |
| `secondary-foreground` | 次操作填充上的字与图标（缺省同 `foreground`） | `var(--foreground)` | `var(--foreground)` | `oklch(0.4974 0.138 254.22)` / `oklch(0.7215 0.1418 253.83)` | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` |
| `accent-foreground` | 悬停与选中浅底上的字与图标（缺省同 `foreground`） | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` | `var(--foreground)` |
| `chart-1` | 图表第 1 系列（缺省 `primary`） | `var(--primary)` | `oklch(0.87 0 0)` | `var(--primary)` | `var(--primary)` | `var(--primary)` | `var(--primary)` |
| `chart-2` | 图表第 2 系列（缺省 `info`） | `var(--info)` | `oklch(0.556 0 0)` | `var(--info)` | `var(--info)` | `var(--info)` | `var(--info)` |
| `chart-3` | 图表第 3 系列（缺省 `success`） | `var(--success)` | `oklch(0.439 0 0)` | `var(--success)` | `var(--success)` | `var(--success)` | `var(--success)` |
| `chart-4` | 图表第 4 系列（缺省 `warning`） | `var(--warning)` | `oklch(0.371 0 0)` | `var(--warning)` | `var(--warning)` | `var(--warning)` | `var(--warning)` |
| `chart-5` | 图表第 5 系列（缺省 `destructive`） | `var(--destructive)` | `oklch(0.269 0 0)` | `var(--destructive)` | `var(--destructive)` | `var(--destructive)` | `var(--destructive)` |
| `scrim` | 模态与抽屉背后的遮罩 | `oklch(0 0 0 / 0.45)` | `oklch(0 0 0 / 0.5)` | `oklch(0 0 0 / 0.5)` | `oklch(0 0 0 / 0.4)` | `oklch(0 0 0 / 0.32)` | `oklch(0 0 0 / 0.302)` |

## 2 shape

圆角刻度与圆角曲率（`continuous` 或 `circular`）。

| 字段 | 说明 | NSH Gallery | shadcn/ui | HeroUI | Apple | Material | WinUI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `shape.control` | 常规控件圆角 | 8 | 8 | 12 | 8 | 4 | 4 |
| `shape.container` | 卡片与面板容器圆角 | 12 | 12 | 24 | 12 | 12 | 8 |
| `shape.modal` | 浮层与模态框圆角 | 14 | 14 | 24 | 16 | 28 | 8 |
| `shape.curve` | 圆角曲率：连续曲线（Apple）还是圆弧 | `continuous` | `continuous` | `circular` | `continuous` | `circular` | `circular` |

## 3 typography

8 个字阶角色的字重与字距（字号与行高共享于 `SHARED_TYPE_SCALE`）。

| 字段 | 说明 | NSH Gallery | shadcn/ui | HeroUI | Apple | Material | WinUI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `typography.micro.fontWeight` | 最小号说明（计数、轴标签）的字重 | 400 | 400 | 400 | 400 | 400 | 400 |
| `typography.micro.letterSpacing` | 最小号说明（计数、轴标签）的字距 | 0 | 0 | 0 | 0 | 0 | 0 |
| `typography.caption.fontWeight` | 小号说明的字重 | 400 | 400 | 400 | 400 | 500 | 400 |
| `typography.caption.letterSpacing` | 小号说明的字距 | 0 | 0 | 0 | 0 | 0.5 | 0 |
| `typography.detail.fontWeight` | 分组标题的字重 | 400 | 400 | 400 | 400 | 400 | 400 |
| `typography.detail.letterSpacing` | 分组标题的字距 | 0 | 0 | 0 | 0 | 0.4 | 0 |
| `typography.body.fontWeight` | 正文的字重 | 400 | 400 | 400 | 400 | 400 | 400 |
| `typography.body.letterSpacing` | 正文的字距 | 0 | 0 | 0 | 0 | 0.25 | 0 |
| `typography.label.fontWeight` | 控件标签的字重 | 500 | 500 | 500 | 400 | 500 | 400 |
| `typography.label.letterSpacing` | 控件标签的字距 | 0 | 0 | 0 | 0 | 0.1 | 0 |
| `typography.title.fontWeight` | 区块标题的字重 | 600 | 600 | 600 | 600 | 500 | 600 |
| `typography.title.letterSpacing` | 区块标题的字距 | 0 | 0 | 0 | 0 | 0.15 | 0 |
| `typography.headline.fontWeight` | 页面标题的字重 | 600 | 600 | 600 | 600 | 400 | 600 |
| `typography.headline.letterSpacing` | 页面标题的字距 | 0 | 0 | 0 | 0 | 0 | 0 |
| `typography.display.fontWeight` | 大号标题的字重 | 600 | 600 | 600 | 600 | 400 | 600 |
| `typography.display.letterSpacing` | 大号标题的字距 | 0 | 0 | 0 | 0 | 0 | 0 |

## 4 metrics

指针（左）与触屏（右）两档的尺寸、密度、命中范围、图标与线宽。线宽是主题写的点值：运行时不足 1 点取一个设备像素（`1 / pixelRatio()`），1 点及以上取整到设备像素。

| 字段 | 说明 | NSH Gallery | shadcn/ui | HeroUI | Apple | Material | WinUI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `metrics.height.sm` | 小档控件高度 | 24 / 32 | 24 / 32 | 32 / 36 | 24 / 32 | 24 / 32 | 24 / 32 |
| `metrics.height.md` | 中档控件高度 | 28 / 40 | 28 / 40 | 36 / 40 | 28 / 44 | 32 / 40 | 32 / 40 |
| `metrics.height.lg` | 大档控件与行高 | 32 / 48 | 32 / 48 | 40 / 44 | 32 / 56 | 40 / 56 | 40 / 48 |
| `metrics.icon.sm` | 小档图标尺寸 | 12 / 16 | 12 / 16 | 12 / 16 | 12 / 16 | 12 / 16 | 12 / 16 |
| `metrics.icon.md` | 中档图标尺寸 | 16 / 20 | 16 / 20 | 16 / 20 | 16 / 20 | 16 / 20 | 16 / 20 |
| `metrics.icon.lg` | 大档图标尺寸 | 20 / 24 | 20 / 24 | 20 / 24 | 20 / 24 | 20 / 24 | 20 / 24 |
| `metrics.density.pad` | 页面内边距 | 12 | 12 | 16 | 16 | 16 | 12 / 16 |
| `metrics.density.gap` | 页面区块间距 | 12 | 12 | 12 | 12 | 12 | 8 / 12 |
| `metrics.control.padding` | 控件水平内边距 | 8 | 8 | 16 | 8 | 8 | 6 / 8 |
| `metrics.control.gap` | 控件内图标与文字间距 | 8 | 8 | 8 | 8 | 8 | 8 / 12 |
| `metrics.item.inset` | 列表选中行相对容器边的缩进 | 4 / 8 | 4 / 8 | 4 / 8 | 4 / 0 | 0 | 4 / 8 |
| `metrics.item.pad` | 列表行内边距 | 8 | 8 | 8 | 8 / 16 | 12 | 11 / 12 |
| `metrics.item.bleed` | 列表首行之上与末行之下留白 | 4 / 8 | 4 / 8 | 4 / 8 | 4 / 8 | 8 | 4 / 8 |
| `metrics.hit` | 触控目标最小边长（0 表示不补范围） | 0 / 44 | 0 / 44 | 0 / 44 | 0 / 44 | 0 / 48 | 0 / 44 |
| `metrics.stroke.hairline` | 发丝线宽（点，不足 1 点即一个设备像素） | 1 | 1 | 1 | 0.5 | 1 | 1 |
| `metrics.stroke.control` | 控件描边线宽 | 1 | 1 | 1 | 1 | 1 | 1 |

## 5 feedback

统一的交互反馈原语：hover、press、focus、disabled、passive。

| 字段 | 说明 | NSH Gallery | shadcn/ui | HeroUI | Apple | Material | WinUI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `feedback.hover.overlay` | 悬停状态的墨色叠层透明度（0 不叠层） | 0 | 0 | 0 | 0 | 0.08 | 0 |
| `feedback.hover.fill` | 通用悬停底色 | `foreground/5` | `accent` | `accent` | `foreground/6` | `foreground/8` | `oklch(0.97315 0 0)` / `oklch(0.31714 0 0)` |
| `feedback.hover.faceOpacity` | 填充控件在指针下时的不透明度；写了 `primary.face` 时不读 | 0.94 | 0.94 | 0.94 | 0.94 | 0.94 | 0.94 |
| `feedback.hover.primary.face` | 主色面悬停时换的底色；none 沿用自身底色，按 `faceOpacity` 淡化 | `none` | `none` | `oklch(from {primary} calc(l + 0.0371) calc(c * 0.9) h)` | `none` | `none` | `none` |
| `feedback.hover.destructiveTint` | 破坏性裸控件在指针下的蒙色浓度 | 0.16 | 0.16 | 0.16 | 0.16 | 0.16 | 0.16 |
| `feedback.hover.grow` | 指针下的放大倍数（1 不放大） | 1.1 | 1.1 | 1 | 1.1 | 1.1 | 1.1 |
| `feedback.hover.surface.foreground` | 悬停表面的前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` |
| `feedback.hover.surface.shadow` | 悬停表面的投影 | `["edgeSurface","sm"]` | `sm` | `["edgeSurface","sm"]` | `["edgeSurface","sm"]` | `sm` | — |
| `feedback.hover.surface.background` | 悬停表面的底 | `popover` / `input` | `accent` | `popover` / `input` | `foreground/6` | `card` | `oklch(0.98211 0 0 / 0.502)` / `oklch(1 0 0 / 0.082)` |
| `feedback.hover.surface.border` | 悬停表面的边 | `border` / `foreground/10` | `transparent` | `border` / `foreground/10` | `transparent` | `transparent` | `oklch(0 0 0 / 0.059)` / `oklch(1 0 0 / 0.071)` |
| `feedback.press.scale` | 按下缩放倍数（1 不缩放） | 0.97 | 1 | 0.97 | 0.97 | 1 | 1 |
| `feedback.press.compactScale` | 紧凑控件（图标按钮、选择框）的按下缩放倍数 | 0.95 | 0.9 | 0.97 | 0.9 | 0.9 | 0.9 |
| `feedback.press.translateX` | 按下水平位移（pt） | 0 | 0 | 0 | 0 | 0 | 0 |
| `feedback.press.translateY` | 按下垂直位移（pt） | 0 | 0 | 0 | 0 | 0 | 0 |
| `feedback.press.stretch` | 鼠标按下拖动时沿方向的最大拉伸比例（0 不拉伸；触摸与键盘只取按下深度） | 0 | 0 | 0 | 0.12 | 0 | 0 |
| `feedback.press.follow` | 鼠标按下时可朝指针移动的距离（pt，0 不动） | 0 | 0 | 0 | 6 | 0 | 0 |
| `feedback.press.overlay` | 按下状态的墨色叠层透明度 | 0 | 0 | 0 | 0 | 0.1 | 0 |
| `feedback.press.tint` | 无自身表面的控件按下时的墨色蒙层浓度 | 0.1 | 0.1 | 0 | 0.1 | 0.1 | 0.1 |
| `feedback.press.destructiveTint` | 破坏性控件按下时的蒙色浓度 | 0.22 | 0.22 | 0.22 | 0.22 | 0.22 | 0.22 |
| `feedback.press.surface.foreground` | 按下表面的前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` | `muted-foreground` |
| `feedback.press.surface.shadow` | 按下表面的投影 | `inset` | — | `inset` | — | `sm` | — |
| `feedback.press.surface.background` | 按下表面的底 | `muted` / `line` | `border` / `oklch(0.34846 0 0)` | `muted` / `line` | `foreground/16` / `foreground/20` | `card` | `oklch(0.98211 0 0 / 0.302)` / `oklch(1 0 0 / 0.031)` |
| `feedback.press.surface.border` | 按下表面的边 | `input` / `foreground/10` | `transparent` | `input` / `foreground/10` | `transparent` | `transparent` | `oklch(0 0 0 / 0.059)` / `oklch(1 0 0 / 0.071)` |
| `feedback.press.primary.opacity` | 主色面按下时的不透明度 | 0.88 | 0.88 | 1 | 0.72 | 1 | 1 |
| `feedback.focus.style` | 焦点环画法：halo / outline / double | `halo` | `halo` | `outline` | `halo` | `outline` | `double` |
| `feedback.focus.width` | 焦点环线宽 | 3 | 3 | 2 | 3 | 3 | 2 |
| `feedback.focus.offset` | 焦点环外扩偏移 | 0 | 0 | 2 | 0 | 2 | 0 |
| `feedback.focus.innerColor` | double 焦点环的内分隔线颜色 | `card` | `card` | `card` | `card` | `card` | `oklch(1 0 0)` / `oklch(0.14479 0 0)` |
| `feedback.disabled.contentOpacity` | 禁用态内容透明度 | 0.5 | 0.5 | 0.5 | 0.4 | 0.38 | 0.36 |
| `feedback.disabled.triggerOpacity` | 禁用且自身是触发器的行（子菜单）的透明度 | 0.35 | 0.35 | 0.35 | 0.35 | 0.35 | 0.35 |
| `feedback.disabled.replaceFace` | 禁用时是否整面替换为 disabled.surface | false | false | false | false | true | true |
| `feedback.disabled.surface.background` | 禁用表面的底 | `secondary` | `secondary` | `secondary` | `secondary` | `foreground/12` | `oklch(0.97015 0 0)` / `oklch(0.28502 0 0)` |
| `feedback.disabled.surface.foreground` | 禁用表面的前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground/38` | `oklch(0.68949 0 0)` / `oklch(0.54863 0 0)` |
| `feedback.disabled.surface.shadow` | 禁用表面的投影 | `["edgeSurface","sm"]` | `["edgeSurface","sm"]` | `["edgeSurface","sm"]` | `["edgeSurface","sm"]` | — | — |
| `feedback.disabled.surface.border` | 禁用表面的边 | `border` | `border` | `border` | `border` | `transparent` | `oklch(0 0 0 / 0.059)` / `oklch(1 0 0 / 0.071)` |
| `feedback.passive.restOpacity` | 非交互指示器（如滚动条滑块）静止透明度 | 0.5 | 0.5 | 0.5 | 0.5 | 0.38 | 0.5 |
| `feedback.passive.pressedOpacity` | 非交互指示器按下透明度 | 0.7 | 0.7 | 0.7 | 0.7 | 1 | 1 |
| `feedback.passive.valueOpacity` | 只读数值文字的透明度 | 0.6 | 0.6 | 0.6 | 0.6 | 0.6 | 0.6 |
| `feedback.press.primary.face` | 主色面按下时换的底色 | — | — | `oklch(from {primary} calc(l + 0.0371) calc(c * 0.9) h)` | — | — | `oklch(from {primary} calc(l + 0.08583) calc(c - 0.02736) calc(h - 4.588))` / `oklch(from {primary} calc(l - 0.10374) calc(c - 0.02007) calc(h - 0.3))` |
| `feedback.focus.haloOpacity` | halo 焦点环的透明度（0..1） | — | — | — | 0.5 | — | — |
| `feedback.hover.surface.elevation` | 悬停表面的平台阴影高度（dp） | — | — | — | — | 1 | — |
| `feedback.press.surface.elevation` | 按下表面的平台阴影高度（dp） | — | — | — | — | 1 | — |
| `feedback.hover.surface.borderBottom` | 悬停表面的下边 | — | — | — | — | — | `oklch(0 0 0 / 0.161)` |
| `feedback.hover.surface.borderTop` | 悬停表面的上边 | — | — | — | — | — | `oklch(1 0 0 / 0.094)` |
| `feedback.press.primary.ink` | 主色面按下时换的前景色 | — | — | — | — | — | `oklch(from {primary} calc(l + 0.38098) calc(c - 0.12205) calc(h - 7.591))` / `oklch(from {primary} calc(l - 0.37697) calc(c - 0.06321) calc(h - 0.988))` |

## 6 motion

过渡时长与缓动、默认弹簧与 snappy / smooth / bouncy 分档，以及入场、指示器、展开和按压预设。

| 字段 | 说明 | NSH Gallery | shadcn/ui | HeroUI | Apple | Material | WinUI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `motion.springs.snappy.stiffness` | 灵敏弹簧刚度 | 420 | 420 | 420 | 520 | 520 | 650 |
| `motion.springs.snappy.damping` | 灵敏弹簧阻尼 | 34 | 34 | 34 | 34 | 32 | 52 |
| `motion.springs.snappy.mass` | 灵敏弹簧质量 | 1 | 1 | 1 | — | — | — |
| `motion.instant.duration` | 状态淡变的时长（ms） | 120 | 120 | 120 | 120 | 100 | 83 |
| `motion.instant.easing` | 状态淡变的缓动曲线 | `out-cubic` | `out-cubic` | `out-cubic` | `out-cubic` | `standard` | `decelerate` |
| `motion.fast.duration` | 微交互的时长（ms） | 180 | 180 | 180 | 180 | 150 | 167 |
| `motion.fast.easing` | 微交互的缓动曲线 | `out-cubic` | `out-cubic` | `out-cubic` | `out-cubic` | `standard` | `point-to-point` |
| `motion.base.duration` | 日常反馈的时长（ms） | 240 | 240 | 240 | 240 | 250 | 250 |
| `motion.base.easing` | 日常反馈的缓动曲线 | `out-cubic` | `out-cubic` | `out-cubic` | `out-cubic` | `standard` | `decelerate` |
| `motion.slow.duration` | 大面过渡的时长（ms） | 360 | 360 | 360 | 360 | 400 | 333 |
| `motion.slow.easing` | 大面过渡的缓动曲线 | `out-cubic` | `out-cubic` | `out-cubic` | `out-cubic` | `emphasized-decelerate` | `decelerate` |
| `motion.slower.duration` | 大面与主题过渡的时长（ms） | 500 | 500 | 500 | 500 | 500 | 500 |
| `motion.slower.easing` | 大面与主题过渡的缓动曲线 | `out-cubic` | `out-cubic` | `out-cubic` | `out-cubic` | `emphasized-decelerate` | `decelerate` |
| `motion.presets.popoverEnter.fromScale` | 弹出层入场初始缩放 | 0.96 | 0.96 | 0.9 | 0.94 | 0.96 | 0.98 |
| `motion.presets.popoverEnter.fromY` | 弹出层入场初始 Y 偏移 | 0 | 0 | 4 | -4 | -4 | -6 |
| `motion.presets.popoverEnter.timing` | 弹出层入场使用的时序档位 | `fast` | `fast` | `fast` | `fast` | `fast` | `fast` |
| `motion.presets.dialogEnter.fromScale` | 对话框入场初始缩放 | 0.96 | 0.96 | 1.05 | 0.94 | 0.94 | 1.05 |
| `motion.presets.dialogEnter.fromY` | 对话框入场初始 Y 偏移 | 0 | 0 | 0 | 8 | 8 | 0 |
| `motion.presets.dialogEnter.timing` | 对话框入场使用的时序档位 | `base` | `base` | `base` | `base` | `slow` | `base` |
| `motion.presets.indicatorGlide.timing` | 指示器/滑块滑动使用的时序档位 | `fast` | `fast` | `fast` | `fast` | `fast` | `fast` |
| `motion.presets.spin.duration` | 加载旋转循环时长（ms） | 800 | 800 | 800 | 900 | 1000 | 1200 |
| `motion.presets.spin.easing` | 加载旋转循环缓动曲线 | `linear` | `linear` | `linear` | `linear` | `linear` | `linear` |
| `motion.presets.pulse.duration` | 脉冲循环时长（ms） | 2000 | 2000 | 2000 | 1800 | 1600 | 1600 |
| `motion.presets.pulse.easing` | 脉冲循环缓动曲线 | `in-out-cubic` | `in-out-cubic` | `in-out-cubic` | `in-out-cubic` | `in-out-cubic` | `in-out-cubic` |
| `motion.presets.sweep.duration` | 不确定进度条扫动周期（ms） | 800 | 800 | 800 | 900 | 1000 | 1200 |
| `motion.presets.sweep.easing` | 不确定进度条扫动缓动曲线 | `in-out-cubic` | `in-out-cubic` | `in-out-cubic` | `in-out-cubic` | `in-out-cubic` | `in-out-cubic` |
| `motion.presets.shake.duration` | 拒绝抖动时长（ms） | 400 | 400 | 400 | 350 | 300 | 380 |
| `motion.presets.shake.easing` | 拒绝抖动缓动曲线 | `out-cubic` | `out-cubic` | `out-cubic` | `out-cubic` | `out-cubic` | `out-cubic` |
| `motion.presets.themeSwitch.kind` | 运行时切换主题的屏幕过渡方式 | `fade` | `none` | `fade` | `dissolve` | `radial-wipe` | `fade` |
| `motion.presets.themeSwitch.duration` | 运行时切换主题过渡时长 | 200 | 0 | 200 | 240 | 320 | 167 |
| `motion.presets.press.timing.duration` | 按压下沉的时长（ms） | 180 | — | — | — | — | — |
| `motion.presets.press.timing.easing` | 按压下沉的缓动曲线 | `soft-settle` | — | — | — | — | — |
| `motion.springs.smooth.stiffness` | 顺滑弹簧刚度 | — | — | — | 340 | 360 | 420 |
| `motion.springs.smooth.damping` | 顺滑弹簧阻尼 | — | — | — | 34 | 38 | 42 |
| `motion.springs.bouncy.stiffness` | 回弹弹簧刚度 | — | — | — | 380 | 320 | 360 |
| `motion.springs.bouncy.damping` | 回弹弹簧阻尼 | — | — | — | 26 | 22 | 40 |
| `motion.presets.popoverEnter.spring` | 弹出层入场弹簧：true 用默认弹簧，或 snappy / smooth / bouncy | — | — | — | `smooth` | `smooth` | `smooth` |
| `motion.presets.dialogEnter.spring` | 对话框入场弹簧：true 用默认弹簧，或 snappy / smooth / bouncy | — | — | — | `bouncy` | `bouncy` | `bouncy` |
| `motion.presets.indicatorGlide.spring` | 指示器滑动弹簧：true 用默认弹簧，或 snappy / smooth / bouncy | — | — | — | `snappy` | `snappy` | `snappy` |
| `motion.presets.reveal.spring` | 展开面板的弹簧：true 用默认弹簧，或 snappy / smooth / bouncy | — | — | — | `smooth` | `smooth` | `smooth` |
| `motion.presets.press.spring` | 按压过渡的弹簧：true 用默认弹簧，或 snappy / smooth / bouncy | — | — | — | `snappy` | — | — |
| `motion.spring.stiffness` | 物理弹性刚度 | — | — | — | 360 | 380 | 500 |
| `motion.spring.damping` | 物理弹性阻尼 | — | — | — | 30 | 32 | 46 |

## 7 surfaces

7 个纯结构表面角色（`card`、`chrome`、`inset`、`overlay`、`modal`、`hint`、`glass`），亮暗差异折在一格。主色面与凸起控件面归在 `controls.face`。

| 字段 | 说明 | NSH Gallery | shadcn/ui | HeroUI | Apple | Material | WinUI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `surfaces.card.background` | 卡片面的底 | `card` | `card` | `card` | `card` | `card` | `card` |
| `surfaces.card.foreground` | 卡片面的前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` |
| `surfaces.card.border` | 卡片面的边 | `border` | `border` | `transparent` | `border` | `transparent` | `oklch(0 0 0 / 0.059)` / `oklch(0 0 0 / 0.102)` |
| `surfaces.card.shadow` | 卡片面的投影 | `md` | `md` | `md` | — | `md` | — |
| `surfaces.chrome.foreground` | 窗口边框面的前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` |
| `surfaces.chrome.background` | 窗口边框面的底 | `oklch(0.94619 0.00416 271.368)` / `oklch(0.18636 0.01318 264.182)` | `oklch(0.985 0 0)` / `oklch(0.205 0 0)` | `card` | `oklch(0.96257 0.00665 286.274)` / `oklch(0.22728 0.00382 286.092)` | `card` | `oklch(0.93911 0 0)` / `oklch(0.2178 0 0)` |
| `surfaces.chrome.border` | 窗口边框面的边 | `oklch(0.90146 0.00405 286.318)` / `oklch(0.27221 0.01194 264.355)` | `border` / `oklch(1 0 0 / 0.1)` | `oklch(0.90146 0.00405 286.318)` / `oklch(0.27221 0.01194 264.355)` | `oklch(0 0 0 / 0.1)` / `oklch(1 0 0 / 0.1)` | — | — |
| `surfaces.chrome.borderBottom` | 窗口边框面的下边 | `line` | `line` | `line` | — | — | — |
| `surfaces.inset.foreground` | 凹槽井面的前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` |
| `surfaces.inset.border` | 凹槽井面的边 | `border` | `border` | `transparent` | `input` | `muted-foreground` | `oklch(0 0 0 / 0.059)` / `oklch(1 0 0 / 0.071)` |
| `surfaces.inset.shadow` | 凹槽井面的投影 | `inset` | `inset` | `inset` | — | — | — |
| `surfaces.inset.background` | 凹槽井面的底 | `oklch(0.96124 0.00414 271.369)` / `oklch(0.23027 0.01247 264.293)` | `muted` | `muted` | `oklch(0.96257 0.00665 286.274)` / `oklch(0.29471 0.00718 285.951)` | `oklch(from {primary} 0.96124 calc(c * 0.03173386) calc(h - 22.34))` / `oklch(from {primary} 0.23027 calc(c * 0.13186) calc(h - 33.725))` | `oklch(0.94611 0 0)` / `oklch(0.23075 0 0)` |
| `surfaces.overlay.background` | 菜单与浮层面的底 | `popover` | `card` | `popover` | `popover` | `popover` | `popover` |
| `surfaces.overlay.foreground` | 菜单与浮层面的前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` |
| `surfaces.overlay.border` | 菜单与浮层面的边 | `border` | `border` | `transparent` | `transparent` | `transparent` | `oklch(0 0 0 / 0.059)` / `oklch(0 0 0 / 0.2)` |
| `surfaces.overlay.shadow` | 菜单与浮层面的投影 | `lg` | `lg` | `lg` | `lg` | `lg` | `lg` |
| `surfaces.modal.background` | 对话框与抽屉面的底 | `card` | `card` | `popover` | `card` / `popover` | `oklch(from {primary} 0.93251 calc(c * 0.11336808) calc(h + 18.531))` / `oklch(from {primary} 0.2859 calc(c * 0.13672412) calc(h + 0.615))` | `background` |
| `surfaces.modal.foreground` | 对话框与抽屉面的前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` |
| `surfaces.modal.border` | 对话框与抽屉面的边 | `border` | `border` | `transparent` | `transparent` | `transparent` | `oklch(0 0 0 / 0.059)` / `oklch(0 0 0 / 0.2)` |
| `surfaces.modal.shadow` | 对话框与抽屉面的投影 | `xl` | `xl` | `xl` | `xl` | `xl` | `xl` |
| `surfaces.hint.background` | 提示面的底 | `card` | `foreground` | `popover` | `card` | `oklch(from {primary} 0.31066 calc(c * 0.08699985) calc(h + 14.347))` / `foreground` | `popover` |
| `surfaces.hint.foreground` | 提示面的前景色 | `foreground` | `background` | `foreground` | `foreground` | `oklch(from {primary} 0.95906 calc(c * 0.09466503) calc(h + 24.033))` / `oklch(from {primary} 0.31066 calc(c * 0.12001692) calc(h + 10.038))` | `foreground` |
| `surfaces.hint.border` | 提示面的边 | `border` | `transparent` | `transparent` | `transparent` | `transparent` | `oklch(0 0 0 / 0.059)` / `oklch(0 0 0 / 0.2)` |
| `surfaces.hint.shadow` | 提示面的投影 | `lg` | `none` | `lg` | `lg` | `xl` | `md` |
| `surfaces.glass.foreground` | 玻璃面的前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` |
| `surfaces.glass.border` | 玻璃面的边 | `#FFFFFF99` / `#FFFFFF2E` | `#FFFFFF99` / `#FFFFFF2E` | `#FFFFFF99` / `#FFFFFF2E` | `#FFFFFF99` / `#FFFFFF2E` | `#FFFFFF99` / `transparent` | `#FFFFFF99` / `#FFFFFF2E` |
| `surfaces.glass.shadow` | 玻璃面的投影 | `["edgeSurface","sm"]` | `sm` | `sm` | `["edgeSurface","sm"]` | `lg` | — |
| `surfaces.glass.material` | 玻璃面的材质 | `glass` | — | — | `glass` | — | `acrylic` |
| `surfaces.glass.background` | 玻璃面的底 | `popover` / `card` | `card` | `popover` / `card` | `popover` / `card` | `popover` | `popover` |
| `surfaces.chrome.material` | 窗口边框面的材质 | — | — | — | `acrylic` | — | `mica` |
| `surfaces.overlay.material` | 菜单与浮层面的材质 | — | — | — | `acrylic` | — | `acrylic` |
| `surfaces.modal.material` | 对话框与抽屉面的材质 | — | — | — | `mica` | — | `mica` |
| `surfaces.hint.material` | 提示面的材质 | — | — | — | `acrylic` | — | `acrylic` |
| `surfaces.card.elevation` | 卡片面的平台阴影高度（dp） | — | — | — | — | 1 | — |
| `surfaces.overlay.elevation` | 菜单与浮层面的平台阴影高度（dp） | — | — | — | — | 3 | — |
| `surfaces.modal.elevation` | 对话框与抽屉面的平台阴影高度（dp） | — | — | — | — | 6 | — |
| `surfaces.hint.elevation` | 提示面的平台阴影高度（dp） | — | — | — | — | 6 | — |
| `surfaces.glass.elevation` | 玻璃面的平台阴影高度（dp） | — | — | — | — | 3 | — |
| `surfaces.chrome.sheen` | 窗口边框面的内高光 | — | — | — | — | — | `[{"y":1,"blur":0,"color":"oklch(1 0 0 / 0.6)"}]` / `[{"y":1,"blur":0,"color":"oklch(1 0 0 / 0.09)"}]` |
| `surfaces.inset.borderBottom` | 凹槽井面的下边 | — | — | — | — | — | `oklch(0 0 0 / 0.447)` / `oklch(1 0 0 / 0.545)` |
| `surfaces.glass.sheen` | 玻璃面的内高光 | — | — | — | — | — | `[{"y":1,"blur":0,"color":"oklch(1 0 0 / 0.6)"}]` / `[{"y":1,"blur":0,"color":"oklch(1 0 0 / 0.09)"}]` |

## 8 elevation

亮暗两套投影刻度与硬边高光。

| 字段 | 说明 | NSH Gallery | shadcn/ui | HeroUI | Apple | Material | WinUI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `elevation.sm` | 控件投影 | `0 1px 0 oklch(0.1686 0.02256 263.693 / 0.05)` / `0 1px 1px oklch(0 0 0 / 0.12)` | `0 1px 2px oklch(0 0 0 / 0.05)` | `0 0 0 1px oklch(0 0 0 / 0.04), 0 1px 2px 0 oklch(0 0 0 / 0.04)` / `0 0 0 1px oklch(1 0 0 / 0.14), 0 1px 2px 0 oklch(0 0 0 / 0.4)` | `0 1px 2px oklch(0 0 0 / 0.12)` / `0 1px 2px oklch(0 0 0 / 0.2)` | `0 1px 2px oklch(0 0 0 / 0.3), 0 1px 3px 1px oklch(0 0 0 / 0.15)` | — |
| `elevation.md` | 卡片投影 | `0 1px 0 oklch(0.1686 0.02256 263.693 / 0.04)` / `0 1px 0 oklch(0 0 0 / 0.35)` | `0 1px 3px oklch(0 0 0 / 0.1), 0 1px 2px -1px oklch(0 0 0 / 0.1)` | `0 0 0 1px oklch(0 0 0 / 0.04), 0 1px 2px 0 oklch(0 0 0 / 0.04)` / `0 0 0 1px oklch(1 0 0 / 0.14), 0 1px 2px 0 oklch(0 0 0 / 0.4)` | — | `0 1px 2px oklch(0 0 0 / 0.3), 0 1px 3px 1px oklch(0 0 0 / 0.15)` | `0 0 2px oklch(0 0 0 / 0.12), 0 4px 8px oklch(0 0 0 / 0.14)` / `0 0 2px oklch(0 0 0 / 0.24), 0 4px 8px oklch(0 0 0 / 0.28)` |
| `elevation.lg` | 浮层投影 | `0 1px 0 oklch(0.1686 0.02256 263.693 / 0.04), 0 12px 28px -10px oklch(0.1686 0.02256 263.693 / 0.22)` / `0 1px 0 oklch(0 0 0 / 0.4), 0 16px 32px -10px oklch(0 0 0 / 0.6)` | `0 4px 6px -1px oklch(0 0 0 / 0.1), 0 2px 4px -2px oklch(0 0 0 / 0.1)` | `0 2px 8px 0 oklch(0 0 0 / 0.06), 0 -6px 12px 0 oklch(0 0 0 / 0.03), 0 14px 28px 0 oklch(0 0 0 / 0.08)` / `inset 0 0 1px 0 oklch(1 0 0 / 0.3)` | `0 0 0 0.5px oklch(0 0 0 / 0.08), 0 8px 24px oklch(0 0 0 / 0.14)` / `0 0 0 0.5px oklch(1 0 0 / 0.1), 0 8px 24px oklch(0 0 0 / 0.38)` | `0 1px 2px oklch(0 0 0 / 0.3), 0 2px 6px 2px oklch(0 0 0 / 0.15)` | `0 0 8px oklch(0 0 0 / 0.12), 0 16px 32px oklch(0 0 0 / 0.14)` / `0 0 8px oklch(0 0 0 / 0.4), 0 16px 32px oklch(0 0 0 / 0.48)` |
| `elevation.xl` | 模态框投影 | `0 1px 0 oklch(0.1686 0.02256 263.693 / 0.04), 0 12px 28px -10px oklch(0.1686 0.02256 263.693 / 0.22)` / `0 1px 0 oklch(0 0 0 / 0.4), 0 16px 32px -10px oklch(0 0 0 / 0.6)` | `0 10px 15px -3px oklch(0 0 0 / 0.1), 0 4px 6px -4px oklch(0 0 0 / 0.1)` | `0 2px 8px 0 oklch(0 0 0 / 0.06), 0 -6px 12px 0 oklch(0 0 0 / 0.03), 0 14px 28px 0 oklch(0 0 0 / 0.08)` / `inset 0 0 1px 0 oklch(1 0 0 / 0.3)` | `0 0 0 0.5px oklch(0 0 0 / 0.08), 0 18px 48px oklch(0 0 0 / 0.2)` / `0 0 0 0.5px oklch(1 0 0 / 0.1), 0 18px 48px oklch(0 0 0 / 0.5)` | `0 1px 3px oklch(0 0 0 / 0.3), 0 4px 8px 3px oklch(0 0 0 / 0.15)` | `0 0 8px oklch(0 0 0 / 0.12), 0 64px 128px oklch(0 0 0 / 0.14)` / `0 0 8px oklch(0 0 0 / 0.4), 0 64px 128px oklch(0 0 0 / 0.48)` |
| `elevation.inset` | 凹槽内阴影 | `inset 0 1px 1px oklch(0.1686 0.02256 263.693 / 0.06)` / `inset 0 1px 1px oklch(0 0 0 / 0.2)` | — | — | — | — | — |
| `elevation.edgeSurface` | 凸起表面的高光硬边 | `inset 0 1px 0 oklch(1 0 0), inset 0 2px 0 oklch(1 0 0 / 0.6)` / `inset 0 1px 1px oklch(1 0 0 / 0.08)` | — | — | `0 0 0 0.5px oklch(0 0 0 / 0.08)` / `0 0 0 0.5px oklch(1 0 0 / 0.1)` | — | — |
| `elevation.edgeAccent` | 强调面的高光与投影边 | `inset 0 1px 0 oklch(from {primary} calc(l * 1.094) calc(c * 0.496) h), inset 0 -1px 0 oklch(from {primary} calc(l * 0.9448) calc(c * 0.96) h), 0 1px 0 oklch(from {primary} calc(l * 0.5045) calc(c * 0.625) h / 0.14)` / `inset 0 1px 0 oklch(from {primary} calc(l * 1.0644) calc(c * 0.476) h), inset 0 -1px 0 oklch(from {primary} calc(l * 0.9078) calc(c * 0.932) h), 0 1px 0 oklch(0 0 0 / 0.35)` | — | — | — | — | — |

## 9 controls

19 个控件组的稀疏配方，没有布尔特征开关；零星保留项通过数值退化实现（如 `switch.thumb.on`）。滑杆与进度条共读 `track`（面、阴影、边），单选框、进度点与滑杆手柄共读 `dot`（外围环与状态环宽，内点由容器减两倍环宽得出）。`face.primary` 是主色控件面，`face.raised` 是凸起控件面，二者的层级、边框与投影与表面角色同构。

| 字段 | 说明 | NSH Gallery | shadcn/ui | HeroUI | Apple | Material | WinUI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `controls.face.raised.background` | 凸起控件面的底 | `secondary` | `secondary` | `card` | `oklch(1 0 0)` / `oklch(0.36 0.004 286.1)` | `secondary` | `oklch(1 0 0)` / `oklch(0.301 0 0)` |
| `controls.face.raised.foreground` | 凸起控件面的前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` |
| `controls.face.raised.shadow` | 凸起控件面的投影 | `["edgeSurface","sm"]` | `sm` | `sm` | `0 0.5px 1px oklch(0 0 0 / 0.12)` / — | `sm` | — |
| `controls.face.raised.border` | 凸起控件面的边 | `border` / `foreground/10` | `transparent` | `transparent` | `transparent` | `transparent` | `oklch(0 0 0 / 0.059)` / `oklch(1 0 0 / 0.071)` |
| `controls.face.primary.background` | 主色控件面的底 | `primary` | `primary` | `primary` | `primary` | `primary` | `primary` |
| `controls.face.primary.foreground` | 主色控件面的前景色 | `primary-foreground` | `primary-foreground` | `primary-foreground` | `primary-foreground` | `primary-foreground` | `primary-foreground` |
| `controls.face.primary.shadow` | 主色控件面的投影 | `edgeAccent` | — | — | — | — | — |
| `controls.face.primary.border` | 主色控件面的边 | `oklch(from {primary} calc(l * 0.861) calc(c * 0.975) calc(h + 1.749))` / `oklch(from {primary} calc(l * 0.9343) calc(c * 1.006) calc(h + 0.628))` | `transparent` | `transparent` | `transparent` | `transparent` | `oklch(from {primary} calc(l * 1.0737) calc(c * 0.939) calc(h - 2.253))` / `oklch(from {primary} calc(l * 1.0165) calc(c * 0.938) calc(h - 0.822))` |
| `controls.button.corner.sm` | 小号按钮圆角策略 | `control` | `control` | `full` | 5 / `full` | `full` | `control` |
| `controls.button.corner.md` | 中号按钮圆角策略 | `control` | `control` | `full` | 6 / `full` | `full` | `control` |
| `controls.button.corner.lg` | 大号按钮圆角策略 | `control` | `control` | `full` | `full` | `full` | `control` |
| `controls.button.pressed.face` | 选中按钮的底面 | `oklch(0.89487 0.00554 274.959)` / `oklch(0.42689 0.01421 264.414)` | `accent` | `tint(primary)` | `primary` | `secondary` | `primary` |
| `controls.button.pressed.ink` | 选中按钮的前景色 | `foreground` | `foreground` | `primary-ink` | `primary-foreground` | `foreground` | `primary-foreground` |
| `controls.button.tinted.face` | 着色开关选中时的底色 | `primary/12` | `primary/12` | `primary/12` | `primary/12` | `primary/12` | `primary/12` |
| `controls.button.tinted.edge` | 着色开关选中时的描边 | `primary-ink/45` | `primary-ink/45` | `primary-ink/45` | `primary-ink/45` | `primary-ink/45` | `primary-ink/45` |
| `controls.button.secondary.face` | 次要按钮的底面；颜色是平的填充，{ face: raised } 是带边与投影的凸起面 | `{"face":"raised"}` | `secondary` | `secondary` | `secondary` | `secondary` | `{"face":"raised"}` |
| `controls.button.secondary.hover` | 次要按钮悬停时的底面；none 走 feedback 的状态层（凸起面走 feedback.hover.surface） | `none` | `oklch(0.943 0 0)` / `oklch(0.31 0 0)` | `oklch(0.9108 0.0012 286.28)` / `oklch(0.3027 0.0058 286.03)` | `oklch(0.915 0.002 286.3)` / `oklch(0.375 0.007 286)` | `none` | `none` |
| `controls.button.secondary.press` | 次要按钮按下时的底面；none 走 feedback 的状态层（凸起面走 feedback.press.surface） | `none` | `border` / `oklch(0.34846 0 0)` | `oklch(0.9108 0.0012 286.28)` / `oklch(0.3027 0.0058 286.03)` | `oklch(0.87 0.002 286.3)` / `oklch(0.43 0.007 286)` | `none` | `none` |
| `controls.button.secondary.disabled` | 主题替换禁用面时次要按钮的底面；none 取 feedback.disabled.surface 的底 | `none` | `none` | `none` | `none` | `none` | `none` |
| `controls.button.outline.face` | 描边按钮的浅底；none 为无底 | `card` / `input/30` | `card` / `input/30` | `transparent` | `oklch(1 0 0)` / `oklch(0.36 0.004 286.1)` | `none` | `none` |
| `controls.button.outline.edge` | 描边按钮的边；所有主题都有 | `border` / `foreground/18` | `border` / `input` | `border` | `foreground/14` | `input` | `line` / `foreground/18` |
| `controls.button.outline.hover` | 描边按钮悬停时的底；none 走 feedback 的状态层 | `muted` / `input/50` | `accent` / `input/50` | `secondary/60` | `oklch(0.962 0.0013 286.4)` / `oklch(0.4 0.005 286.1)` | `none` | `none` |
| `controls.button.outline.press` | 描边按钮按下时的底；none 走 feedback 的状态层 | `accent` / `input/70` | `oklch(0.943 0 0)` / `input/70` | `secondary/60` | `oklch(0.925 0.0018 286.3)` / `oklch(0.45 0.006 286.1)` | `none` | `none` |
| `controls.button.outline.shade` | 描边按钮的投影；none 为平的 | `none` | `{"face":"raised"}` | `none` | `{"face":"raised"}` | `none` | `none` |
| `controls.button.destructive.edge` | 危险按钮的边 | `destructive/32` | `none` | `none` | `none` | `none` | `none` |
| `controls.button.shade` | 按钮使用的表面角色 | `{"face":"raised"}` | `{"face":"raised"}` | `none` | `none` | `none` | `{"face":"raised"}` |
| `controls.badge.corner` | 徽章圆角策略 | `control` | `full` | `full` | `full` | `full` | `control` |
| `controls.badge.field.corner` | 字段内徽章（组合框已选值）的圆角策略 | `control` | 6 | `control` | `full` | 8 | `control` |
| `controls.badge.field.face` | 字段内徽章的底色；none 为空底 | `muted` | `muted` | `muted` | `muted` | `none` | `muted` |
| `controls.badge.field.edge` | 字段内徽章的描边色；none 无描边 | `none` | `none` | `none` | `none` | `border` | `none` |
| `controls.field.trigger` | 选择器触发器静止时画字段还是标准按钮 | `field` | `field` | `field` | `field` | `field` | `button` |
| `controls.field.face` | 输入框底色 | `background` / `input/30` | `background` / `input/30` | `card` | `card` / `background` | `transparent` | `oklch(1 0 0)` / `oklch(0.301 0 0)` |
| `controls.field.soft.face` | `soft` 变体的静止底色（不画静止边） | `foreground/9` / `foreground/8` | `foreground/6` / `foreground/8` | `foreground/5` / `foreground/9` | `foreground/5` / `foreground/10` | `foreground/10` / `foreground/16` | `foreground/5` / `foreground/6` |
| `controls.field.soft.hover` | `soft` 变体悬停时的底色；none 沿用静止底色 | `foreground/12` | `foreground/8` / `foreground/12` | `foreground/7` / `foreground/12` | `foreground/7` / `foreground/14` | `foreground/14` / `foreground/22` | `foreground/8` / `foreground/9` |
| `controls.field.hover.face` | 指针悬停时输入框底色；none 沿用静止底色 | `none` | `none` | `none` | `none` | `none` | `oklch(0.98211 0 0 / 0.502)` / `oklch(1 0 0 / 0.082)` |
| `controls.field.hover.edge` | 指针悬停时输入框边框色；none 不描边 | `oklch(0.69542 0.00939 264.505)` / `oklch(0.54061 0.01194 261.771)` | `muted-foreground` | `none` | `foreground/30` | `foreground` | `muted-foreground` |
| `controls.field.shade` | 输入框静止时取阴影的表面角色，只取 boxShadow，底色仍是 face；none 无阴影 | `none` | `{"face":"raised"}` | `{"face":"raised"}` | `inset` | `none` | `none` |
| `controls.field.edge.sides` | 输入框是否绘制左右与上边框 | true | true | true | true | true | true |
| `controls.field.edge.color` | 输入框四周边框色 | `input` | `input` | `none` | `border` / `input` | `input` | `line` |
| `controls.field.edge.bottom` | 输入框底边颜色 | `input` | `input` | `none` | `border` / `input` | `input` | `input` |
| `controls.field.focus.line` | 输入框获焦时是否加粗底线 | false | false | false | false | false | true |
| `controls.field.focus.width` | 输入框获焦线宽 | 3 | 3 | 3 | 3 | 2 | 2 |
| `controls.field.focus.shape` | 输入框获焦的画法：edge 为边加两道描边，ring 为主题焦点环；颜色恒为 primary-ink | `edge` | `ring` | `edge` | `ring` | `edge` | `edge` |
| `controls.field.focus.face` | 输入框获焦时底色；none 沿用静止底色 | `none` | `none` | `none` | `none` | `none` | `oklch(1 0 0)` / `oklch(0.285 0 0)` |
| `controls.choice.size` | 选择控件命中或视觉方框外尺寸 | 16 / 22 | 16 / 22 | 16 / 22 | 16 / 22 | 20 / 24 | 20 / 24 |
| `controls.choice.box` | 选择控件框体尺寸 | 16 / 20 | 16 / 20 | 16 / 20 | 16 / 20 | 18 / 22 | 20 / 24 |
| `controls.choice.corner` | 复选框圆角策略 | 5 / 7 | 4 / 6 | 6 / 7 | 4 / 7 | 2 / 3 | 4 / 6 |
| `controls.choice.cell` | 网格单元选择（日历日期）的圆角策略；full 为圆 | `control` | `control` | `full` | `full` | `full` | `full` |
| `controls.choice.face` | 未选中选择框底色 | `card` / `input/30` | `card` / `input/30` | `card` | `muted` / `secondary` | `none` | `{"surface":"inset"}` |
| `controls.choice.shade` | 选择框表面角色 | `inset` | `none` | `{"face":"raised"}` | `none` | `none` | `none` |
| `controls.choice.edge.width` | 选择框描边宽 | 1 | 1 | 0 | 1 | 2 | 1 |
| `controls.choice.edge.color` | 选择框默认描边色 | `input` / `foreground/20` | `input` / `foreground/20` | `none` | `none` | `muted-foreground` | `input` |
| `controls.choice.edge.disabled` | 选择框禁用态描边色，`none` 表示禁用时无边 | `input` / `foreground/40` | `input` / `foreground/40` | `none` | `none` | `muted-foreground` | `input` |
| `controls.choice.checked.face` | 复选框选中底面 | `{"face":"primary"}` | `{"face":"primary"}` | `{"face":"primary"}` | `{"face":"primary"}` | `primary` | `primary` |
| `controls.choice.radio.checked.face` | 单选框选中面 | `{"face":"primary"}` | `none` | `{"face":"primary"}` | `{"face":"primary"}` | `none` | `primary` |
| `controls.dot.inset` | 单选框、进度点与滑杆手柄内点外围环的静止宽度；内点直径 = 容器 - 2 × 该值 | 5 / 7 | 4 / 6 | 4.5 / 6 | 5 / 7 | 5 / 6 | 4 / 5 |
| `controls.switch.size` | 默认开关轨道宽高 `[w, h]` | `[36,20]` / `[44,24]` | `[32,18]` / `[44,24]` | `[40,20]` / `[48,24]` | `[54,24]` / `[63,28]` | `[40,24]` / `[52,32]` | `[40,20]` / `[44,22]` |
| `controls.switch.trackOffFace` | 开关关闭态轨道底色 | `{"surface":"inset"}` | `input` / `oklch(0.28969 0 0)` | `secondary` | `oklch(0.928 0.004 286.3)` / `{"surface":"inset"}` | `muted` | `{"surface":"inset"}` |
| `controls.switch.trackOffShade` | 开关关闭态轨道取阴影的表面角色；none 为平的 | `inset` | `inset` | `inset` | `inset` | `inset` | `inset` |
| `controls.switch.small.size` | 小号开关轨道宽高 `[w, h]` | `[28,16]` / `[36,20]` | `[24,14]` / `[36,20]` | `[32,16]` / `[40,20]` | `[44,20]` / `[48,22]` | `[32,20]` / `[40,24]` | `[32,16]` / `[36,18]` |
| `controls.switch.small.thumb` | 小号开关滑块尺寸 | 12 / 16 | 12 / 16 | `[16.5,12]` / `[22,16]` | `[26,16]` / `[28,18]` | 12 / 16 | 10 / 12 |
| `controls.switch.edge.off` | 开关关闭态边框宽 | 1 | 0 | 0 | 0 | 2 | 1 |
| `controls.switch.edge.on` | 开关打开态边框宽 | 1 | 0 | 0 | 0 | 0 | 0 |
| `controls.switch.edge.color` | 开关边框色 | `border` | `none` | `none` | `none` | `input` | `input` |
| `controls.switch.thumb.size` | 开关滑块常态尺寸 | 16 / 20 | 16 / 20 | `[22,16]` / `[27.5,20]` | `[31,20]` / `[37,24]` | 16 / 20 | 12 / 14 |
| `controls.switch.thumb.on` | 开关滑块打开态尺寸（`same` 表示不变，Material 为放大） | `same` | `same` | `same` | `same` | 20 / 24 | `same` |
| `controls.switch.thumb.press` | 开关滑块按下态尺寸 | 18 / 22 | `same` | `same` | `[41,27]` / `[49,32]` | 22 / 28 | `[17,14]` / `[20,16]` |
| `controls.switch.thumb.face` | 开关滑块常态底色 | `oklch(1 0 0)` / `oklch(0.92199 0.00419 271.367)` | `background` / `foreground` | `oklch(1 0 0)` | `primary-foreground` | `muted-foreground` | `muted-foreground` |
| `controls.switch.thumb.gradient` | 开关滑块常态渐变 | `linear-gradient(180deg, oklch(1 0 0) 0%, {secondary} 100%)` / `linear-gradient(180deg, {foreground} 0%, oklch(0.88185 0.00589 264.53) 100%)` | — | — | — | — | — |
| `controls.switch.thumb.edge` | 开关滑块常态边色 | `input` / `oklch(0.8324 0.00597 264.528)` | `transparent` | `transparent` | `transparent` | `transparent` | `transparent` |
| `controls.switch.thumb.shadow` | 开关滑块投影 | `sm` | `sm` | `sm` | `sm` | — | — |
| `controls.switch.thumb.checked.face` | 开关滑块打开态底色 | `oklch(1 0 0)` | `background` / `primary-foreground` | `primary-foreground` | `primary-foreground` | `primary-foreground` | `primary-foreground` |
| `controls.switch.thumb.checked.edge` | 开关滑块打开态边色 | `oklch(from {primary} calc(l * 0.8507) calc(c * 0.873) calc(h + 0.458))` / `oklch(from {primary} calc(l * 0.8101) calc(c * 0.969) calc(h + 1.497))` | `transparent` | `transparent` | `transparent` | `transparent` | `transparent` |
| `controls.track.face` | 滑杆与进度条轨道未填的底色；`resolveSurface({ role: "inset" })` 为主题凹槽 | `oklch(0.93714 0.00417 271.368)` / `oklch(0.33232 0.01134 264.409)` | `muted` | `secondary` | `muted` / `oklch(0.34609 0.00689 286.034)` | `secondary` | `input` |
| `controls.track.shade` | 轨道借用的表面角色阴影（none 无阴影） | `inset` | `none` | `none` | `none` | `none` | `none` |
| `controls.track.edge.color` | 轨道边色 | `border` | `none` | `none` | `none` | `none` | `none` |
| `controls.track.edge.width` | 轨道边宽 | 1 | 1 | 1 | 1 | 1 | 1 |
| `controls.fill.gradient` | 滑杆与进度条填充的底色/渐变；null 沿用主色控件面（`controlFace(primary)`）的渐变或纯色 | `linear-gradient(180deg, oklch(from {primary} calc(l * 0.9495) calc(c * 1.008) calc(h + 1.743)) 0%, oklch(from {primary} calc(l * 0.8858) calc(c * 1.025) calc(h + 2.476)) 100%)` / `linear-gradient(180deg, oklch(from {primary} calc(l * 0.9945) calc(c * 0.976) calc(h - 0.022)) 0%, oklch(from {primary} calc(l * 0.9453) calc(c * 1.009) calc(h + 0.178)) 100%)` | — | — | — | — | — |
| `controls.fill.edge` | 滑杆与进度条填充的描边色；none 不描边 | `oklch(from {primary} calc(l * 0.861) calc(c * 0.975) calc(h + 1.749))` / `oklch(from {primary} calc(l * 0.8101) calc(c * 0.969) calc(h + 1.497))` | `none` | `none` | `none` | `none` | `none` |
| `controls.fill.highlight` | 滑杆与进度条填充的内高光阴影；none 无高光 | `inset 0 1px 0 oklch(from {primary} calc(l * 1.0138) calc(c * 0.763) h)` / `inset 0 1px 0 oklch(from {primary} calc(l * 1.0304) calc(c * 0.71) h)` | `none` | `none` | `none` | `none` | `none` |
| `controls.slider.height` | 滑杆轨道粗细 | 6 / 8 | 6 / 8 | 20 | 4 / 6 | 4 / 6 | 4 / 6 |
| `controls.slider.band` | 滑杆容器高度 | 20 / 32 | 20 / 32 | 20 / 32 | 24 / 32 | 20 / 32 | 32 / 36 |
| `controls.slider.thumb.size` | 滑杆手柄尺寸 | 14 / 20 | 16 / 20 | `[28,20]` | `[20,16]` / `[37,24]` | 16 / 20 | 20 / 26 |
| `controls.slider.thumb.dragging` | 滑杆手柄按下尺寸 | 16 / 32 | 16 / 32 | `[25,18]` | `[27,21]` / `[49,32]` | 16 / 32 | `same` |
| `controls.slider.thumb.face` | 滑杆手柄底色 | `oklch(1 0 0)` / `oklch(0.92199 0.00419 271.367)` | `background` / `foreground` | `primary-foreground` | `primary-foreground` | `primary` | `oklch(1 0 0)` / `oklch(0.39042 0 0)` |
| `controls.slider.thumb.gradient` | 滑杆手柄渐变 | `linear-gradient(180deg, oklch(1 0 0) 0%, {secondary} 100%)` / `linear-gradient(180deg, {foreground} 0%, oklch(0.88185 0.00589 264.53) 100%)` | — | — | — | — | — |
| `controls.slider.thumb.edge` | 滑杆手柄边色 | `input` / `oklch(0.8324 0.00597 264.528)` | `primary-ink` | `primary` | `border` | `transparent` | `oklch(0 0 0 / 0.059)` / `oklch(1 0 0 / 0.071)` |
| `controls.slider.thumb.shadow` | 滑杆手柄投影 | `sm` | `sm` | `sm` | `sm` | — | — |
| `controls.progress.height` | 进度条高度 | 6 | 6 | 8 | 8 | 4 | 3 |
| `controls.progress.thinHeight` | 卡片内容里的细进度条高度（toast） | 4 | 4 | 4 | 4 | 4 | 4 |
| `controls.progress.sweep` | 不确定进度条扫动方式：单条或双条 | `single` | `single` | `single` | `single` | `single` | `dual` |
| `controls.scrollbar.thickness` | 滚动条拇指粗细（指针 / 触屏） | 6 / 3 | 6 / 3 | 6 / 3 | 6 / 3 | 6 / 3 | 6 / 3 |
| `controls.splitter.handleWidth` | 分隔条手柄宽度 | 3 | 3 | 3 | 3 | 3 | 3 |
| `controls.chart.mark.size` | 图表标记（悬停点）的尺寸 | 10 | 10 | 10 | 10 | 10 | 10 |
| `controls.chart.mark.ring` | 图表标记切出线外的环宽 | 2 | 2 | 2 | 2 | 2 | 2 |
| `controls.chart.legend.size` | 图例色块边长 | 9 | 9 | 9 | 9 | 9 | 9 |
| `controls.chart.legend.corner` | 图例色块圆角策略 | 2.5 | 2.5 | 2.5 | 2.5 | 2.5 | 2.5 |
| `controls.spinner.trackOpacity` | 环形加载器底环透明度 | 0.25 | 0.25 | 0.25 | 0 | 0 | 0 |
| `controls.spinner.shape` | 加载器形状：环、缺口弧或十二辐花瓣 | `ring` | `ring` | `ring` | `petals` | `ring` | `arc` |
| `controls.popup.corner` | 弹出层圆角策略 | `container` | `control` | `container` | `container` | `control` | `container` |
| `controls.list.item.highlight` | 列表临时高亮（键盘或指针）底色 | `foreground/4` | `foreground/4` | `foreground/4` | `foreground/4` | `foreground/8` | `foreground/4` |
| `controls.list.item.selected` | 列表持久选中项底色 | `foreground/8` | `foreground/8` | `foreground/8` | `foreground/8` | `foreground/12` | `foreground/8` |
| `controls.list.item.selectedHover` | 列表选中项在指针下的底色 | `foreground/10` | `foreground/10` | `foreground/10` | `foreground/10` | `foreground/14` | `foreground/10` |
| `controls.list.item.hover` | 列表行指针悬停底色 | `foreground/4` | `foreground/4` | `foreground/4` | `foreground/4` | `foreground/8` | `foreground/4` |
| `controls.list.item.edge` | 列表高亮项描边色 | `none` | `none` | `none` | `none` | `none` | `none` |
| `controls.list.item.selectedMark` | 列表选中行标记形态：尾随对勾（check）或前置 3×16 强调竖条（pill） | `check` | `check` | `check` | `check` | `check` | `pill` |
| `controls.list.item.rowHeight.title` | 列表单行行的最小高度（指针 / 触屏） | 32 / 44 | 32 / 44 | 36 / 44 | 32 / 44 | 32 / 44 | 36 / 44 |
| `controls.list.item.rowHeight.detail` | 列表双行行的最小高度（指针 / 触屏） | 40 / 52 | 40 / 52 | 48 / 52 | 40 / 52 | 40 / 52 | 40 / 52 |
| `controls.list.option.highlight` | 弹出选项与 Command 行聚焦高亮底色 | `tint(primary)` | `foreground/8` | `foreground/9` / `foreground/7` | `primary` | `foreground/12` | `foreground/8` |
| `controls.list.option.selected` | 弹出选项已选行底色，比高亮轻一档 | `foreground/4` | `foreground/4` | `transparent` | `foreground/4` | `foreground/8` | `foreground/4` |
| `controls.list.option.edge` | 弹出选项与 Command 行高亮描边色；none 不描边 | `none` | `none` | `none` | `none` | `none` | `none` |
| `controls.tabs.track.face` | 标签栏轨道底色 | `accent` / `secondary` | `muted` | `foreground/5` / `foreground/9` | `oklch(0.56919 0.01523 285.906 / 0.12)` / `oklch(0.56919 0.01523 285.906 / 0.24)` | `none` | `{"surface":"inset"}` |
| `controls.tabs.track.edge.color` | 标签栏轨道边色 | `none` | `none` | `none` | `none` | `border` | `line` |
| `controls.tabs.track.edge.width` | 标签栏轨道边宽 | 1 | 1 | 1 | 1 | 1 | 1 |
| `controls.tabs.track.corner` | 标签栏轨道圆角策略 | `full` | `control` | 20 | `full` | `full` | `control` |
| `controls.tabs.track.shade` | 标签栏轨道投影所借的表面角色（`none` 为无投影） | `none` | `inset` | `none` | `inset` | `inset` | `inset` |
| `controls.tabs.indicator.foreground` | 标签栏选中滑块前景色 | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` | `foreground` |
| `controls.tabs.indicator.shadow` | 标签栏选中滑块投影 | `sm` | `sm` | `sm` | — | — | — |
| `controls.tabs.indicator.background` | 标签栏选中滑块底色 | `card` / `background` | `card` / `input` | `card` / `oklch(0.3964 0.01 285.93)` | `card` / `oklch(0.5007 0.0047 286.229)` | `secondary` | `card` |
| `controls.tabs.indicator.border` | 标签栏选中滑块边色 | `card` / `background` | `transparent` / `input` | `transparent` | `transparent` | `transparent` | `transparent` |
| `controls.toolbar.track.face` | 工具栏与 ToggleGroup 轨道底色（`none` 为无底色） | `{"surface":"inset"}` | `none` | `none` | `{"surface":"inset"}` | `{"surface":"inset"}` | `{"surface":"inset"}` |
| `controls.toolbar.track.edge.color` | 工具栏与 ToggleGroup 轨道边色（`none` 为无边） | `line` | `line` | `line` | `line` | `line` | `line` |
| `controls.toolbar.track.edge.width` | 工具栏与 ToggleGroup 轨道边宽 | 1 | 1 | 1 | 1 | 1 | 1 |
| `controls.toolbar.track.corner` | 工具栏与 ToggleGroup 轨道圆角策略 | `control` | `control` | `control` | `control` | `control` | `control` |
| `controls.toolbar.track.shade` | 工具栏与 ToggleGroup 轨道投影所借的表面角色（`none` 为无投影） | `none` | `none` | `none` | `none` | `none` | `none` |
| `controls.well.edge` | 输入井（Well）边框色 | `border` | `border` | `border` | `none` | `none` | `border` |
| `controls.list.item.selectedWeight` | 列表选中行标题字重（缺省为行自身字重） | — | 600 | — | — | — | — |
| `controls.dot.pressed` | 外围环按下宽度（缺省与静止相同） | — | — | 3.5 / 4.5 | — | — | 5 / 6 |
| `controls.face.raised.sheen` | 凸起控件面的内高光 | — | — | — | `[{"y":1,"blur":0,"color":{"color":"foreground","alpha":0.08}}]` | — | — |
| `controls.switch.thumb.pressOpacity` | 开关滑块按下时的不透明度（Liquid Glass 抬起变透明；省略为 1） | — | — | — | 0.5 | — | — |
| `controls.slider.thumb.draggingOpacity` | 滑杆手柄拖动时的不透明度（省略为 1） | — | — | — | 0.5 | — | — |
| `controls.list.item.selectedMaterial` | 列表持久选中项材质：system 在 macOS 上让列表行与树行用系统选中材质代替选中底色；省略用选中底色 | — | — | — | `system` | — | — |
| `controls.tabs.selectedWeight` | 选中标签的文字字重（缺省为 `label` 字重） | — | — | — | 400 / 600 | — | — |
| `controls.face.raised.elevation` | 凸起控件面的平台阴影高度（dp） | — | — | — | — | 1 | — |
| `controls.tabs.indicator.elevation` | 标签栏选中滑块的平台阴影高度（dp） | — | — | — | — | 0 | — |
| `controls.face.raised.borderBottom` | 凸起控件面的下边 | — | — | — | — | — | `oklch(0 0 0 / 0.161)` |
| `controls.face.raised.borderTop` | 凸起控件面的上边 | — | — | — | — | — | `oklch(1 0 0 / 0.094)` |
| `controls.face.primary.borderBottom` | 主色控件面的下边 | — | — | — | — | — | `oklch(from {primary} calc(l * 0.87) calc(c * 0.9) calc(h - 1.632))` / `oklch(from {primary} calc(l * 0.8965) calc(c * 0.8875) calc(h - 0.155))` |
| `controls.dot.hover` | 外围环悬停宽度（缺省与静止相同） | — | — | — | — | — | 3 / 4 |
| `controls.dot.edge.width` | 指示点内描边线宽 | — | — | — | — | — | 1 |
| `controls.dot.edge.color` | 指示点内描边色；none 无描边 | — | — | — | — | — | `oklch(0 0 0 / 0.059)` / `oklch(1 0 0 / 0.071)` |
| `controls.dot.color` | 滑杆手柄内点颜色；缺省时手柄是一整盘（无内点） | — | — | — | — | — | `primary` |
| `controls.switch.thumb.hover` | 开关滑块悬停态尺寸（省略同常态，WinUI 为放大） | — | — | — | — | — | 14 / 16 |
