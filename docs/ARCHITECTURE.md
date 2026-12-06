# shadcn-nsh Architecture

一个文件一个**组件**，经 registry 与 CLI 以 **Copy-into-app** 交付。复制进应用后归应用所有。外观、状态、几何和对外 API 由本库决定；行为与无障碍来自 `nsh/base`（不改）；分发、目录、组合角色（`Trigger` / `Content` / `Item`）与 API 命名参照 shadcn。词汇在文末。组件怎么写见 [`component-authoring.md`](component-authoring.md)，主题见 [`theme.md`](theme.md)。

## Stack

**运行时与组件**：NSH（`nsh`、`nsh/base`）。CLI 只安装、不编译。版本见根 `package.json` 的 `engines.nsh`。
_Avoid_: 编译 NSH、设 `NSH_RUNTIME`、自定 primitive 层

**脚本与依赖**：Bun。格式化、lint、工具面类型用 Vite+（`vp`），配置只在根 `vite.config.ts`。
_Avoid_: Prettier、npm / pnpm 脚本

**文档站**：TanStack Start + Fumadocs（`apps/website`），静态预渲染。演示由 `nsh package --target web` 打包后嵌进 iframe。

**分发**：Copy-into-app 走 shadcn registry（`registry.json` → `public/r`）和 CLI `shadcn-nsh`；TSX `nshm` 走根目录 `nsh.json`，零 npm 依赖。
_Avoid_: 把组件做成 npm 包、为旧 registry id 留别名

**许可**：MIT。改编自 NSH 的文件保持 Apache-2.0，文件头致谢行与根目录 `NOTICE` 注明来源。

## 产品与应用

仓库里是一个产品和三个用它的应用，依赖只从应用指向产品：

| 是什么       | 路径                                                                                     | 给谁                             |
| ------------ | ---------------------------------------------------------------------------------------- | -------------------------------- |
| **产品**     | `packages/ui`（含 `lib/`、`locales/ui.yml`）、`packages/theme`、`packages/cli`、registry | 装进自己应用的用户               |
| **文档演示** | `apps/website/demos`                                                                     | 文档站的每页演示                 |
| **Showcase** | `apps/showcase`                                                                          | 首页 “See it running” 的整个应用 |
| **Gallery**  | `apps/gallery`                                                                           | 原生行为测试与冒烟               |

三个应用和用户的应用地位相同：只用产品公开的东西。产品里没有只给某个应用用的导出、props、模块或桩，没有写死的测试 id，`ui.yml` 里没有应用的话，注释也不拿某个应用解释一个导出为什么在。测试 id 由应用经组件的 `testID` 传入，组件只画 `<testID>-<part>`；应用的 `locales/ui.yml` 是指向 `packages/ui/locales/ui.yml` 的符号链接，应用自己的话放自己的文件、键另起前缀；只有用户也要的测试替身才进产品（`packages/ui/types/nsh-system-controls.tsx`）。

判定：`scripts/lint/boundary.test.ts`（键名、符号链接、应用键前缀、测试 id 字面量、`packages/ui` 不 import `apps/`）。

## Layout

- `registry.json`：组件集合的真源。`registry:ui` 条目就是组件。
- `packages/theme/`：六套主题（`nsh-gallery`、`shadcn`、`solid-glass`、`apple`、`material`、`winui`）。真源是 `themes/<id>/index.ts`：`nsh-gallery` 为完整 `base`，其余 `defineTheme()` 稀疏覆写。`bun run theme:build` 单向导出 `theme.json`、W3C DTCG `{light,dark}.tokens.json` 与 `DESIGN.md`（生成，不手改）。运行时经 `theme.ts` 读 `AppTheme`；`themes/native` 的 `nativeTheme()` 按 `platform.os` 选平台主题。
- `packages/ui/<id>.tsx`：一个组件 = 私有 Look + 外壳，一个 registry 条目一个文件。起源于 NSH gallery 的文件在文件头一行致谢，代码归本库。
- `packages/ui/lib/`：没有所属控件、且至少两个组件复用的原语，作为 `registry:lib` 分发。只被一个控件用的收回该控件。演示自己的排版（井、无按压的行、列表搜索与页脚）留在各自应用的共享模块，由它们的 `look.ts` 从主题角色搭出来，不进 `lib`。
- `packages/ui/locales/ui.yml`：组件自己说的话（可见文字、`placeholder`、无障碍标签）的真源，`_version: 2`，八种语言，作为 `registry:file` 的 `i18n` 条目分发；调 `t("ui.…")` 的组件在 `registryDependencies` 里声明它，写法见 [`component-authoring.md`](component-authoring.md#文案)。
- `apps/website/demos/`：每个组件一份 `<id>.tsx`。`kit.tsx` 是页面外框，`stage.tsx` 是演示适配层，`photos.ts` 等数据只供演示。窄屏截图在 `shots/narrow/`，不提交。
- `apps/website/content/docs/`：文档页。`official.ts` 是唯一手写的来源表，登记 shadcn/ui 与 NSH 元素的来源、去向和没做的理由；`components.generated.ts` 由 `docs:components` 生成，不手改。
- `apps/website/public/demos/` 与 `public/_nsh/`：`docs:demos` 的打包产物与共用运行时，不进仓库；`check:size` 守住体积预算。
- `apps/showcase/`：展示应用，壳与场景用 `packages/ui` 重建，`nsh test apps/showcase` 测壳；`apps/gallery/`：原生行为测试与冒烟，不比截图，部件按 `<testID>-<part>` 找。
- `packages/cli/`：`init`、`add`、`list`、`view`、`diff`、`build`、`serve`。根 `nsh.json`：TSX `nshm` 清单，`version` 与 CLI 相同，`exports` 覆盖每个条目。
- `scripts/registry/catalog.ts`：读写 `registry.json` 的唯一入口，并生成 `catalog.generated.ts` 与根 `nsh.json`（不手改）。

## Layers

- `lib` 不 import 组件。组件可以 import 另一个组件的公开部件和公开 look（整份样式 API，像 shadcn 的 `buttonVariants`），依赖写进该条目的 `registryDependencies`；只复用样式或几何、不是公开 look 的辅助放 `lib/`；其余 `*Look` / `*Sizes` / `*Classes` 不导出。公开 look 在 `scripts/lint/ui-rules.ts` 的 `allowlist` 里逐条写明理由。
- `packages/theme` 不 import `packages/ui`。组件经 `../theme` 取外观（`lib/` 经 `../../theme`），不直接读 `theme.json` 或 `themes/<name>/`；CLI `add` 把这两条相对路径重写成消费方的 theme alias。
- `packages/*` 不 import `apps/*` 或 `scripts/*`。`packages/ui` 运行时代码只认相对路径、`nsh`、`nsh/base` 与平台模块。基础图标在 `packages/ui/lib/icons.tsx`；接受图标的地方都收 `IconSource`（`IconNode | string`），应用可传 `lucide` 或 `nsh-icon` 的图标。
- 组件集合只从 `scripts/registry/catalog.ts` 或 `catalog.generated.ts` 取。`packages/ui/index.ts` 手写导出，`catalog --check` 保证它覆盖每个组件；入口只给组件与少数应用搭面、转场、模糊带、滚动数字和画图标用的原语，`lib/` 其余模块按自己的路径取，不经过入口。
- registry JSON 的形状只在 `packages/cli/src/utils/registry-schema.ts` 校验。`scripts/*` 可以把 `packages/cli/src/*` 当库 import。

## Platform modules

NSH 把平台能力放在独立入口里（`nsh`、`nsh/base`、`nsh/desktop`、`nsh/mobile`、`nsh/updater`、`nsh/web`，文档在 [nsh.dev/modules](https://nsh.dev/modules/)）。组件只用画自己时需要的那部分：窗口边框、安全区、键盘、系统偏好。属于 app shell 的能力（应用菜单、托盘、全局快捷键、多窗口、底部导航、返回键、系统设置、更新）留给应用，组件不包装；平台差异的总说明见 [platform-specific](https://nsh.dev/docs/platform-specific/)。

**系统控件是应用的 opt-in。** 本库的 `Switch`、`Tabs`、`DatePicker`、`TimeField` 在每个平台都画自己的 look，主题不决定控件由谁来画。要 iOS / Android 的系统控件，应用装 `system-*` 组件，它的 registry item 在 `nshDependencies` 里声明 `nsh-system-controls`，`add` 用 `nsh add` 装进应用的 `nsh.json`；组件按 `platform.os` 一次选好系统控件或本库的回退。没装的应用不背这个 Rust 依赖，`shadcn-nsh` 这个 TSX 模块也不导出 `system-*`。`TabBar` 这类导航，以及应用菜单、托盘、`BackHandler`，仍归应用。
_Avoid_: `theme.id === "apple"` 或单看 `platform.os === "ios"` 就换控件；把 `system-*` 的导出加回 `packages/ui/index.ts` 或 `nsh.json` 的 `exports`；把应用菜单、托盘、`BackHandler` 包进组件

## Themes

`init --theme <name>` 定构建时主题（记在 `nsh-ui.json`）；`AppTheme` 是 `{ id, label, theme, spec }`，`add theme-<name>` 多装一套到 `themes/<name>/`。`selectTheme(theme)` 换一整套，`selectTheme(null)` 回到构建时主题。

外观一律经 `theme.ts` 读；`surface()` 与 `control()` 在 JSX 或 look getter 里读，存进模块级常量后运行时切换不会跟着变。派生值（token、颜色、surface、control 配方、过渡）按主题记忆一次：`selectTheme`、明暗、减弱动态或屏幕密度变化时整表作废，新增派生值走同一张表，别在 getter 里重算。键与角色见 [`theme.md`](theme.md)。

## Rules

每条规则都有脚本判定，报错行会说怎么改：`bun run check` 里的 `check:ui`（`scripts/lint/ui-rules.ts`，规则原文、标记与 `allowlist` 例外都在它的头注释）、`boundary.test.ts`、`registry:build`、`check:markdown` 与 `check:theme`。脚本管不到的部分：

**`class` 与 `style`。** `style` 优先于 `class`。根节点透传 `class` 与 `classList`。布局和静态微调用 `class`；要盖过主题或跟着状态走的，用 `style`。

**children 只读一次**，读在画它的 JSX 里。门户的内容构建函数是例外，注释写 `children-lint: <原因>`。

**状态进 state 样式**（`hoverStyle`、`focusVisibleStyle`、`activeStyle`、`disabledStyle`、`selectedStyle`、`expandedStyle`、`pressedStyle` 等）。平台按变体顺序叠，后面的胜。`expanded` 与 `pressed` 排在 `hover` 与 `focus-visible` 之后；要让指针或键盘焦点盖过打开态时，打开态留在 `style` 里并写明理由。

**Credit Line** 是来源标注，不是只读区：`Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.` 本库自己的组件没有这一行。

## 词汇

**Public Look（公开 look）** 应用或另一个组件整份拼用的样式 API（`buttonLook`、`menuItemLook`），在 `allowlist` 里写明理由。**Look** 把 variant、size 与状态算成节点上的样式，默认不导出。**Shell（外壳）** 读 props、展开 look、提供组合角色，与 look 同文件。**Component（组件）** 一个文件：look 加外壳，以 copy-into-app 交付。

**Demo Adapter（演示适配层）** 只在 `apps/website/demos/stage.tsx` 的导出里，不进产品与 registry。

**自有 Variant（自有变体）** 本库在 shadcn 的取值之外加的变体词，按控件：`tile`（radio-group）、`line`（tabs）、`legend` / `label`（field）、`muted` / `icon` / `image`（item）、`tinted`（bubble）、`border` / `separator`（marker）、`highlighted` / `added` / `removed`（code-block）、`traffic-lights` / `caption`（title-bar）。取值本身由组件类型持有，`scripts/lint/api-vocabulary.test.ts` 断言每个都在这里出现。
