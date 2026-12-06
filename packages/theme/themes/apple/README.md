# Apple

iOS 与 macOS 的平台主题（`id: "apple"`）。`nativeTheme()` 在 `platform.os` 为 `ios` 或 `macos` 时返回它。依据是 Apple Human Interface Guidelines 与 UIKit 系统色：`systemBackground`、`systemBlue`、`secondaryLabel`、连续曲率圆角，以及 iOS 26 / macOS 26 的 Liquid Glass。

## 核心实现映射

**色彩。** 亮色 `background` / `card` / `popover` 取 `systemBackground` 的白，`primary` / `ring` / `info` 取 systemBlue，暗色背景取黑、`primary` 取暗色模式的 systemBlue。`inset` 取 `secondarySystemGroupedBackground` 一类的分组底。调色板覆写不继承基线的 `brand`，`theme.json` 的 `brand` 编译成 `var(--primary)`。`chart` 五色按系统色写明，不走缺省的 `[brand, info, success, warning, destructive]`。

**Surface 与材质。** `appleGlass()` 故意省略 `macos.backdrop`：macOS 26+ 走原生 `NSGlassEffectView`（`glassEffect`，填充画在玻璃下面），更早的 macOS 与 web 回退 `backdropFilter`。玻璃保留系统的 tint：填充只经 `backgroundColor` 叠一次，不再写成 `glassTintColor`（iOS 会把两者各叠一次，#632）。光学 `liquid-glass` 只铺在装饰用的 `glass`：凸形斜面（convex）、少量色散与一点 rim light，取自 glisse；斜面与弯折的绝对值继承着色器缺省。阅读面板（`overlay` / `modal` / `inverse`：菜单、弹出层、对话框、提示）不加折射，填充更实：web 上背景模糊缺席时（Safari），背后的内容不透过文字；Safari 上折射还会把面板画成反色的浅色（#507）。iPhone 16（iOS 27.2.1）真机实测（#634）确认 `regular` 具有真实背景模糊（与 macOS 同量级），而 `clear` 在 iOS 上几乎无高斯模糊、系统 veil 极浅；`glass` 角色仅用于照片/媒体上方的悬浮控件（如 `Carousel`）与主题展示卡，因此继续保留 `clear` 定位，文字阅读面板保持 `regular`（#641）。阴影是 0.5px 发丝描边加投影（`lg` / `xl`），`card` 无投影。

**圆角与曲线。** `control` / `container` / `modal` 为 8 / 12 / 16，`curve: "continuous"`。按钮角：指针档 `sm` / `md` 是小圆角，`lg` 与触屏档为 `"full"`（macOS large push button 是胶囊）。控件文字为 400，与 AppKit 按钮的 regular 一致。`badge` 为胶囊，字段内徽章（`badge.field`，组合框的已选值）也是胶囊，对应 macOS token field 的扁平 token。发丝 `stroke.hairline` 为 0.5 点（Retina 的一条设备像素：运行时按屏幕密度取整），控件描边为 1。分隔线 `line` 取 `UIColor.separator`，半透明，压在卡片、字段填充或步进器上都浮得出来。

**密度。** 指针高度继承 NSH Gallery；触屏覆写为 UIKit 控件的一档，行 `inset` 0（触屏行到容器边）。命中区继承指针 0、触屏 44。

**Motion。** 时长继承基线，`out-cubic`。弹簧按 UIKit 的手感取值，`popoverEnter` / `dialogEnter` 从略小、略偏移处进入（对话框走 `bouncy`），按下用 `snappy`，`themeSwitch` 为 `dissolve`。悬停叠一层 `foreground`；按下收缩并让强调面更透。

## 关键控件与有意取舍

| 控件        | 本主题怎么画                                                                                                                  | 为什么这样做 / 不做什么                                                                                                                                                                          |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Button      | 指针档小圆角，`lg` 与触屏是胶囊。选中面是 `brand` 色晕、墨为 `brand`。次要面 `surface`、无自有边。破坏性无边。`shade: "none"` | 桌面不是一律胶囊。跨端仍是同一套 `controls.button` 槽，不按 `theme.id` 分支                                                                                                                      |
| Field       | 亮色底 `card`、暗色底 `surface`；边取 AppKit 文本框的浅发丝边；焦点色 `ring`                                                  | 四边沿用基线的 `input` 边，不改成下划线                                                                                                                                                          |
| Choice      | 指针小圆角、触屏略大；未勾选面是灰底无边                                                                                      | 方框勾选，不是圆形 radio 盘                                                                                                                                                                      |
| Calendar    | 日期是圆（`choice.cell: "full"`）：选中、今天、悬停与区间两端都是圆，区间带在周首尾收成半圆                                   | macOS / iOS 的日历与 `UIDatePicker` 的日期都是圆，不是控件圆角的方块                                                                                                                             |
| Switch      | 轨道宽而矮；旋钮按下浮起约三分之一、不透明度 0.5，透出轨道。开态轨道亮色自定义浅灰、暗色取 `surface(inset)`                   | Liquid Glass 的按下浮起用几何与不透明度表达；没有拖拽透镜或折射槽，光学折射只在玻璃 surface                                                                                                      |
| Slider      | 轨道与进度条共读 `rail`，亮色 `muted`、暗色更深，无阴影、无边宽。旋钮按下变大，拖动时不透明度 0.5；旋钮面为白，边为 `border`  | 同上：按下是几何与透明度，不是透镜                                                                                                                                                               |
| Progress    | 轨道共读 `rail`（与滑块同一个面、无阴影无边）                                                                                 | 进度条不单独另写一套轨道：滑块与进度条是一根轨                                                                                                                                                   |
| Spinner     | `trackOpacity: 0`                                                                                                             | 不画轨道环                                                                                                                                                                                       |
| Tabs        | 轨道取 `tertiarySystemFill`，无边；选中段亮色白（发丝描边 + 单层浅投影）、暗色 `systemGray` 无阴影；触控档选中标签 semibold   | 取 `UISegmentedControl` / `NSSegmentedControl` 的分段控件底：选中段在暗色下比轨道亮一级，不再取页面凹槽色。亮色用发丝描边定轮廓，不照搬系统的两层投影——3x 屏上它放大成一圈灰晕，重得不像系统控件 |
| Well        | `edge: "none"`                                                                                                                | 凹槽不另加边                                                                                                                                                                                     |
| AlertDialog | 全平台调用 `nsh/base` 的 `AlertDialog.show`，不绘制本库 `modal`                                                               | 桌面与移动都是系统对话框。本主题的 Liquid Glass modal 不套到警告框上                                                                                                                             |

对比度豁免：`muted-foreground` 对 `background` / `muted` / `card` / `surface`（`secondaryLabel` 半透明）、白字 on systemBlue、`brand` on `background`。

## 验证

`bun run theme:contrast`、`bun run theme:diff`。不要用粗边或 `circular` 取代 0.5px 连续角。数值以 `packages/theme/themes/apple/index.ts` 与 [`theme-values.md`](../../../../docs/theme-values.md) 为准；改后跑 `bun run theme:build`。契约见 [`docs/theme.md`](../../../../docs/theme.md)。
