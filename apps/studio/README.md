# Theme Studio

主题定制示例应用：调基础主题、颜色（Primary 来源、对比度警告、Info / Success / Warning / Destructive 与 More 里的中性色）、Shape（corner、radius、size、control height、border、borderContrast、shadow）、Surfaces（五种表面角色各自的材质与强度）、Motion（speed、duration、bounce、interaction）和 Fonts（sans、mono），右侧 App / Components / Surfaces 预览即时更新（`defineTheme` + `selectTheme`），配置持久化到应用的 `Storage`（键 `config`）。任何与基础主题不同的设置和分类都会带主色圆点与单独的重置按钮；颜色面板会用 Alert 标出比基础主题更差的低对比度组合。

宽窗口（≥ 760）左侧 320 宽检查器、右侧预览；窄窗口用顶部的 Edit / Preview 分段控件只显示其中一栏，基础主题 Select 移入 Edit 视图，Reset 与 Copy code 收成图标按钮。选中 Surfaces 分类会自动切到 Surfaces 预览，离开时恢复之前的预览；也可以随时手动切换。Copy code 用 `Clipboard` 复制 `toSource(config())`，按钮显示 1.6 秒的 “Copied”。

网站 `/studio` 页面内嵌本应用，并实时把同源 `localStorage` 中的配置转成 `defineTheme` 源码。配置模型、对比度检查与源码生成在 `lib/config.ts`（纯 TS，网站也直接 import）。目录结构：

```
App.tsx                       入口
components/layout/            header.tsx, inspector.tsx, preview.tsx
components/                   field.tsx, info-tip.tsx
features/inspector/           colors.tsx shape.tsx surfaces.tsx motion.tsx fonts.tsx
features/preview/             app.tsx components.tsx surfaces.tsx
lib/                          config.ts state.ts tailwind-palette.ts
tests/                        config.test.ts studio.test.tsx
```

本地运行：`nsh run apps/studio`。测试：`nsh test apps/studio`。
