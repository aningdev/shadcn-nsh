# Theme Studio

主题定制示例应用：调基础主题、颜色、八轴范式（Corner、Size、Border、Border contrast、Shadow、Interaction、Speed、Bounce）、字体和材质，右侧预览即时更新（`defineTheme` + `selectTheme`），配置持久化到应用的 `Storage`（键 `config`）。八轴等级用 S / M / L 表示（非等级选项显示 None / Full / Off），连续的 radius、control height、duration 收在各自轴的 Custom 折叠里；Radius curve 留给基础主题。预览按 Forms → Overview → Feedback → Surfaces → Materials 排列，顶部的 Affected 条显示最近一次改动会影响到的组件。网站 `/studio` 页面内嵌本应用，并实时把同源 `localStorage` 中的配置转成 `defineTheme` 源码。

本地运行：`nsh run apps/studio`。测试：`nsh test apps/studio`。配置模型和源码生成在 `config.ts`（纯 TS，网站也直接 import）。
