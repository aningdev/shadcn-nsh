# 每套主题的玻璃

> 本页由 `bun run docs:materials` 生成，请勿手改：修改 `packages/theme/themes/` 源码或生成器 `scripts/theme/materials.ts` 后重新生成。`bun run check:theme` 会校验一致性。

本页列出五套主题的每个表面角色（`surfaces`）有没有玻璃、用的哪一档。玻璃的通道、档位与平台落点见 [`theme.md`](theme.md#材质)。

- **档位**：`thin` / `regular` / `thick` / `clear`；`—` 表示不透明表面。
- **两值折叠**：`a / b` 表示浅色与深色取值不同；一致时仅写一项。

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

## 2 玻璃档位

| 档位      | CSS 模糊 | 底色不透明度 | 允许       |
| --------- | -------- | ------------ | ---------- |
| `thin`    | 12px     | 0.62         | 是         |
| `regular` | 20px     | 0.75         | 是         |
| `thick`   | 30px     | 0.85         | 是         |
| `clear`   | 8px      | 0.68         | 仅 `glass` |

## 3 平台 × host

`glassMode(platform, host, nested, windowLevel)` 决定玻璃怎么画：`native` 原生材质或系统玻璃，`css` CSS 模糊，`opaque` 只画不透明底色。嵌套在另一层玻璃里永远是 `opaque`；`windowLevel` 为真表示窗口级角色（`chrome`：侧栏与标题栏带，下面没有应用页面内容）。

| 平台            | iOS    | macOS  | Windows | Android | Linux  | Web |
| --------------- | ------ | ------ | ------- | ------- | ------ | --- |
| `view`          | native | native | css     | opaque  | opaque | css |
| `view (窗口级)` | native | native | opaque  | opaque  | opaque | css |
| `popup`         | css    | css    | opaque  | opaque  | opaque | css |
| `slot`          | native | opaque | opaque  | opaque  | opaque | css |

Windows 没有视图级原生材质：盖在应用内容上的 `view` 玻璃仍走 `css` 模糊；窗口级 `chrome` 下面没有内容可模糊，走 `opaque`，弹层 `popup` 与内联槽 `slot` 同样是 `opaque`。

`popup` 宿主只有样式入口（`popupSurface()`）：锚定弹层与触屏 sheet 都取 `style`，平台材质 props 等 nsh#6124 后再接；`view` 宿主才经 `SurfaceFrame` / `hostMaterial` 携带原生平台 props。
