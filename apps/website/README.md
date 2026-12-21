# Website

TanStack Start + Fumadocs 的静态文档站。页面写安装、用法、示例，以及样式层增加的 props。行为与完整的 `nsh/base` API 链到 [nsh.dev](https://nsh.dev/elements)。

页面在 `content/docs/`，由 `src/routes/docs/$.tsx` 渲染。组件页的章节次序见 [`docs/component-authoring.md`](../../docs/component-authoring.md#文档页)。`src/lib/official.ts` 是唯一手写的来源表；`src/lib/components.generated.ts` 由 `docs:components` 生成，不手改。

```sh
bun run dev:docs         # vite dev，:4321
bun run check:pages      # registry ↔ 页面 ↔ 演示
bun run check:docs
bun run docs:components
bun run docs:demos
bun run build:docs
```

站点部署在 Pages 根（`/`）：`v*` tag 推送时由 `.github/workflows/deploy-docs.yml` 构建并部署，`main` 推送不部署。
