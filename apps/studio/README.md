# Theme Studio

主题定制示例应用：调基础主题、Seeds、颜色、范式、材质和字体，右侧预览即时更新（`defineTheme` + `selectTheme`），配置持久化到应用的 `Storage`（键 `config`）。网站 `/studio` 页面内嵌本应用，并实时把同源 `localStorage` 中的配置转成 `defineTheme` 源码。

本地运行：`nsh run apps/studio`。测试：`nsh test apps/studio`。配置模型和源码生成在 `config.ts`（纯 TS，网站也直接 import）。
