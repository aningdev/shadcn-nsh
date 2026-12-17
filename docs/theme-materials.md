# 每套主题的材质

> 本页由 `bun run docs:materials` 生成，请勿手改：修改 `packages/theme/themes/` 源码或生成器 `scripts/theme/materials.ts` 后重新生成。`bun run check:theme` 会校验一致性。

本页列出五套主题的每个表面角色（`surfaces`）有没有材质、用的哪一档模糊。材质的约定、降级阶梯与平台落点见 [`theme.md`](theme.md#材质)。

- **系统形式**：`blur` 是 NSH 的档位（`ultraThin` / `thin` / `regular` / `thick` / `chrome`）；系统材质不可用时的 CSS 回退由 `fallback` 命名，省略时取档位的默认预设。
- **用户选择**：`{ preset: "<name>" }` 在非不透明格子里画内置或主题自带的 CSS 预设，表里写作 `preset:<name>`。
- **两值折叠**：`a / b` 表示浅色与深色取值不同；一致时仅写一项。
- **系统玻璃**：系统形式里写 `glass: "regular" | "clear"`，在支持 Liquid Glass 的平台画系统玻璃；表里列的是它的模糊档位。
- **—**：没有材质，表面不透明。
- **系统优先**：原生与系统玻璃路径不铺填充（只有显式 `tint` 才按它自己的 alpha 铺底）；CSS 路径画 `fallback` 预设，`{ preset }` 在所有非 opaque 格子都画 CSS。
- **可读性**：预设叠在背景范围（`background` 与它向 `foreground` 混合 30% 的端点）上，角色墨色与 `muted-foreground` 都必须 ≥ 4.5；不足时自动抬 `fill` alpha 到最小通过值，或垫角色 `background` underlay。

## 1 表面角色

| 角色      | NSH Gallery | shadcn/ui | Apple   | Material | WinUI 3 |
| --------- | ----------- | --------- | ------- | -------- | ------- |
| `card`    | —           | —         | —       | —        | —       |
| `chrome`  | —           | —         | regular | —        | regular |
| `inset`   | —           | —         | —       | —        | —       |
| `raised`  | —           | —         | —       | —        | —       |
| `overlay` | —           | —         | regular | —        | regular |
| `modal`   | —           | —         | thick   | —        | thick   |
| `hint`    | —           | —         | regular | —        | regular |
| `glass`   | regular     | —         | regular | —        | regular |
| `primary` | —           | —         | —       | —        | —       |

## 2 模糊档位与默认回退

| 档位        | CSS 模糊 | 默认回退  | 允许                  |
| ----------- | -------- | --------- | --------------------- |
| `ultraThin` | 2px      | `clear`   | 仅 `chrome` / `glass` |
| `thin`      | 2px      | `clear`   | 仅 `chrome` / `glass` |
| `regular`   | 24px     | `frosted` | 允许的角色            |
| `thick`     | 48px     | `satin`   | 允许的角色            |
| `chrome`    | 48px     | `satin`   | 允许的角色            |

## 3 平台 × host

`materialMode(platform, version, host, nested, windowLevel, spec)` 逐级往下决定材质怎么画：`glass` 系统玻璃，`native` 原生材质，`css` 按回退预设或用户预设画 CSS，`opaque` 只画不透明底色。`spec.glass` 存在且平台支持时走 `glass`（iOS/macOS 26+、Android 13+，且角色是 `chrome` 或 `glass`）；嵌套在另一层材质里、终端、Android ≤ 12、macOS `slot`、Windows 窗口级/`slot` 永远是 `opaque`；`windowLevel` 为真表示窗口级角色（`chrome`：侧栏与标题栏带，下面没有应用页面内容）。

| 平台            | iOS    | macOS  | Windows | Android | Linux  | Web |
| --------------- | ------ | ------ | ------- | ------- | ------ | --- |
| `view`          | native | native | css     | opaque  | opaque | css |
| `view (窗口级)` | native | native | opaque  | opaque  | opaque | css |
| `popup`         | css    | native | native  | opaque  | opaque | css |
| `slot`          | native | opaque | opaque  | opaque  | opaque | css |

macOS 的 `chrome` 用 `sidebar` 且 `blending: "behindWindow"`（侧栏与标题栏带）；macOS 的 `popup` 与 Windows 的 `popup` 也走原生：前者 `popupMacos.backdrop { material, blending: "behindWindow", state: "active" }`（浮层不是 key window），后者 `popupWindows.backdrop { material: "blur" }`（Acrylic）。Windows 盖在应用内容上的 `view` 走 `css` 模糊；窗口级 `chrome` 下面没有内容可模糊，走 `opaque`。

弹层统一经 `packages/ui/lib/surface.tsx` 的 `popupMaterial(role)` 取 `{ popupMacos?, popupWindows?, style }`（`style` 是 `materialStyle`，宿主用 `control("popup").corner` 画圆角）；真实视图宿主经 `SurfaceFrame` / `ThemedSurface` / `hostMaterial(look)` 取 `materialStyle` 与平台 props，只接样式的调用点取 `surface(role).style`（自带独立底色）。
