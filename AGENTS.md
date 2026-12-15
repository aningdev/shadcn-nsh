# AGENTS.md

本仓库是 NSH 的 shadcn 模式组件库：一个组件一个文件，经 registry 和 CLI 复制进应用（Copy-into-app），复制后归应用所有。外观、状态、几何和对外 API 由本库决定。行为与无障碍来自 `nsh/base`（不改）。分发方式（registry 与 CLI）与目录参照 shadcn；组件的 API 形态（部件与命名、受控值、功能做成部件）参照 [vercel-labs/ui](https://github.com/vercel-labs/ui)（UI SDK）的 API 指南，按 NSH 适配，见 [`docs/component-authoring.md`](docs/component-authoring.md#api-形态)。

**动手前先读。** 写或改组件、主题、演示：[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)（目录、分层、规则、词汇）、[`docs/component-authoring.md`](docs/component-authoring.md)、[`docs/theme.md`](docs/theme.md)；设计或改一套主题至少读 `theme.md`。现行文档就这五篇：上面三篇，加上生成的两篇 —— [`docs/theme-values.md`](docs/theme-values.md)（`docs:semantics`）与 [`docs/theme-materials.md`](docs/theme-materials.md)（`docs:materials`）。

**产品与应用分开。** `packages/ui`（含 `lib/`、`locales/ui.yml`）、`packages/theme`、`packages/cli` 是给用户的产品；`apps/website/demos`、`apps/showcase`、`apps/gallery` 是用它的应用，地位与用户的应用相同。依赖只从应用指向产品。见 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#产品与应用)。

**不做**：

- 改 `nsh` / `nsh/base`
- 为某个应用在产品里加导出、props、测试 id、`ui.yml` 键或桩
- 在组件代码里写颜色字面量（颜色只来自 `packages/theme`）
- 在应用（演示、showcase、gallery fixture 以外）里给组件自写样式：选中/开关态、图标与文字墨色、底色、轨道都交给组件（如 `IconButton icon={…}`、`Button` 的字符串标签、`toggleLabel` / `toggleGlyph`）。在用的地方用 `class` / `style` 覆盖组件自己的外观（`Button` 的 `class="bg-destructive"`、`selected:bg-…`）是允许的；从外面画组件内容的一部分（图标墨色、用单独的视图画选中底色）仍然不行。组件给不了的外观先提出来，由组件补上，不在应用里手画
- 把演示适配层（`Stage` / `Split` / `Inspector` / `Panel` / `Log` / `Segmented`）放进组件库或 registry
- 为旧 registry id 提供别名
- 删掉根目录 `NOTICE` 或已有文件头的 Apache-2.0 致谢行（`Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.`）。带这行的文件代码仍归本库，可以直接改

## 工作约定

- 新组件用 `bun run new:component` 起步，不从空文件或旧组件复制。
- `nsh/base` 组件能力不足时提给用户，讨论是否报上游；自建组件的能力由本库补全。见 [`docs/component-authoring.md`](docs/component-authoring.md#能力缺口)。
- `main` 受保护：每个改动一个分支（`<type>/<短描述>`）、一个 PR（标题是约定式提交信息，squash 合并）。需要讨论、等上游或跨几个 PR 追踪的工作才先开 issue（PR 写 `Closes #N`）；其余直接开 PR，问题与验收写在 PR 正文里。不手写变更日志：PR 标题写给用的人看，发版时由 `cliff.toml` 把上个标签以来的 PR 标题生成 GitHub Release 的说明；破坏性改动在类型后加 `!`，迁移写在 PR 正文。流程见 [`CONTRIBUTING.md`](CONTRIBUTING.md)。
- 一个家族一个 PR。开 PR 前 `bun run check` 通过（只读门禁；CI 的 `check` job 跑同样的步骤，另按改动跑 gallery、install、narrow、frames）；需要就地格式化与自动修复时跑 `bun run check:fix`。改了演示布局再跑 `bun run check:narrow`。
- 改 `registry.json` 或组件文件后运行 `bun run registry:build`。`bun run check` 里的 `registry:build --check` 会拦下没重建的提交。
- 发版按 [`CONTRIBUTING.md`](CONTRIBUTING.md#releasing)：改 `packages/cli/package.json` 的版本号、`bun run registry:build`、合并后打 `v*` 标签。
- Gallery 是原生行为与冒烟。一族增加 `packages/ui` 组件、`apps/gallery/tests/<family>.fixture.tsx` 与 `.test.tsx`，需要时在 `App.tsx` 加一节。`catalog --check` 要求每个组件至少被一个 gallery fixture 或 test 引用；确实覆盖不了的写进 `scripts/registry/catalog.ts` 的 `GALLERY_EXEMPT` 并写明原因。
- 应用模板在 `templates/app/`，只提交模板自己的文件；`components/ui/`、`lib/ui/`、`themes/` 等是 `bun run template:prepare` 从 `public/r` 装进去的，被忽略。模板的文件清单与依赖登记在 `registry.json` 的 `template-app`（`registry:template`，`shadcn-nsh create` 读它）：增删模板文件或改了它 import 的组件后，同步这一项再 `bun run registry:build`。改模板后跑 `bun run test:template`。
- 文档站页面在 `apps/website/content/docs/`。组件页章节以 [`docs/component-authoring.md`](docs/component-authoring.md#文档页) 为准。`official.ts` 是官方组件来源表的唯一手写处，`components.generated.ts` 由 `docs:components` 生成，不手改。`DOCS_BASE` 与 `sitePath()` 见 [`CONTRIBUTING.md`](CONTRIBUTING.md#releasing)。

## 常用命令

```sh
bun install && bun run prepare:types   # NSH CLI 只安装、从不编译（版本是 engines.nsh）；prepare:types 生成类型宿主
bun run new:component <id> --base <Symbol> [--family]
bun run new:component <id> --view [--family]
bun run catalog --check
bun run check:demos          # variant / size / tone 与共享 Tone 在演示里都出现
bun run check:narrow         # 320 宽首帧，右边距是空白页面
bun run check                # 只读全量门禁，见 CONTRIBUTING.md 的拆解
bun run check:fix            # 就地格式化与自动修复（vp check --fix）
bun run test:unit
bun run test:gallery
nsh test apps/showcase
bun run test:install
bun run test:template        # 应用模板：装组件后 nsh test templates/app
nsh run apps/website/demos/button.tsx
bun run docs:demos           # 启动文档站前先打包演示进 apps/website/public/demos（被忽略），否则页面里的演示 404
bun run dev:docs             # 文档站；演示改过后再跑一次 docs:demos
```

`create` / `init` / `add` 用法见 [`README.md`](README.md)。
