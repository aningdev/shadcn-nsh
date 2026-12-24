# RetroUI

RetroUI 的默认外观（`id: "retroui"`，标签 RetroUI），是[风格预设](../../../../docs/theme.md#核心主题与风格预设)。取值来自 [neobrutalism](https://github.com/neobrutalism/neobrutalism) 的 `app/global.css` 与 `components/retroui/*.tsx`（MIT，见根目录 `NOTICE`）。

## 核心实现映射

**色彩。** 亮色是暖纸底 `oklch(0.94875 0.01186 51.318)`、白卡片、黑墨色，`primary` 是黄色 `oklch(0.89598 0.17261 95.956)` 配黑字，`secondary` 是黑色；`primary-ink` 压暗到 `oklch(0.52 0.12 88)` 以便作为亮底上的强调文字。暗色页面 `oklch(0.21779 0 0)`，卡片 `oklch(0.26032 0 0)`，`primary` 仍是同一黄色，`secondary` 是深灰 `oklch(0.34846 0 0)`。源库只定义 `destructive`，`info` / `success` / `warning` 由色盘派生。

**圆角。** `control` / `container` / `modal` 全为 0。

**阴影与边。** 全部是 `border` 色的硬偏移阴影、无模糊：`sm` 2、`md` 3、`lg` 4、`xl` 6；卡片与弹层用 `lg`，对话框用 `xl`。控件、卡片、弹层的边和分隔线都是 2 点。无材质。

**密度。** 指针档按钮高 32 / 36 / 40，按钮内边距 16，`density` 内边距 16，`stroke.control` 2；`title` / `headline` / `display` 字重 700。

**反馈。** 悬停时主按钮换 `oklch(0.86521 0.17683 90.382)` 并保留硬阴影，中性表面降到 `md` 阴影；按下时 `scale: 1`、`translateX/Y: 4`、阴影为 `null`，即向右下推 4 点并收起阴影；主按钮按下同样收起阴影。焦点为 2 点实线外框图，禁用的控件换成 `muted` 灰面配 `muted-foreground` 墨色，保留硬阴影，其余内容透明度 0.6。

## 有意取舍

| 项目             | 本主题                                     | RetroUI                  | 原因                                                            |
| ---------------- | ------------------------------------------ | ------------------------ | --------------------------------------------------------------- |
| 字体             | 继承系统 `system-ui` / `monospace`         | Archivo Black 等         | 主题不随库分发字体，标题用字重 700 承担强调                     |
| 对比度豁免       | `foreground` 在 `secondary`（亮）          | 源库同色对               | 源库 `secondary` 黑底配白字，不承担正文对；见 `contrastWaivers` |
| 对比度豁免       | `foreground` 在 `accent`（暗）             | 源库同色对               | 源库暗色 `accent` #fae583 配黑字；见 `contrastWaivers`          |
| 暗色次要文字     | `oklch(0.76 0 0)`                          | #a0a0a0                  | 提亮一档以过正文对比度                                          |
| 禁用按钮         | 换成灰面，保留阴影                         | 整体透明度 0.6           | 禁用文字用次要墨色，叠在黑色 `secondary` 上看不见               |
| 状态色           | `info` / `success` / `warning` 由色盘派生  | 源库只定义 `destructive` | 其余状态色源库未定义                                            |
| 主强调文字（亮） | `primary-ink` 压暗为 `oklch(0.52 0.12 88)` | `primary` 原黄色         | 黄色在亮底上作文字对比度不足                                    |
| 选中标签（暗）   | 深灰底加黄色边 `muted` / `primary`         | 黄底黑字                 | 标签文字固定用页面前景色（暗色是白字），黄底白字读不清          |
