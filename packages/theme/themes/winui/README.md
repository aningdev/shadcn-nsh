# WinUI 3

Windows 的平台主题（`id: "winui"`，标签 WinUI 3）。`nativeTheme()` 在 `platform.os` 为 `windows` 时返回它。依据是 Fluent 2 / WinUI 3：`ControlCornerRadius` 4、`OverlayCornerRadius` 8、Accent 蓝、Acrylic，以及无过冲的减速动效。控件资源见 WinUI 3 的 `*_themeresources.xaml` 与 [Windows 应用设计](https://learn.microsoft.com/windows/apps/design/)。

## 核心实现映射

**色彩。** 亮色 `background` `#F3F3F3`（`oklch(0.96415 0 0)`）。`primary` 与 `info` 同为 `#005FB8`（`oklch(0.49147 0.15959 254.594)`）。暗色 `primary` / `info` 为 `#60CDFF`（`oklch(0.80403 0.12199 230.822)`）。`tints.info` 是浅蓝实色：亮 `#E5F1FB`（`oklch(0.9521 0.01859 242.967)`）、暗 `#1E3246`（`oklch(0.30996 0.04454 249.438)`）。`scrim` 为 `oklch(0 0 0 / 0.302)`。`chart` 固定取 `primary` / `info` / `success` / `warning` / `destructive`。

**Surface、Mica、Acrylic 与阴影。** 五个角色带系统材质：`chrome` 与 `modal` 用 `thick`，`overlay` 与 `hint` 用 `regular`，`glass` 用 `clear`；`card`、`raised`、`inset`、`primary` 是不透明实色。这些角色不请求系统玻璃。浮层与材质角色保留 WinUI 自己的顶部高光 sheen（亮 `oklch(1 0 0 / 0.6)`、暗 `/ 0.09`），填充全部不透明，由运行时按 `materialMode` 画平台原生材质（iOS/macOS view 的 backdrop）、Windows popup 的 Acrylic（role 填充与 tint 按材质 `windows.opacity` 合成）；平台画不了系统材质时直接用角色自己的不透明表面，没有 CSS 回退。不透明窗口元素不能使用系统 Acrylic；窗口外壳的 Mica 仍是应用壳的 `window.backdrop`，与表面角色分开。窗口 Mica 上的内容栏由 `window.content` 画出 WinUI 的 NavigationView 内容网格：`face` 是 `LayerFillColorDefault`（亮 `oklch(1 0 0 / 0.502)` / `#FFFFFF80`，暗 `oklch(0.348 0 0 / 0.298)` / `#3A3A3A4C`），`corner` 为 overlay 圆角 8，`edge` 是只画上、左两边的 `CardStrokeColorDefault`（亮 `oklch(0 0 0 / 0.059)` / `#0000000F`，暗 `oklch(1 0 0 / 0.051)` / `#FFFFFF0D`）；侧栏收起、内容占满整窗时只保留 `face`。

| 角色      | 材质      | sheen（亮/暗） |
| --------- | --------- | -------------- |
| `chrome`  | `thick`   | 0.6 / 0.09     |
| `overlay` | `regular` | 0.6 / 0.09     |
| `modal`   | `thick`   | 0.6 / 0.09     |
| `hint`    | `regular` | 0.6 / 0.09     |
| `glass`   | `clear`   | 0.6 / 0.09     |

`card` 边为半透明黑（亮 0.059 / 暗 0.102），无投影。`elevation.sm` 为空；`md` / `lg` / `xl` 是环境阴影。

**圆角与曲线。** `control` / `container` / `modal` 为 4 / 8 / 8，`curve: "circular"`。不要改成 `continuous`。字段内徽章（`badge.field`，组合框的已选值）沿用基底的 `control` 圆角与 `muted` 扁平底，对应 Toolkit `TokenizingTextBox` 的 token。

**密度。** 指针档是 WinUI Standard：高 24 / 32 / 40，`density` pad 12、gap 8，行 inset 4、pad 11，控件 padding 6、gap 8（`Button_themeresources.xaml` 与 `MenuFlyoutItemThemePadding`，记在 `meta.scaleCitations`）。触屏是本库加一档：高 32 / 40 / 48，pad 16、gap 12，行 inset 8、pad 12。字重只有 400 与 600；`label` 为 400。不设平台字号。

**Motion。** 83 / 167 / 250 / 333 ms（`decelerate`，`fast` 为 `point-to-point`）。弹簧注释要求阻尼比 ≥ 1、无过冲：`500/46`，`snappy` `650/52`，`smooth` `420/42`，`bouncy` `360/40`。`popoverEnter` 自 0.98 / −6；`dialogEnter` 自 1.05 / 0。没有按下弹簧。`themeSwitch` 为 `fade` 167 ms。悬停是换色，不是 overlay。按下 `scale` 1，强调面另有按下的背景与前景。焦点 `double`，宽 2、偏移 0；内线亮白、暗 `oklch(0.14479 0 0)`。禁用内容透明度 0.36，`replaceFace`。

## 关键控件与有意取舍

| 控件     | 本主题怎么画                                                                                                                                                                                                                                          | 为什么这样做 / 不做什么                                                                                        |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Button   | 次要是灰填充、无边；描边只有一条 `line` 边、无底。破坏性无边                                                                                                                                                                                          | 变体的含义跨主题一致，不照搬 WinUI 标准按钮的“有底又有边”；那种面留给选择器触发器。圆角 4，不改胶囊            |
| Field    | 底 `ControlFillColorDefault`，四边 `line`，底边 `input`；焦点线宽 2、色 `primary`                                                                                                                                                                     | WinUI 的浅盒加深底边（`ControlStrongStroke`）                                                                  |
| Choice   | 20 / 24 方，角 4 / 6，边宽 1、色 `input`。选中面与 radio 选中面都是 `primary`。选中点读共享的 `dot`：环 4 / 3 / 5（触屏 5 / 4 / 6），20 / 24 的环内点即 12 / 14 / 10（触屏 14 / 16 / 12）                                                             | 勾选与单选都填 Accent。点尺寸见 `RadioButton_themeresources.xaml` 的 `CheckGlyph`                              |
| Switch   | 轨道 40×20 / 44×22。关态边 1、开态边 0。旋钮 12 / 14，指针下 14 / 16，按下拉宽到 17×14 / 20×16                                                                                                                                                        | 尺寸见 `ToggleSwitch_themeresources.xaml`（12 / 14 / 17×14）。不另做拖拽透镜                                   |
| Slider   | 轨 4 / 6，带宽 32 / 36；轨道与进度条共读 `track`，面 `input`，无阴影无边。外盘连 1px 斜面边共 22 / 28（XAML 的 Thumb 18、Border `Margin="-2"`），底为实色控件填充。内点读 `dot`：同一环宽在 20 / 26 的盘里留下 12 / 14 / 10 的点（触屏 16 / 18 / 14） | 外盘不随指针缩放。内点见 `Slider_themeresources.xaml`                                                          |
| Progress | 高 3，轨道与滑块共读 `track`（`input`）；不确定进度 `sweep: "dual"`（一长一短两条，`ProgressBar.xaml` 的 40% / 60% 宽度）                                                                                                                             | 与滑块轨道同一角色，比 M3 更细；两条扫动取自 WinUI 的 `ProgressBar` storyboard                                 |
| Spinner  | `shape: "arc"`（WinUI `ProgressRing`：圆头约 3/4 圈缺口弧），`trackOpacity: 0`                                                                                                                                                                        | 不画轨道环；弧与槽由 Canvas 绘制，随主题 `motion.spin` 转动                                                    |
| Calendar | 日期是圆（`choice.cell: "full"`），区间带在周首尾收成半圆                                                                                                                                                                                             | `CalendarView` 的日期项是圆形，不是 `ControlCornerRadius` 的方块                                               |
| Tabs     | 轨道有 `line` 边，角 `control`                                                                                                                                                                                                                        | 分段条带边，不是无边色板                                                                                       |
| 列表行   | 聚焦与悬停都是 SubtleFillColorSecondary（`Common_themeresources_any.xaml`：亮 `#09000000`，暗 `#0FFFFFFF`），不是 Accent                                                                                                                              | `MenuFlyout_themeresources.xaml` 的 PointerOver。浮层仍是 `FlyoutPresenter_themeresources.xaml` 的一层 Acrylic |
| Mica     | 不作为表面玻璃通道                                                                                                                                                                                                                                    | 窗口级 Mica 属于应用壳。浮层用上表的玻璃档位                                                                   |

**标准按钮的面（`raised`）。** 用于 `secondary` 按钮、选择器触发器与凸起的小面。依据 microsoft-ui-xaml `controls/dev/CommonStyles/Button_themeresources.xaml`，色值取同目录 `Common_themeresources_any.xaml`。静止、悬停、按下的底是 `ControlFillColorDefault` / `Secondary` / `Tertiary`（`controls.face.raised`、`feedback.hover.surface`、`feedback.press.surface`），不透明实色。静止与悬停的边是 `ControlElevationBorderBrush`：3px 渐变在 1px 处由 `ControlStrokeColorSecondary` 过渡到 `Default`，亮色经 `ScaleY=-1` 翻到底边，暗色在顶边，写成 `controls.face.raised` 的 `borderTop` / `borderBottom`。按下的边是一圈 `ControlStrokeColorDefault`，字色 `TextFillColorSecondary`（`muted-foreground`）。

**选择器触发器。** `controls.field.trigger` 为 `"button"`，面和边就是上面的 `raised`。依据 `controls/dev/ComboBox/ComboBox_themeresources.xaml`（`ComboBoxBackground*` 取 `ControlFillColorDefault` / `Secondary` / `Tertiary` / `Disabled`，`ComboBoxBorderBrush` 与 `PointerOver` 为 `ControlElevationBorderBrush`），以及 `controls/dev/CommonStyles/` 的 `CalendarDatePicker`、`DatePicker`、`TimePicker` 的 `*_themeresources.xaml`（同一组静止与悬停资源）。可编辑 combobox 只在输入时换成 TextBox 的外观（`TextBoxFocused` 状态）：字段底、边与 Accent 底线。

**文本框。** `Input`、`NumberInput`、`Textarea`、`InputGroup`、`ColorFields` 与可编辑 combobox 依据 `controls/dev/CommonStyles/TextBox_themeresources.xaml`，色值取同目录 `Common_themeresources_any.xaml`。`TextControlBackground` 静止为 `ControlFillColorDefault`（`controls.field.face`），`PointerOver` 为 `ControlFillColorSecondary`（`field.hover.face`），`Focused` 为 `ControlFillColorInputActive`（`field.focus.face`：亮 `#FFFFFF`、暗 `#1E1E1E` α 0.7），`Disabled` 为 `ControlFillColorDisabled`（`disabled.surface`）。TextBox 没有阴影：`field.shade` 沿用基础主题的凸起面，而本主题的凸起面不带投影。边是 `TextControlElevationBorderBrush`，四边 `ControlStrokeColorDefault`、底边 `ControlStrongStrokeColorDefault`（`line` / `input`）；焦点时 `TextControlElevationBorderFocusedBrush` 换成 2px 的 Accent 底线，本主题取 `primary`。

强调按钮的底线比原版淡：`AccentControlElevationBorder` 的亮色底线是 40% 黑（默认蓝上 1.84:1），在鲜艳的强调色上太显眼；这里取 `primary` 亮度的 0.87 倍（约 1.3:1），与暗色相当。四边都按 `primary` 的亮度比例算，换强调色时强度不变。

对比度豁免：按下强调面的前景对背景（`TextOnAccentFillColorSecondary` on `AccentFillColorTertiary`）。

## 验证

`bun run theme:contrast`、`bun run theme:diff`。不要用 `continuous` 取代 `circular`。数值以 `packages/theme/themes/winui/index.ts` 为准。契约见 [`docs/theme.md`](../../../../docs/theme.md)。
