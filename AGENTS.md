# AGENTS.md

NSH 的 shadcn 模式组件库：一个组件一个文件，经 registry 与 CLI 复制进应用、归应用所有。外观、状态、几何与 API 归本库，行为与无障碍来自 `nsh/base`。

## 读哪篇

- 加/改组件、演示、文档页 → [docs/component-authoring.md](docs/component-authoring.md)
- 主题、调色板、材质、动效 → [docs/theme.md](docs/theme.md)；新主题读 [SKILL.md](.agents/skills/theme-designer/SKILL.md)
- 目录、分层、产品与应用、词汇 → [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- 分支、PR、发版、站点 → [CONTRIBUTING.md](CONTRIBUTING.md)

开 PR 前 `bun run check`；修复 `check:fix`。

## 检查管不到的判断

- 产品与应用分开：依赖只从 `apps/*` 指向 `packages/*`；产品里没有为某个应用而在的导出、props、测试 id、`ui.yml` 键或桩。
- `apps/website/demos/stage.tsx` 的适配层不进产品与 registry；旧 registry id 不留别名；不删 `NOTICE` 与既有致谢行。
- `nsh/base` 不够用时先在本库绕行并注释，把最小复现与取舍报给用户，不自行报上游。
- 颜色、状态外观、几何只来自主题，在绘制处读；弹层键位与焦点顺序归 `nsh/base`。
- 一族一个 PR；bug 与新组件先有 issue；用户可感知的改动写进 `CHANGELOG.md` 的 `Unreleased`。
- 新组件从 `bun run new:component` 起；拆文件等于新 registry id。
- 文案按动作取名，一个动作一个词；日期、数字与复数由调用方按语言给。
- Gallery 覆盖不了的写进 `catalog.ts` 的 `GALLERY_EXEMPT` 并写明原因。
