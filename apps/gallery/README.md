# Gallery

`packages/ui` 的原生行为测试与冒烟页，组件与文档站相同。多数用例读原生状态，少数读取绘制截图或像素。

```sh
bun run dev:gallery
nsh check apps/gallery
bun run test:gallery
```

依赖时间的行为（Toast 自动消失、Tooltip 延时、动效、typeahead 重置等）用 `open(..., { clock: {} })` 配 `app.clock.runFor` / `pause` / `resume`，不写真实时间 sleep。大字号、软键盘与滚轮见 `font-scale.test.tsx`、`keyboard.test.tsx`、`wheel.test.tsx`。

一族增加：`packages/ui` 里的组件、`tests/<family>.fixture.tsx`、`tests/<family>.test.tsx`；需要上冒烟页时再在 `App.tsx` 加一节。多个测试共用的读文本与取样式 helper 收在 `tests/kit.ts`。约定见 [`docs/component-authoring.md`](../../docs/component-authoring.md#新增组件)。
