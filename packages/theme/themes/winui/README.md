# WinUI 3

Windows 的平台主题（`id: "winui"`，标签 WinUI 3）。`nativeTheme()` 在 `platform.os` 为 `windows` 时返回它。依据是 Fluent 2 / WinUI 3：`ControlCornerRadius` 4、`OverlayCornerRadius` 8、Accent 蓝、Acrylic，以及无过冲的减速动效。控件资源见 WinUI 3 的 `*_themeresources.xaml` 与 [Windows 应用设计](https://learn.microsoft.com/windows/apps/design/)。

## 核心实现映射

**色彩。** 亮色 `background` 取 `SolidBackgroundFillColorBase` 的浅灰。`primary` 与 `info` 同为 Accent 蓝（`AccentFillColorDefault`），`brand` 是更深的 Accent（`AccentTextFillColorPrimary` 一类的文本用蓝）。暗色 `primary` / `info` 取暗色模式的 Accent 浅蓝。`tints.info` 是浅蓝实色（`SubtleFillColorSecondary` 的蓝调版本），不是 alpha 叠出来的。`chart` 为 `primary`、`success`、`warning`、`destructive`、`input`。

**Surface、Acrylic 与阴影。** 组件材质是 in-app Acrylic（`winuiAcrylic`：`kind: "acrylic"` + `acrylic-noise`），不是窗口级 Mica。真 Mica 是应用壳的 `window.backdrop`，本库用 Acrylic 或不透明底降级。`overlay` / `modal` / `inverse` / `glass` 各取 Fluent 的一档 blur、饱和度、最低不透明度与噪声浓度；`modal` 另有 `ControlStrokeColorDefault` 色的边。`raised` 用半透明上下边做斜面，无投影。`card` 边为半透明黑，无投影。`elevation.sm` 为空；`md` / `lg` / `xl` 是环境阴影。

**圆角与曲线。** `control` / `container` / `modal` 取 `ControlCornerRadius` 4 与 `OverlayCornerRadius` 8（浮层与对话框同级），`curve: "circular"`。不要改成 `continuous`。字段内徽章（`badge.field`，组合框的已选值）沿用基底的 `control` 圆角与 `muted` 扁平底，对应 Toolkit `TokenizingTextBox` 的 token。

**密度。** 指针档是 WinUI Standard：`density` pad 12、gap 8，行内缩、控件 padding 6、gap 8（`Button_themeresources.xaml` 与 `MenuFlyoutItemThemePadding`，记在 `meta.scaleCitations`）。触屏是本库加一档，pad 16、gap 12。字重只有 400 与 600；`label` 为 400。不设平台字号。

**Motion。** 时长取 Fluent 的 `decelerate` 四档（`fast` 为 `point-to-point`）。弹簧要求阻尼比 ≥ 1、无过冲：全部取过阻尼，`dialogEnter` 从略大处进入。没有按下弹簧。`themeSwitch` 为 `fade`。悬停是换色，不是 overlay。按下 `scale: 1`，强调面另有按下的背景与前景。焦点 `double`，内线亮白、暗近黑。禁用内容 `replaceFace`。

## 关键控件与有意取舍

| 控件     | 本主题怎么画                                                                                                       | 为什么这样做 / 不做什么                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Button   | 次要与描边同为标准按钮：底 `ControlFillColorDefault`，边走 `raised` 的斜面。破坏性无边                             | 见下文「标准按钮」。圆角 4，不改胶囊                                                                           |
| Field    | 底 `ControlFillColorDefault`，四边 `line`，底边 `input`；焦点是加宽的 `brand` 底线                                 | WinUI 的浅盒加深底边（`ControlStrongStroke`）                                                                  |
| Choice   | 小方框、细边，角 4 / 6。选中面与 radio 选中面都是 `primary`。选中点读共享的 `indicator`                            | 勾选与单选都填 Accent。点尺寸见 `RadioButton_themeresources.xaml` 的 `CheckGlyph`                              |
| Switch   | 关态有边、开态无边。旋钮按下拉宽                                                                                   | 尺寸见 `ToggleSwitch_themeresources.xaml`。不另做拖拽透镜                                                      |
| Slider   | 轨道与进度条共读 `rail`，面 `input`，无阴影无边。外盘为实色控件填充加 1px 斜面边，不随指针缩放；内点读 `indicator` | 外盘见 XAML 的 Thumb 与 `Margin="-2"`；内点见 `Slider_themeresources.xaml`                                     |
| Progress | 细轨，轨道与滑块共读 `rail`（`input`）                                                                             | 与滑块轨道同一角色，比 M3 更细                                                                                 |
| Calendar | 日期是圆（`choice.cell: "full"`），区间带在周首尾收成半圆                                                          | `CalendarView` 的日期项是圆形，不是 `ControlCornerRadius` 的方块                                               |
| Tabs     | 轨道有 `line` 边，角 `control`                                                                                     | 分段条带边，不是无边色板                                                                                       |
| 列表行   | 聚焦与悬停都是 `SubtleFillColorSecondary`，不是 Accent                                                             | `MenuFlyout_themeresources.xaml` 的 PointerOver。浮层仍是 `FlyoutPresenter_themeresources.xaml` 的一层 Acrylic |
| Mica     | 不作为 `material.kind`                                                                                             | 窗口级 Mica 属于应用壳。浮层用上表的 Acrylic                                                                   |

**标准按钮。** 依据 microsoft-ui-xaml `controls/dev/CommonStyles/Button_themeresources.xaml`，色值取同目录 `Common_themeresources_any.xaml`。静止、悬停、按下的底是 `ControlFillColorDefault` / `Secondary` / `Tertiary`（`controls.button.{secondary,outline}.face`、`feedback.hover.surface`、`feedback.press.surface`），半透明，随所在面合成。静止与悬停的边是 `ControlElevationBorderBrush`：3px 渐变在 1px 处由 `ControlStrokeColorSecondary` 过渡到 `Default`，亮色经 `ScaleY=-1` 翻到底边，暗色在顶边，写成 `surfaces.raised` 的 `borderTop` / `borderBottom`。按下的边是一圈 `ControlStrokeColorDefault`，字色 `TextFillColorSecondary`（`muted-foreground`）。

**选择器触发器。** `controls.field.trigger` 为 `"button"`，面和边沿用上面的标准按钮。依据 `controls/dev/ComboBox/ComboBox_themeresources.xaml`（`ComboBoxBackground*` 取 `ControlFillColorDefault` / `Secondary` / `Tertiary` / `Disabled`，`ComboBoxBorderBrush` 与 `PointerOver` 为 `ControlElevationBorderBrush`），以及 `controls/dev/CommonStyles/` 的 `CalendarDatePicker`、`DatePicker`、`TimePicker`_themeresources.xaml（同一组静止与悬停资源）。可编辑 combobox 只在输入时换成 TextBox 的外观（`TextBoxFocused` 状态）：字段底、边与 Accent 底线。

**文本框。** `Input`、`NumberInput`、`Textarea`、`InputGroup`、`ColorFields` 与可编辑 combobox 依据 `controls/dev/CommonStyles/TextBox_themeresources.xaml`，色值取同目录 `Common_themeresources_any.xaml`。`TextControlBackground` 静止为 `ControlFillColorDefault`（`controls.field.ground`），`PointerOver` 为 `ControlFillColorSecondary`（`field.hover.ground`），`Focused` 为 `ControlFillColorInputActive`（`field.focus.ground`），`Disabled` 为 `ControlFillColorDisabled`（`disabled.surface`）。`field.shade` 为 `"none"`：TextBox 没有内阴影。边是 `TextControlElevationBorderBrush`，四边 `ControlStrokeColorDefault`、底边 `ControlStrongStrokeColorDefault`（`line` / `input`）；焦点时 `TextControlElevationBorderFocusedBrush` 换成 2px 的 Accent 底线，本主题取 `brand`。

对比度豁免：按下强调面的前景对背景（`TextOnAccentFillColorSecondary` on `AccentFillColorTertiary`）。

## 验证

`bun run theme:contrast`、`bun run theme:diff`。不要用 `continuous` 取代 `circular`。数值以 `packages/theme/themes/winui/index.ts` 与 [`theme-values.md`](../../../../docs/theme-values.md) 为准。契约见 [`docs/theme.md`](../../../../docs/theme.md)。
