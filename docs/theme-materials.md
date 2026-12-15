# 每套主题的材质

> 本页由 `bun run docs:materials` 生成，请勿手改：修改 `packages/theme/themes/` 源码或生成器 `scripts/theme/materials.ts` 后重新生成。`bun run check:theme` 会校验一致性。

本页列出五套主题的每个表面角色（`surfaces`）用了哪个材质预设。材质的通道、预设与原生映射见 [`theme.md`](theme.md#材质)。

- **材质**：预设 ID；`custom` 表示只写了通道、没有预设；`· native` 表示该材质交给平台自己画（`native: true`）。
- **两值折叠**：`a / b` 表示浅色与深色取值不同；一致时仅写一项。

## 1 表面角色

| 角色      | NSH Gallery | shadcn/ui | Apple          | Material                | WinUI 3        |
| --------- | ----------- | --------- | -------------- | ----------------------- | -------------- |
| `card`    | —           | —         | —              | —                       | —              |
| `chrome`  | —           | —         | system/sidebar | system/sidebar · native | system/sidebar |
| `inset`   | —           | —         | —              | —                       | —              |
| `raised`  | —           | —         | system/header  | system/header · native  | system/header  |
| `overlay` | —           | —         | system/menu    | system/menu · native    | system/menu    |
| `modal`   | —           | —         | system/sheet   | system/sheet · native   | system/sheet   |
| `hint`    | —           | —         | system/tooltip | system/tooltip · native | system/tooltip |
| `glass`   | —           | —         | system/glass   | system/glass · native   | system/glass   |
| `primary` | —           | —         | —              | —                       | —              |

## 2 系统材质

`system/*` 预设交给平台自己画；没有原生材质的平台画 CSS 模糊与低透明度底色，模糊不可用的平台画不透明底色。macOS 26 起 Apple 的系统玻璃取代 AppKit 背板。

| 预设             | macOS 26+        | macOS <26  | iOS     | Windows | Android              | Web / Linux             |
| ---------------- | ---------------- | ---------- | ------- | ------- | -------------------- | ----------------------- |
| `system/sidebar` | sidebar          | sidebar    | chrome  | —       | 不透明               | blur 20 · tint 1/1      |
| `system/header`  | headerView       | headerView | thin    | —       | 不透明 · elevation 1 | blur 20 · tint 1/1      |
| `system/menu`    | menu             | menu       | regular | blur    | 不透明 · elevation 3 | blur 20 · tint 0.55/0.6 |
| `system/sheet`   | sheet            | sheet      | thick   | blur    | 不透明 · elevation 6 | blur 30 · tint 0.68/0.7 |
| `system/tooltip` | toolTip          | toolTip    | regular | blur    | 不透明 · elevation 6 | blur 24 · tint 0.6/0.62 |
| `system/glass`   | 系统玻璃 regular | popover    | regular | blur    | 不透明 · elevation 6 | blur 26 · tint 0.2/0.16 |
