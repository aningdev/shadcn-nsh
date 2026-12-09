# Showcase

用本库组件重建 NSH Gallery（`references/nsh/examples/gallery`）的壳与场景。网站首页 “See it running” 嵌入其打包产物。见 [#78](https://github.com/aningdev/shadcn-nsh/issues/78)。

- `App.tsx` 是壳；`layout.ts` 定桌面布局与侧栏宽度；`theme.ts` 选调色板与外观，两者都即时切换。
- `look.ts` 是场景自用的样式，`kit.tsx` 是每个场景共用的排版零件（页面、卡片、行、计时器），只取主题的角色。`groups/<group>.ts` 按用途做索引；`demos/` 一文件一场景，经 `kit` 排版；不进 `Stage`，也不播声音。
- `assets/` 是场景用的图、字体与媒体，`locales/` 是文案，`tests/` 是壳的行为测试。

```sh
bun run dev:showcase
nsh check apps/showcase
```
