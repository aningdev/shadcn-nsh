# AGENTS.md

本仓库是 NSH 的 shadcn 模式组件库：一个组件一个文件，经 registry 和 CLI 复制进应用（Copy-into-app），复制后归应用所有。外观、状态、几何和对外 API 由本库决定。行为与无障碍来自 `nsh/base`（不改）。分发方式（registry 与 CLI）与目录参照 shadcn；组件的 API 形态（部件与命名、受控值、功能做成部件）参照 [vercel-labs/ui](https://github.com/vercel-labs/ui)（UI SDK）的 API 指南，按 NSH 适配，见 [`docs/component-authoring.md`](docs/component-authoring.md#api-形态)。

**动手前先读。** 写或改组件、主题、演示：[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)（目录、分层、规则、词汇）、[`docs/baseline.md`](docs/baseline.md)（所有主题共用的交互基线：组件必须做到什么）、[`docs/component-authoring.md`](docs/component-authoring.md)（怎么写出来）、[`docs/theme.md`](docs/theme.md)；设计或改一套主题至少读 `theme.md`。现行文档就这六篇：上面四篇，加上生成的两篇 —— [`docs/theme-values.md`](docs/theme-values.md)（`docs:semantics`）与 [`docs/theme-materials.md`](docs/theme-materials.md)（`docs:materials`）。

**产品与应用分开。** `packages/ui`（含 `lib/`、`locales/ui.yml`）、`packages/theme`、`packages/cli` 是给用户的产品；`apps/website/demos`、`apps/showcase`、`apps/gallery`、`apps/studio` 是用它的应用，地位与用户的应用相同。依赖只从应用指向产品。见 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#产品与应用)。

**核心主题优先。** 优先还原并保证的是五套核心主题：NSH Gallery、shadcn/ui、Apple、Material、WinUI。其余（HeroUI、coss、98.css 等）是风格预设，只是主题配置：重点做好核心控件，不为预设改核心主题、组件画法或基线。见 [`docs/theme.md`](docs/theme.md#核心主题与风格预设)。

**不做**：

- 改 `nsh` / `nsh/base`
- 为某个应用在产品里加导出、props、测试 id、`ui.yml` 键或桩
- 在组件代码里写颜色字面量（颜色只来自 `packages/theme`）
- 除演示、showcase、gallery fixture 外，不在应用里给组件自写样式：选中/开关态、图标与文字墨色、底色、轨道交给组件，覆盖只用 `class` / `style`。见 [`docs/component-authoring.md`](docs/component-authoring.md#外观与覆盖)
- 把演示适配层（`Stage` / `Split` / `Inspector` / `Panel` / `Log` / `Segmented` / `Chips`）放进组件库或 registry
- 为旧 registry id 提供别名
- 删掉根目录 `NOTICE`，或在文件头写来源致谢：改编自 NSH 的文件只在 `NOTICE` 里列出，改名或删除时同步那份清单。这些文件的代码归本库，可以直接改

## 工作约定

- 新组件用 `bun run new:component` 起步，不从空文件或旧组件复制。
- `nsh/base` 组件能力不足时提给用户，讨论是否报上游；自建组件的能力由本库补全。见 [`docs/component-authoring.md`](docs/component-authoring.md#能力缺口)。
- 分支、PR（一个家族一个 PR、约定式标题、不手写变更日志、破坏性改动）、开 issue 的时机、开 PR 前按改动补跑的命令与 registry 重建见 [`CONTRIBUTING.md`](CONTRIBUTING.md#pull-requests)；本地门禁 `bun run check`，自动修复 `bun run check:fix`。
- 发版见 [`CONTRIBUTING.md`](CONTRIBUTING.md#releasing)。
- Gallery 一族测试与冒烟页见 [`apps/gallery/README.md`](apps/gallery/README.md) 与 [`docs/component-authoring.md`](docs/component-authoring.md#新增组件)。
- 应用模板见 [`CONTRIBUTING.md`](CONTRIBUTING.md#app-templates)。
- 文档站页面见 [`apps/website/README.md`](apps/website/README.md)；组件页章节以 [`docs/component-authoring.md`](docs/component-authoring.md#文档页) 为准。

## 常用命令

```sh
bun install && bun run prepare:types   # NSH CLI 只安装、从不编译（版本是 engines.nsh）；prepare:types 生成类型宿主
bun run new:component <id> --base <Symbol> [--family]
bun run new:component <id> --view [--family]
bun run catalog --check
bun run check:demos          # variant / size / tone 与共享 Tone 在演示里都出现
bun run check:narrow         # 320 宽首帧，右边距是空白页面
bun run check                # 只读全量门禁，见 CONTRIBUTING.md 的拆解
bun run check:fix            # 就地格式化与自动修复（bun lint --fix && bun fmt）
bun run test:unit
bun run test:gallery
nsh test apps/showcase
bun run test:install
bun run test:template        # 应用模板：装组件后 nsh test templates/app
nsh run apps/website/demos/button.tsx
bun run docs:apps            # 打包 showcase 与 studio 到 apps/website/public（被忽略）
bun run docs:player          # 打包共享演示 player 到 apps/website/public/player（被忽略）
bun run docs:share           # 把 apps 与 player 的共同运行时收进 public/_nsh
bun run dev:docs             # 文档站；演示或脚本改过后重跑 docs:apps、docs:player、docs:share
```

`create` / `init` / `add` 用法见 [`README.md`](README.md)。
