# 每套主题的材质

> 本页由 `bun run docs:materials` 生成，请勿手改：修改 `packages/theme/themes/` 源码或生成器 `scripts/theme/materials.ts` 后重新生成。`bun run check:theme` 会校验一致性。

本页列出六套主题的每个表面角色（`surfaces`）与控件借用的表面（`controls` 里的 `{ surface }`）用了哪个材质预设。材质的通道、预设与原生映射见 [`theme.md`](theme.md#材质)。

- **材质**：预设 ID；`custom` 表示只写了通道、没有预设；`· native` 表示该材质交给平台自己画（`native: true`）。
- **两值折叠**：`a / b` 表示浅色与深色取值不同；一致时仅写一项。
- **控件透镜**：`角色` → 材质，表示控件的面借用了该表面的材质；`—` 表示无材质或该外观没有这一槽。

## 1 表面角色

| 角色             | NSH Gallery | shadcn/ui | Solid Glass          | Apple                       | Material | WinUI 3                |
| ---------------- | ----------- | --------- | -------------------- | --------------------------- | -------- | ---------------------- |
| `card`           | —           | —         | —                    | —                           | —        | —                      |
| `chrome`         | —           | —         | vibrancy/chrome      | —                           | —        | fluent-mica/base       |
| `inset`          | —           | —         | —                    | —                           | —        | —                      |
| `raised`         | —           | —         | —                    | vibrancy/thin               | —        | —                      |
| `overlay`        | —           | —         | liquid-glass/regular | vibrancy/regular            | —        | fluent-acrylic/regular |
| `modal`          | —           | —         | liquid-glass/regular | vibrancy/thick              | —        | fluent-acrylic/regular |
| `hint`           | —           | —         | liquid-glass/regular | vibrancy/regular            | —        | fluent-acrylic/regular |
| `glass`          | —           | —         | liquid-glass/clear   | liquid-glass/clear · native | —        | fluent-acrylic/thin    |
| `primary`        | —           | —         | —                    | —                           | —        | —                      |
| `tabs.indicator` | —           | —         | —                    | —                           | —        | —                      |

## 2 控件透镜

| 槽                         | NSH Gallery   | shadcn/ui     | Solid Glass                  | Apple           | Material      | WinUI 3       |
| -------------------------- | ------------- | ------------- | ---------------------------- | --------------- | ------------- | ------------- |
| `button.selected.face`     | `primary` → — | —             | `primary` → —                | —               | `primary` → — | `primary` → — |
| `button.secondary.face`    | `raised` → —  | `raised` → —  | `glass` → liquid-glass/clear | —               | —             | —             |
| `choice.checked.face`      | `primary` → — | `primary` → — | `primary` → —                | `primary` → —   | —             | —             |
| `choice.radioChecked.face` | `primary` → — | —             | `primary` → —                | `primary` → —   | —             | —             |
| `switch.trackOffFace`      | `inset` → —   | —             | `inset` → —                  | — / `inset` → — | —             | `inset` → —   |
| `tabs.track.face`          | `inset` → —   | —             | `inset` → —                  | —               | —             | `inset` → —   |
| `toolbar.track.face`       | `inset` → —   | —             | `inset` → —                  | `inset` → —     | `inset` → —   | `inset` → —   |
| `slider.thumb.background`  | —             | —             | `glass` → liquid-glass/clear | —               | —             | —             |
| `button.secondary.edge`    | —             | —             | —                            | —               | —             | `raised` → —  |
| `button.outline.edge`      | —             | —             | —                            | —               | —             | `raised` → —  |
| `choice.face`              | —             | —             | —                            | —               | —             | `inset` → —   |
