# 每套主题的材质

> 本页由 `bun run docs:materials` 生成，请勿手改：修改 `packages/theme/themes/` 源码或生成器 `scripts/theme/materials.ts` 后重新生成。`bun run check:theme` 会校验一致性。

本页列出五套主题的每个表面角色（`surfaces`）有没有材质、用的哪一档模糊。材质的约定、降级阶梯与平台落点见 [`theme.md`](theme.md#材质)。

- **模糊档位**：`ultraThin` / `thin` / `regular` / `thick` / `chrome`；`—` 表示不透明表面。
- **两值折叠**：`a / b` 表示浅色与深色取值不同；一致时仅写一项。
- **系统玻璃**：角色也可以在材质里写 `glass: "regular" | "clear"`，在支持 Liquid Glass 的平台画系统玻璃；表里列的是它的模糊档位。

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

## 2 模糊档位

| 档位        | CSS 模糊 | 底色不透明度 | 允许                  |
| ----------- | -------- | ------------ | --------------------- |
| `ultraThin` | 8px      | 0.976        | 仅 `chrome` / `glass` |
| `thin`      | 12px     | 0.981        | 仅 `chrome` / `glass` |
| `regular`   | 20px     | 0.986        | 允许的角色            |
| `thick`     | 30px     | 0.991        | 允许的角色            |
| `chrome`    | 36px     | 0.996        | 允许的角色            |

## 3 平台 × host

`materialMode(platform, version, host, nested, windowLevel, spec)` 逐级往下决定材质怎么画：`glass` 系统玻璃，`native` 原生材质，`css` CSS 模糊，`opaque` 只画不透明底色。`spec.glass` 存在且平台支持时走 `glass`（iOS/macOS 26+、Android 13+，且角色是 `chrome` 或 `glass`）；嵌套在另一层材质里、终端、Android ≤ 12、macOS `slot`、Windows 窗口级/`slot` 永远是 `opaque`；`windowLevel` 为真表示窗口级角色（`chrome`：侧栏与标题栏带，下面没有应用页面内容）。

| 平台            | iOS    | macOS  | Windows | Android | Linux  | Web |
| --------------- | ------ | ------ | ------- | ------- | ------ | --- |
| `view`          | native | native | css     | opaque  | opaque | css |
| `view (窗口级)` | native | native | opaque  | opaque  | opaque | css |
| `popup`         | css    | native | opaque  | opaque  | opaque | css |
| `slot`          | native | opaque | opaque  | opaque  | opaque | css |

macOS 的 `popup` 与 Windows 的 `popup` 走原生：前者 `popupMacos.backdrop { material, blending: "behindWindow" }`，后者 `popupWindows.backdrop { material: "blur" }`（Acrylic）。Windows 盖在应用内容上的 `view` 走 `css` 模糊；窗口级 `chrome` 下面没有内容可模糊，走 `opaque`。

弹层统一经 `packages/ui/lib/surface.tsx` 的 `popupMaterial(role)` 取 `{ popupMacos?, popupWindows?, style }`；真实视图宿主经 `SurfaceFrame` / `hostMaterial(look)` 携带原生平台 props。
