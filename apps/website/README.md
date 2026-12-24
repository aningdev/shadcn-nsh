# Website

TanStack Start + Fumadocs 的静态文档站。页面写安装、用法、示例，以及样式层增加的 props。行为与完整的 `nsh/base` API 链到 [nsh.dev](https://nsh.dev/elements)。

页面在 `content/docs/`，由 `src/routes/docs/$.tsx` 渲染。组件页的章节次序见 [`docs/component-authoring.md`](../../docs/component-authoring.md#文档页)。首页 `/` 与 `/components`（及其组件页）在 `src/routes/index.tsx`、`src/routes/components/`；组件页读同一份 MDX，由 `src/lib/remark-sections.ts` 标出章节后重排。`src/lib/official.ts` 是唯一手写的来源表；`src/lib/components.generated.ts` 由 `docs:components` 生成，不手改。

组件页标题上方有面包屑，正文之后有编辑链接、Related 卡片和上一个 / 下一个；frontmatter 的 `related` 键列出相关组件 slug（最多 4 个），由 `docs:components` 写入 `src/lib/components.generated.ts`。

全站页面共用 `src/components/fd/site-shell.tsx` 的页头、搜索入口和页脚。docs 页在它的外壳下保留 Fumadocs 的侧栏、TOC、pager、Copy markdown 与 Edit on GitHub，关闭 `DocsLayout` 自带页头与搜索/主题开关；侧栏分组与顺序定义在 `src/lib/nav.ts`。

```sh
bun run dev:docs         # vite dev，:4321
bun run check:pages      # registry ↔ 页面 ↔ 演示
bun run docs:skill       # 生成 skills/shadcn-nsh/references/ 下的组件、主题与文档 Markdown 引用
bun run check:skill      # skill 引用是否最新、相对链接是否有效
bun run check:docs
bun run docs:components
bun run docs:apps        # showcase、studio 两个独立 app
bun run docs:player      # 一个 Web 包承载全部演示，按需加载各演示的 chunk
bun run docs:share       # docs:apps 与 docs:player 的共同运行时收到 public/_nsh
bun run build:docs
```

`docs:apps` 只打包站点独立框架的 showcase 与 studio（`public/showcase`、`public/studio-app`）；`docs:player` 把 `demos/App.tsx` 打成一个 player 到 `public/player/`，所有组件页和 themes 页都用 `?demo=<id>` 选演示（`?idiom=`、`?theme=` 同前），各演示按需加载。组件页之间切换不重载 frame：文档页把新 id 发给运行中的 player（`scripts/player-options.ts`），旧演示留到新的就绪。`docs:share` 把三者共用的运行时收进 `public/_nsh/`。

站点部署在 Pages 根（`/`）：`v*` tag 推送时由 `.github/workflows/deploy-docs.yml` 构建并部署，`main` 推送不部署。
