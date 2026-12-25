# system.css

system.css 的默认外观（`id: "system-css"`，标签 system.css），是[风格预设](../../../../docs/theme.md#核心主题与风格预设)。取值来自 [system.css](https://github.com/sakofchit/system.css) 的 `style.css`（MIT，见根目录 `NOTICE`）；原库还原 Apple System 6 的单色桌面。

## 核心实现映射

**色彩。** 源库只定义亮色：白底黑字，`--tertiary` `#A5A5A5` 映射为 `muted` / `accent` 的 `oklch(0.72193 0 0)`，状态色与图表色也全部用黑灰单色。暗色由这四个值取反推导：黑底白字，`muted` / `accent` 为 `oklch(0.4676 0 0)`。`chrome` 亮 / 暗为 `oklch(0.94 0 0)` / `oklch(0.18 0 0)`。

**圆角。** `control` / `container` / `modal` 都为 2，切角与位图圆角用 2 点圆角和 1.5 点实线近似。

**阴影与边。** 所有阴影档都是同一道硬阴影：`2px 2px 0 0` 前景色偏移，无模糊、无扩散，亮色是黑、暗色是白；卡片、弹层与 `chrome` 用 `lg`。`inset` 有 `foreground` 边且无阴影；其余表面平涂，无边斜面。无材质（`glass.material: null`）。

**密度。** 高度继承基线指针档 24 / 28 / 32，控件内边距 12，控件、卡片、弹层的边和分隔线都是 1.5 点。`choice` 为 20 / 24，`switch`、`track` 线宽 1.5，`slider` 与 `progress` 高 16。

**反馈。** 悬停不加填色、不位移、不缩放，表面保留硬阴影；按下时整面反转：`background` 变 `foreground`、`foreground` 变 `background`、描边也换 `foreground`，主按钮换成 `foreground` 面配 `background` 墨色，`scale: 1`、`tint: 0`。焦点是 2 点外扩线框（偏移 2）；禁用换成 `#B6B7B8` 的字与边，底用页面色，暗色取同一灰阶的反相。

## 有意取舍

| 项目         | 本主题                                | system.css               | 原因                                                             |
| ------------ | ------------------------------------- | ------------------------ | ---------------------------------------------------------------- |
| 位图边与网点 | 1.5 点实线、方角、2 点圆角            | 1px 位图边框、抖动与点阵 | 位图边框、网点和抖动图案不在主题契约里                           |
| 圆角约束     | `control` = `container` = `modal` = 2 | 控件 2、窗口近直角       | 契约要求 `control <= container <= modal`，无法让控件圆角大于弹层 |
| `chrome`     | `oklch(0.94 0 0)` / `oklch(0.18 0 0)` | 桌面与页面同为白 / 黑    | 契约要求 `chrome` 的底色与页面区分开                             |
| 暗色         | 由亮色四值取反推导                    | 源库只有亮色             | 契约要求每个主题都有亮 / 暗两套                                  |
| 勾选与图标   | 只换 `primary` / `background` 面      | 位图勾选图标与点阵图标   | 图标由组件绘制，主题只给面与边                                   |
| 悬停         | 无视觉变化                            | 无悬停样式               | 保持源库的静止桌面观感                                           |
| 字体         | 继承系统 `system-ui` / `monospace`    | Chicago 类位图字体       | 主题不随库分发位图字体                                           |
| 状态色       | 全部单色                              | 无彩色状态色             | 与源库一致，状态只靠文案与形状表达                               |
