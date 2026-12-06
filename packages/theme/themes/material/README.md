# Material

Android 的平台主题（`id: "material"`）。`nativeTheme()` 在 `platform.os` 为 `android` 时返回它。依据是 Material 3 Expressive（`material-web` v34.0.21 / Compose Material 3 1.5.0）：baseline 紫、Tonal Surface、State layer、圆形圆角。官方说明见 [m3.material.io](https://m3.material.io/)。

## 核心实现映射

**色彩。** 亮色 `background` 取 M3 的 surface，`primary` / `secondary` 取 baseline 紫的 primary 与 secondary container 色族。`scrim` 比基线更实。`tints` 是实色 Tonal Container（`brand` / `info` / `success` / `warning` / `destructive` 各有亮暗），不是 `tintAlpha` 叠出来的。`chart` 第二色是 tertiary 粉。调色板覆写后 `brand` 在 `theme.json` 里为 `var(--primary)`。

**Surface 与阴影。** 用色调表面台阶加 Material Web 双层阴影，不用 backdrop blur。`sm` 与 `md` 同级；`inset` 与边光为空。

- `card` / `raised` / `overlay` / `modal` / `inverse` / `glass` 各按 M3 的 surface container 台阶取底，`elevation` 从 1 到 6，`inverse` 反色并取 `xl` 阴影。`glass` 没有 `backdropFilter`，只是更亮的一层。
- `plate` 取 `secondary`；`inset` 底 `popover`、边 `muted-foreground`；`fill` 底 `primary`、无阴影。

**圆角与曲线。** `control` / `container` / `modal` 取 Corner Extra Small / Medium / Extra Large（4 / 12 / 28），`curve: "circular"`。按钮与 `badge` 全档 `"full"`。字段内徽章（`badge.field`）是 M3 input chip：Corner Small、`border` 描边、空底，因为字段底就是 `muted`。

**密度。** M3 没有官方桌面密度。指针档是本库自己的一档：三档高度对齐 Button XSmall / Small / Medium，触屏再大一级，`hit.touch` 为 48。行 `inset` 0（行到容器边）。字重与字距贴近 M3；不设平台字号，字阶仍是共享的 `SHARED_TYPE_SCALE`。

**Motion。** 时长取 M3 的 short / medium 与 `standard` / `emphasized-decelerate`。弹簧按 M3 Expressive 的物理手感取值，`dialogEnter` 走 `slow` + `bouncy`；没有按下弹簧。`themeSwitch` 为 `radial-wipe`。悬停叠 overlay，按下用 `scale: 1` 加更浓的 overlay（state layer，不是 Android ripple）。焦点是宽 3、偏移 2 的 outline。禁用内容 `replaceFace`：面与墨分别取 `foreground` 的低透明度。

## 关键控件与有意取舍

| 控件        | 本主题怎么画                                                                              | 为什么这样做 / 不做什么                                                   |
| ----------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Button      | 全尺寸胶囊。次要面 `secondary`、无边。轮廓边 `input`。破坏性无边。`shade: "none"`         | 填充按钮走 M3 的 full 圆角。按下是 state layer，不是 Android ripple       |
| Field       | 底 `muted`，两侧无边，底边 `muted-foreground`；焦点是加宽的 `brand` 下划线                | M3 filled field 的底边，不是四边盒                                        |
| Choice      | 小方盒、粗边；选中面 `primary`；radio 选中面 `none`                                       | 方框勾选；radio 不填满盘面                                                |
| Switch      | 关态有边、开态无边。旋钮开态变大、按下再变宽（`expand`）。选中旋钮底 `primary-foreground` | M3 不给 Switch 单独密度，指针档是同一形状缩小一档。不画可选的 `thumbIcon` |
| Slider      | 轨道与进度条共读 `rail`（面 `secondary`），旋钮底 `primary`                               | 把手是 Primary，未激活轨道是 SecondaryContainer 的角色                    |
| Progress    | 细轨，轨道共读 `rail`（`secondary`）                                                      | 与滑块未激活轨道同一角色                                                  |
| Calendar    | 日期是圆（`choice.cell: "full"`），区间带在周首尾收成半圆                                 | M3 DatePicker 的日期与 state layer 是圆                                   |
| Popup       | 角取 `control` 的小圆角                                                                   | 菜单与选择浮层用小圆角，不用 `container` 12                               |
| Tabs / Well | 轨道面 `none`；凹槽无边                                                                   | 分段轨道是表面本身，选中块贴平。不画 M3 相连单元格和前置勾                |

`meta.donts`：不要给 tonal container 加 blur 或边。

## 验证

`bun run theme:contrast`、`bun run theme:diff`。数值以 `packages/theme/themes/material/index.ts` 与 [`theme-values.md`](../../../../docs/theme-values.md) 为准。契约见 [`docs/theme.md`](../../../../docs/theme.md)。
