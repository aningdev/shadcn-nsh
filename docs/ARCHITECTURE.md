# shadcn-nsh Architecture

一个文件一个**组件**，经 registry 与 CLI 以 **Copy-into-app** 交付，复制进应用后归应用所有。外观、状态、几何与对外 API 由本库决定；行为与无障碍来自 `nsh/base`（不改）。分发与目录参照 shadcn；API 形态（组合角色 `Trigger` / `Content` / `Item`、部件命名、受控值、功能做成部件）参照 [vercel-labs/ui](https://github.com/vercel-labs/ui)（UI SDK）的 API 指南，按 NSH 适配，见 [`component-authoring.md`](component-authoring.md#api-形态)。交互基线见 [`baseline.md`](baseline.md)，写法见 [`component-authoring.md`](component-authoring.md)，主题见 [`theme.md`](theme.md)，词汇在文末。

## Stack

**运行时与组件**：NSH（`nsh`、`nsh/base`）。CLI 只安装、不编译，版本见根 `package.json` 的 `engines.nsh`。
_Avoid_: 编译 NSH、设 `NSH_RUNTIME`、自定 primitive 层

**脚本与依赖**：Bun。格式化、lint、工具面类型用 Bun 内置（`bun fmt` / `bun lint` / `bun check`），配置只在根 `bunfig.toml`。
_Avoid_: Prettier、npm / pnpm 脚本

**文档站**：TanStack Start + Fumadocs（`apps/website`），静态预渲染。演示由 `nsh package --target web` 打包后嵌进 iframe。

**分发**：Copy-into-app 走 shadcn registry（`registry.json` → `public/r`）与 CLI `shadcn-nsh`；TSX `nshm` 走根 `nsh.json`（`nsh add github:aningdev/shadcn-nsh`），零 npm 依赖。
_Avoid_: 把组件做成 npm 包、为旧 registry id 留别名

**许可**：MIT。改编自 NSH 的文件保持 Apache-2.0，由根 `NOTICE` 列出。

## 产品与应用

一个产品和四个用它的应用，依赖只从应用指向产品：

| 是什么       | 路径                                                                                     | 给谁                               |
| ------------ | ---------------------------------------------------------------------------------------- | ---------------------------------- |
| **产品**     | `packages/ui`（含 `lib/`、`locales/ui.yml`）、`packages/theme`、`packages/cli`、registry | 装进自己应用的用户                 |
| **文档演示** | `apps/website/demos`                                                                     | 文档站的每页演示                   |
| **Showcase** | `apps/showcase`                                                                          | 首页 “See it running” 的整个应用   |
| **Gallery**  | `apps/gallery`                                                                           | 原生行为测试与冒烟                 |
| **Studio**   | `apps/studio`                                                                            | 文档站 `/studio` 页的 Theme Studio |

四个应用与用户的应用地位相同：只用产品公开的东西。产品里没有只给某个应用用的导出、props、模块或桩，没有写死的测试 id，`ui.yml` 里没有应用的话，注释也不拿某个应用解释一个导出为什么在。

- **测试 id 由应用给**：`<testID>-<part>`，应用没给就没有。见 [`component-authoring.md`](component-authoring.md#测试-id)。
- **译文各管各**：`ui.yml` 只有组件自己说的话，应用的话放自己的文件，键不用 `ui.`。见 [`component-authoring.md`](component-authoring.md#文案)。
- **测试替身只在用户也要时进产品**：`nsh-system-controls` 的替身随 `system-*` 分发（见[系统控件](component-authoring.md#系统控件)）；只有仓里应用要的替身放进该应用。

判定：`scripts/lint/boundary.test.ts`（键名、应用的 `ui.yml` 与真源一致、应用键前缀、测试 id 字面量、`packages/ui` 不 import `apps/`）。

## Layout

- `registry.json`：组件集合的真源。`registry:ui` 条目就是组件。
- `packages/theme/`：五套核心主题（`nsh-gallery`、`shadcn`、`apple`、`material`、`winui`）、风格预设，与 `themes/native`（`nativeTheme()` 按 `platform.os` 选平台主题）。两级的承诺不同，见 [`theme.md`](theme.md#核心主题与风格预设)。
  - 真源是 `themes/<id>/index.ts`：`nsh-gallery` 为完整 `base`，其余 `defineTheme()` 稀疏覆写。
  - 运行时经 `theme.ts` 读 `AppTheme`（`selectTheme` / `currentTheme`）：`theme.ts` 是唯一出口（应用装到的 `lib/ui/theme.ts`；包入口 `index.ts` 只从它转出），各节在 `runtime/{state,colors,metrics,surfaces,motion,feedback,controls,layers,fixed-colors}.ts`。
  - `bun run theme:build` 单向导出 `theme.json` 与 `DESIGN.md`（生成，不手改）。`theme.json` 的 `cssVars.theme` 含颜色、字体、圆角，以及 `metrics` / 字号 / `stroke` / `focus` / `motion` 时长的 85 个数值变量；运行时先读 token、缺省回落 spec。
  - 契约与材质见 [`theme.md`](theme.md)。词汇：**Surface** 是主题解析出的一个表面（`materialStyle` / `style` / `platformProps`）；**Layer** 是堆叠层级（`LAYERS` 决定角色、host、windowLevel 与嵌套）；**Material** 是 `materials.ts` 的 3 种材质（`glass-regular` / `glass-clear` / `acrylic`），每一面另有强度（`intensity`，0..1）；**CSS** 档是 `materialMode === "css"`（半透明填充 + `backdropFilter: blur/saturate`，Linux 无 `backdropFilter`，玻璃类加高光）；**Solid** 是落到 `opaque` 的表面（`material: null`、嵌套、终端与无平台材质的路径），只画角色不透明底。chrome 不写死 Solid，按 `window → glass → native → css → opaque` 五档与其他层同一阶梯。
- `packages/ui/<id>.tsx`：一个组件 = 私有 Look + 外壳，一个 registry 条目一个文件。起源于 NSH gallery 的文件列在根 `NOTICE`，代码归本库。
- `packages/ui/lib/`：没有所属控件、且至少两个组件复用的原语（零层 `utils`、`look`、`state`、`collection`、`selection`、`measure`、`haptics`、`date-format`；一层 `number-format`、`feedback`、`motion`、`sizes`、`layer`、`surface-look`、`popup`、`icons`、`typography`、`reorder`、`outline-look`、`preferences`；二层 `choice`、`field-edge`、`field-look`、`field-state`、`list-popup`、`rows`、`disclosure`、`calendar-look`、`table-look`、`segment-look`、`press-stretch`、`message`），作为 `registry:lib` 分发。只被一个控件用的 look 收回该控件（`scripts/lint/lib-readers.ts` 检查）。文件平铺，不分子目录：应用按 `@/lib/ui/<name>` 引用。按用途分五类，新模块先归类，再在 `scripts/lint/ui-rules.ts` 的 `LAYERS` 写明层：

  | 类别           | 模块            | 管什么                                                                                                                           |
  | -------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
  | 基础工具       | `utils`         | `Live` / `read`、`AsText`、`pointer`、部件测试 id                                                                                |
  |                | `look`          | `lookClasses`、`joinClass` / `mergeClasses`、`lookStateClass` / `inkClass` / `tintClass` / `weightClass`、部件映射、`stateProps` |
  |                | `state`         | 受控状态、部件插槽、条目登记、复制确认                                                                                           |
  |                | `measure`       | `createMeasure`（盒子的宽、高、页面位置）                                                                                        |
  | 基础外观       | `typography`    | 字号角色的类（`typeClass`）、等宽数字（`tabularNumerals`）、按键字样（`kbdKeyText`）                                             |
  |                | `sizes`         | 密度、控件尺寸、药丸圆角、窄窗断点、`grooveRadius`、`textScaleCap`、`capsuleHeight`、两个上限                                    |
  |                | `feedback`      | 悬停、按下、焦点环、禁用                                                                                                         |
  |                | `outline-look`  | `outline` 变体唯一画法（`Button` / `Toggle` / `Pagination` / `Bubble`）                                                          |
  |                | `surface-look`  | 断面、着色器渲染器、模糊带、工具条轨道；`SurfaceFrame` 是库内共用表面渲染器                                                      |
  | 同族外观与部件 | `field-edge`    | 输入框的边角、静息与焦点线、焦点色与焦点环                                                                                       |
  |                | `field-look`    | 输入框的配方、井、文本、时间字段                                                                                                 |
  |                | `popup`         | 菜单、浮层、对话框的面、动效与遮罩                                                                                               |
  |                | `list-popup`    | 弹层选项列表（`Select` / `Combobox` / `DatePicker`）                                                                             |
  |                | `layer`         | `resolveSurface`、`popupHost`、根层登记，按叠放顺序画（toast 在对话框之上）                                                      |
  |                | `rows`          | 列表行、标签、行间发丝线                                                                                                         |
  |                | `disclosure`    | 折叠行与面板                                                                                                                     |
  |                | `choice`        | 勾选与单选的外观和按下                                                                                                           |
  |                | `calendar-look` | 日期格、时间行、预设列                                                                                                           |
  |                | `table-look`    | `Table` 与 `DataTable` 的类                                                                                                      |
  |                | `segment-look`  | `Tabs` 与 `SegmentedControl` 的轨道、滑块与分段                                                                                  |
  |                | `icons`         | 内置图标与 `Icon`                                                                                                                |
  | 行为           | `collection`    | 键盘走法与高亮（方向键、Home/End、`activation: "automatic"`）；组件里只有 `Listbox` 用，也给应用                                 |
  |                | `selection`     | 选中键、Shift 区间、全选；组件里只有 `Listbox` 用，也给应用                                                                      |
  |                | `reorder`       | 指针或按键重排行，`Listbox` / `ItemGroup` 共用；`onReorder({ from, to })`                                                        |
  |                | `press-stretch` | 按下的拉伸与跟随（`feedback.press.stretch` / `follow`）                                                                          |
  |                | `motion`        | 过渡、按下反馈、扩大命中区                                                                                                       |
  |                | `haptics`       | 触感反馈                                                                                                                         |
  |                | `field-state`   | `Field` 状态；`Label` 按 `id` 聚焦或切换控件的登记                                                                               |
  |                | `message`       | `Message` 传给其中 `Bubble` 的状态                                                                                               |
  | 格式与偏好     | `date-format`   | 日期与月份（`Intl`、ICU 短日期、`hourCycle`）                                                                                    |
  |                | `number-format` | 组件自己写出的数字与百分比（`Intl`）                                                                                             |
  |                | `preferences`   | 主题、强调色、明暗、语言；存 app `Storage`，启动读回；给应用                                                                     |

  公开给应用的原语见 Layers。演示排版（井、无按压的行、列表搜索与页脚）留在 `apps/website/demos/look.ts`，不进 `lib`。showcase 用安装的 `@/lib/ui/*`。

  命名：只画外观的模块叫 `<family>-look`，外观加同族共用部件用族名（`choice`、`rows`、`list-popup`）；基础模块叫 `look`、`measure`、`state`、`utils`；组件自己的 look 是 `function <component>Look()`。拆分时机见 [`component-authoring.md`](component-authoring.md#三条原则)。`lib/` 四层，`check:ui` 只放行向下的 import：零层（`utils`、`look`、`state`、`measure`、`haptics`、`date-format` 与 `collection` 等行为原语）不读主题；一层从主题搭；二层各族 look 与共用部件；组件在最上。各模块的层写在 `scripts/lint/ui-rules.ts` 的 `LAYERS`。

- `packages/ui/locales/ui.yml`：组件自己说的话（可见文字、`placeholder`、无障碍标签）的真源，`_version: 2`，`en`、`zh`、`zh-Hant`、`ja`、`ko`、`de`、`fr`、`es` 八种语言。作为 `registry:file` 的 `i18n` 条目分发，`target` 为 `locales/ui.yml`（`nsh/i18n` 在应用 `nsh.json` 旁读的那份）；调 `t("ui.…")` 的组件在 `registryDependencies` 里声明它，写法见 [`component-authoring.md`](component-authoring.md#文案)。
- `apps/website/demos/`：每个组件一份 `<id>.tsx`。`kit.tsx` 是页面外框，`stage.tsx` 是演示适配层（`Stage` / `Split` / `Inspector` / `Panel` / `Log` / `Segmented` / `Chips`）。`photos.ts` 等数据只供演示，不进 registry。窄屏截图在 `shots/narrow/`，不提交。
- `apps/website/content/docs/`：文档页，路由在 `apps/website/src/routes/`。章节见 [`component-authoring.md`](component-authoring.md#文档页)。`official.ts` 是唯一手写的来源表；`kinds.ts` 与 `meta.platform` 区分 Base / Enhanced / Desktop / Mobile / System；`components.generated.ts` 由 `docs:components` 生成，不手改。
- `apps/website/public/player/`：`docs:player` 的 player 产物，不进仓库；`?demo=<id>` 选演示，`player-options.ts` 认 `?idiom=` / `?theme=`。`public/showcase/`、`public/studio-app/` 是 `docs:apps` 的产物。
- `apps/website/public/_nsh/`：打包产物共用的运行时与表（`browser.<hash>/`、启动与预取脚本、语法与数学表、去重 wasm）。`share-packaged.ts` 把各 app 的 `index.html` 指向 `../_nsh/`；`check:size` 守住单通道的体积预算。
- `apps/showcase/`：展示应用，目录照 `templates/app`。
  - 壳与场景按安装路径取组件（`@/components/ui`、`@/lib/ui/<name>`、`@/lib/ui/theme`、`@/themes/<id>`）；仓内 `nsh.json` 的 `resolve.alias` 指回 `packages/ui` 与 `packages/theme`。
  - 也是 `create -t showcase` 的模板（`template-showcase`），`create` 不带走别名。
  - 调色板与强调色在 `lib/palettes.ts`、`accents.ts`，文档站与 studio 读这一份。
  - `nsh test apps/showcase` 测壳。
- `apps/gallery/`：原生行为测试与冒烟，不比截图。部件按 `<testID>-<part>` 找。
- `packages/cli/`：`init`、`add`、`list`、`view`、`diff`、`build`、`serve`。
- 根 `nsh.json`：TSX `nshm` 清单。`version` 与 `packages/cli/package.json` 相同，`bun run catalog` 按 CLI 版本重写它。`exports` 覆盖 `shadcn-nsh`、主题和每个 `registry:ui` 组件。
- `scripts/registry/catalog.ts`：读写 `registry.json` 的唯一入口，生成 `catalog.generated.ts` 与根 `nsh.json`（不手改）。模板条目的 `files`、`registryDependencies` 与 `dependencies` 也由它按 `scripts/registry/templates.ts` 写入：文件来自源目录 `git ls-files`，依赖来自 `@/components/ui/`、`@/lib/ui/`、`@/themes/` 的静态与动态 import。`title` 与 `description` 仍手写。
- `scripts/`：`lint/`（UI 静态检查与演示覆盖）、`theme/`（主题构建、对比度、不变量、语义表与 diff）、`registry/`（目录、构建与安装端到端）、`scaffold/`（脚手架与模板）、`template/`（应用模板装配）、`docs/`（组件 API 表）、`release/`（发版校验）。

## Layers

```mermaid
flowchart TD
  theme["packages/theme"]
  lib["packages/ui/lib"]
  ui["packages/ui/&lt;id&gt;"]
  locales["packages/ui/locales"]
  base["nsh/base"]
  nsh["nsh"]
  demos["apps/website/demos"]
  gallery["apps/gallery"]
  showcase["apps/showcase"]
  site["apps/website"]
  registry["registry.json → public/r"]
  cli["packages/cli"]

  ui --> lib --> theme
  ui --> theme
  ui & lib --> base --> nsh
  theme --> nsh
  demos & gallery & showcase --> ui
  site -. 嵌入打包产物 .-> demos & showcase
  ui & lib & theme & locales -. registry:build .-> registry
  cli -. 读取 .-> registry
```

- `lib` 不 import 组件。组件可 import 另一组件的公开部件与公开 look（如 shadcn 的 `buttonVariants`），依赖写进 `registryDependencies`（`registry:build`）。其余 look 默认私有（[`component-authoring.md`](component-authoring.md#三条原则)）。`lib/` 的 import 只向下。
- `packages/theme` 不 import `packages/ui`。组件经 `../theme` 取外观（`lib/` 经 `../../theme`），不读 `theme.json` 或 `themes/<name>/`。CLI `add` 把这两条相对路径重写成 theme alias。
- `packages/*` 不 import `apps/*` 或 `scripts/*`。`packages/ui` 运行时只认相对路径、`nsh`、`nsh/base` 与平台模块。基础图标在 `packages/ui/lib/icons.tsx`（42 个 lucide `IconNode` 结构的节点）。接受图标的地方都收 `IconSource`（`IconNode | string`），应用可传 `lucide` 图标或 `nsh-icon` 的 SVG 图片。
- 组件集合只从 `scripts/registry/catalog.ts` 或 `catalog.generated.ts` 取。`packages/ui/index.ts` 手写导出，`catalog --check` 保证覆盖每个组件。入口只给组件与公开原语：`ThemeTransition`、`ProgressiveBlur`、`Roll`、`Icon` / `iconImage` 与类型 `IconNode`、`IconProps`、`IconSource`、`createPreferences`（nshm 用户没有 `@/lib/ui/` 路径）。其余 `lib/` 模块按路径取（`@/lib/ui/<name>`，仓内 `packages/ui/lib/<name>`）。
- registry JSON 形状只在 `packages/cli/src/utils/registry-schema.ts` 校验。`scripts/*` 可把 `packages/cli/src/*` 当库 import。

## Platform modules

组件只用画自己时的平台能力（窗口边框、安全区、键盘、系统偏好）。app shell 能力（应用菜单、托盘、全局快捷键、多窗口、底部导航、返回键、系统设置、更新）留给应用。

| 入口          | 能力                                                                                                                                                          | 组件里用到的                                                                                                                                                                                                                                 | 文档                                                                                                                                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nsh`         | `safeArea`、`keyboardFrame`、`windowSize`、`reduceMotion`、`screenReaderEnabled`、`horizontalSizeClass`、`announce`、`Clipboard`、`LayoutAnimation`、`Picker` | 安全区与键盘（`sheet`、`dialog`、`image-viewer`、`toast`），系统偏好（`button`、`checkbox`、`combobox`、`menu`），剪贴板（`code-block`、`color-picker`），`announce` 播报（`toast` 的文字更新）                                              | [nsh](https://nsh.dev/modules/nsh/)、[device and environment](https://nsh.dev/docs/device-and-environment/)、[forms and keyboard](https://nsh.dev/docs/forms-and-keyboard/)、[accessibility](https://nsh.dev/docs/accessibility/)、[animation](https://nsh.dev/docs/animation/) |
| `nsh/base`    | 行为与无障碍：每个组件的根                                                                                                                                    | 全部                                                                                                                                                                                                                                         | [nsh/base](https://nsh.dev/modules/nsh-base/)                                                                                                                                                                                                                                   |
| `nsh/desktop` | `Window`、`currentWindow`、`windowState`、`titleBar`、`displays`、`Menu`、`Tray`、`GlobalShortcut`、`Application`                                             | 窗口边框与控制（`title-bar`）；其余 app 级                                                                                                                                                                                                   | [nsh/desktop](https://nsh.dev/modules/nsh-desktop/)                                                                                                                                                                                                                             |
| `nsh/mobile`  | `TabBar`、`InputAccessoryView`、`BackHandler`、`Haptics`、`AppSettings`                                                                                       | 自绘控件的用户改变经 `lib/haptics` 用 `Haptics`（`checkbox`、`listbox`、`radio-group`、`rating`、`segmented-control`、`slider`、`swipe-actions`、`switch`、`tabs`、`toast`、`toggle`）；其余归应用（`nav-stack` 的返回键由 `nsh/base` 处理） | [nsh/mobile](https://nsh.dev/modules/nsh-mobile/)                                                                                                                                                                                                                               |
| `nsh/updater` | 检查、下载、安装更新与 OTA 包                                                                                                                                 | 无，app 级                                                                                                                                                                                                                                   | [nsh/updater](https://nsh.dev/modules/nsh-updater/)                                                                                                                                                                                                                             |
| `nsh/web`     | `Head`                                                                                                                                                        | 无，app 级                                                                                                                                                                                                                                   | [nsh/web](https://nsh.dev/modules/nsh-web/)                                                                                                                                                                                                                                     |

平台差异的总说明见 [platform-specific](https://nsh.dev/docs/platform-specific/)，嵌入宿主的原生视图见 [native components](https://nsh.dev/docs/native-components/)。

**系统控件是应用的 opt-in。**

- 本库的 `Switch`、`Tabs`、`DatePicker`、`TimeField` 在每个平台都画自己的 look，主题不决定谁画。
- 要 iOS / Android 的系统控件，应用装 `system-*` 组件（如 `system-switch`）：registry item 在 `nshDependencies` 里声明 `nsh-system-controls`，`add` 用 `nsh add` 装进应用的 `nsh.json`；组件按 `platform.os` 一次选好系统控件或本库的回退。
- 没装的应用不背这个 Rust 依赖，`shadcn-nsh` 这个 TSX 模块也不导出 `system-*`（TSX 安装拿不到 `nshm`）。
- `TabBar` 这类导航，以及应用菜单、托盘、`BackHandler`，仍归应用。
  _Avoid_: `theme.id === "apple"` 或单看 `platform.os === "ios"` 就换控件；把 `system-*` 的导出加回 `packages/ui/index.ts` 或 `nsh.json` 的 `exports`；把应用菜单、托盘、`BackHandler` 包进组件

## Themes

| 词             | 是什么                                                   | 谁定                                                                |
| -------------- | -------------------------------------------------------- | ------------------------------------------------------------------- |
| **构建时主题** | `nsh.json` 指向的 `theme.json`，以及 `init` 装上的读取层 | `init --theme <name>`（记在 `nsh-ui.json`）                         |
| **AppTheme**   | `{ id, label, theme, spec }`                             | `theme-<name>` 条目；`add theme-<name>` 多装一套到 `themes/<name>/` |

- `selectTheme(theme)` 换一整套，`selectTheme(null)` 回到构建时主题；第二个参数是用户选的强调色（`"theme"`、`"system"` 或颜色），不传时按主题的 `accent`。
- `setMaterialIntensity(value)` 以各面自己的强度为中点调整整个应用的材质（0..1，缺省 0.5 即主题原样，换主题不重置）；`materialIntensity()` 读当前值（[`theme.md`](theme.md#材质)）。
- 圆角经 `shape.*` 与 `rounded()`，线宽读 `stroke`（按屏幕密度取整到设备像素），字体读 `font.sans` / `font.mono`；尺寸、字号、焦点与时长读 `metrics` / `font` / `feedback` / `motion`，数值先读 `theme.json` token、缺失或非有限数字时回落 spec。编辑 `theme.json` 只改构建时主题（`selectTheme` 整套替换且不经过 `defineTheme` 的 4pt / 触屏≥指针检查）。
- `resolveSurface({ role })` / `resolveSurface({ layer })` / `popupHost(...)` / `control()` 在 JSX 里读；存进模块级常量后切换不会跟着变。
- 层级面由 `LAYERS` 决定角色、宿主与材质，组件读 `resolveSurface({ layer })` / `popupHost(...)`，不读旧层级 role（[`theme.md`](theme.md#层级与材质)、[`component-authoring.md`](component-authoring.md#层级)）。
- 派生值（token、颜色、surface、control 配方、过渡）按主题记忆一次，`selectTheme`、`setMaterialIntensity`、明暗、减弱动态或屏幕密度变化时整表作废；新增派生值同样走这张表，不在 getter 里重算。
- 键与角色见 [`theme.md`](theme.md)。

### 终端

`platform.idiom === "terminal"` 是字符终端档。终端的行为只在 `packages/theme` 与 `packages/ui/lib/` 统一给出，组件文件不分支，也不读 `terminal` 与 `TERMINAL_*`。

- 表面与材质：走 `opaque`（Solid，`options.terminal`），不画材质与模糊；卡片无圆角，边框一格（`stroke.hairline`）。
- 几何：控件高取 `TERMINAL_ROW`，内边距与间距取 `TERMINAL_COLUMN`，表面与行的间距取 `TERMINAL_GAP`；字段高三行，`choice` 高一行；列表无分隔线与行 bleed；不做触屏命中区扩展。
- 交互：不动画，直接切换；按压不缩放、不拉伸；`field.trigger: "button"` 不生效，字段保持字段框。
- 系统能力：`accentColor()` 为 `null`；`list.item.selectedMaterial` 的系统材质不生效；`system-*` 只在 iOS / Android 走系统控件，其余平台（含终端）用本库控件。
- 文字：`allowFontScaling`、`textOverflow` 等没有终端特殊分支。

## Rules

每条都有脚本判定。

| 规则                     | 判定                                                                                                                                                                                                                                                                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **颜色只来自主题**       | 组件、`lib`、两处演示（`apps/website/demos`、`apps/showcase`）与主题读取层不写颜色字面量。例外在该行或上一行标 `// color: <原因>`。`check:ui`（`scripts/lint/ui-rules.ts`）                                                                                                                                                              |
| **应用只拼组件**         | 应用不传材质名、不 import `SurfaceFrame`；区块用 `Card`，挂在自有 `Overlay` / 编辑器气泡里的面板用 `PopoverPanel`，确有自绘表面时用 `resolveSurface` 的 `platformProps` 与 `materialStyle` 铺在 `View` 上。见 [`component-authoring.md`](component-authoring.md#层级)                                                                    |
| **不用 `sidebar-*`**     | 主题不导出 NSH shadcn 默认的 `sidebar-*`，产品与两处应用里也不写这类类名与变量（窗口框用 `resolveSurface({ layer: "chrome" })`，配对墨色用 `card-foreground` / `secondary-foreground` 等）。`check:sidebar`（`scripts/lint/sidebar.ts`）                                                                                                 |
| **外壳透传 props**       | props 是对应 `nsh/base` props 加自己的轴。`props.test-d.ts`，由 `nsh check apps/website/demos` 跑；每个 import `nsh/base` 的组件都要在那里有 `KeepsBase` 断言，或在 `scripts/lint/props-coverage.test.ts` 登记为不适用                                                                                                                   |
| **registry 依赖如实**    | `registryDependencies` 等于实际 import，相对 import 必须有条目分发。`registry:build`                                                                                                                                                                                                                                                     |
| **侧向随阅读方向**       | 不对称的 left/right 用 `start`/`end`。两侧同值，或标了 `// physical: <原因>` 的，除外。`check:ui -- --only rtl`                                                                                                                                                                                                                          |
| **不点名主题**           | 不与主题 id 比较（id 清单读 `packages/theme/themes`），不写 `fontFamily` 字面量（读 `font.sans` / `font.mono`，例外标 `// font: <原因>`）。带颜色的状态 class 标 `// state: <原因>`。自带 `class` 用 `joinClass(own, props.class)`。`check:ui`                                                                                           |
| **状态的样子来自主题**   | 禁用淡化、焦点环与按下读 `feedback`（`disabledClass`、`focusRingClass`、`pressedClass`），动效读 `motion.*`（`motionClass`、`pressSink`）；类名里不写 `disabled:opacity-50`、`duration-150`、`active:scale-95` 这类固定值。组件与两处演示。`check:ui`                                                                                    |
| **宽度随容器**           | 120 点及以上的固定宽度（`width` / `minWidth`、`w-[Npx]`、`w-N`、`…Width = N` 常量）在同一行带 `maxWidth` / `max-w-`，或标 `// fixed: <原因>`。最小宽度不因上限豁免。`check:ui`                                                                                                                                                           |
| **圆角随主题**           | 类名不写 `rounded-md` 这类 Tailwind 固定档位，用主题的档位名 `rounded-(--radius-md)`；`rounded-full`、`rounded-[Npx]` 除外。例外标 `// radius: <原因>`。`check:ui`                                                                                                                                                                       |
| **绘制用 `If` / `Each`** | `{cond && <View />}` 不写，元素用 `<If when={…}>`，元素是 prop 的值时用三元；列表用 `<Each of={…} key={…}>`，`.map` 只画模块级常量数组或做值转换。`check:ui`                                                                                                                                                                             |
| **平台差异走平台属性**   | 元素属性不写 `platform.ios ? … : …`：按平台分的属性写成 `ios={{…}}` / `android={{…}}` / `desktop={{…}}` / `web={{…}}`；`platform.*` 只留给结构、颜色、圆角与密度真的不同的地方，并标 `// platform: <原因>`。`check:ui`                                                                                                                   |
| **主题在绘制时读**       | 模块顶层与组件体不把主题值存进常量（`const h = controlHeight.md`），在 JSX / `style` 或 look getter 里读；例外标 `// theme: <原因>`。`check:ui`                                                                                                                                                                                          |
| **线宽来自主题**         | `borderWidth` 这类线宽读 `stroke.hairline` / `stroke.control`，不写 `0.5`、`1`、`2`；类里的线宽经 `strokeWidthClass()` / `hairlineSize()` 写，不写 Tailwind 的 `border` / `border-b`（固定一点，Apple 的发丝是半点）或 `border-2`、`h-px`；例外标 `// fixed: <原因>`。`check:ui` 的 `stroke-width` 与 `stroke-class`                     |
| **尺寸表用控件槽位**     | `*Sizes` 表的 `height` / `side` 读 `controlHeight.*`；表自带的行高把来源写进表的文档注释，或在那一行标 `// density: <来源>`。`check:ui`                                                                                                                                                                                                  |
| **过渡随减弱动态**       | 类里声明了 `transition`（`transition-none` 除外）就带 `motion-reduce:transition-none`；`style` 的过渡读 `reduceMotion()`。组件、`lib`、两处演示。`ui-guards.test.ts`                                                                                                                                                                     |
| **循环动画随减弱动态**   | 类里声明了 `animate-*`（`animate-none` 除外）就带 `motion-reduce:animate-none`；`animate()` 与样式里的循环动画读 `reduceMotion()`，减弱动态时留住静止的一笔。组件、`lib`、两处演示。`ui-guards.test.ts`                                                                                                                                  |
| **props 不解构**         | 不写 `const { … } = props`，组件函数的首参不写对象模式：解构只读一次 getter，之后不再跟着变。在用处读 `props.x`，要分组用 `split()`。例外标 `// props: <原因>`。`check:ui`                                                                                                                                                               |
| **分层与导出说明**       | `lib` 不 import 组件；组件只 import 另一个组件的公开部件与公开 look；`packages/ui` 不 import `apps/**`、`scripts/**`，不直接读主题文件；组件文件不重新导出 `lib/`。`*Look` / `*Sizes` / `*Classes` 默认不导出，公开 look 与其它例外逐条写在 `scripts/lint/ui-rules.ts` 的 `allowlist`，并写明理由。每个导出上方有 `/** … */`。`check:ui` |
| **产品不为应用而写**     | `ui.yml` 的键是 `ui.<word>` 或 `ui.<组件>.<word>`；应用的 `locales/ui.yml` 由 `bun install`（`scripts/locales.ts`）装成指向它的链接（Windows 上是副本），不进 git，应用自己的键不用 `ui.`；`packages/ui` 不写测试 id 字面量、不 import `apps/`。`boundary.test.ts`（`test:unit`）                                                        |
| **文案写法**             | `ui.yml` 的 `en` 不用 `!`，句中不用 `;`，标签、占位符、标题结尾不加句号，通知不写 `successfully` / `Please` / `OK` / `Got it`。`check:ui`                                                                                                                                                                                                |

**`class` 与 `style`。** `style` 优先于 `class`。根节点透传 `class` 与 `classList`。布局和静态微调用 `class`；要盖过主题或跟着状态走的，用 `style`。

**children 只读一次**，读在画它的 JSX 里；需要多次读时用 `const kids = computed(() => props.children)`，之后读 `kids()`。普通函数读 `props.children` 又被调用两次及以上算违规，`children-lint:` 不能豁免这种多次调用。门户的内容构建函数和交给变量标签（`const Body = … : Scroll`）的正文是例外，注释写 `children-lint: <原因>`。`check:ui -- --only children`。

**状态进 state 样式**（`hoverStyle`、`focusVisibleStyle`、`activeStyle`、`expandedStyle`、`pressedStyle` 等），按变体顺序叠，后面的胜。禁用态例外：组件只用共享的 `disabledClass()`，不写进 `disabledStyle`，应用写在后面的 `disabled:` class 才能覆盖；`disabledStyle` 只留给应用透传。`expanded` 与 `pressed` 排在 `hover` 与 `focus-visible` 之后；要让焦点盖过打开态时，打开态留在 `style` 里并写明理由。

## 词汇

**Public Look（公开 look）** 应用或另一组件整份拼用的样式 API（`buttonLook`、`menuItemLook`），在 `allowlist` 写明理由。

**Look** 把 variant、size 与状态算成节点样式。默认不导出。

**Shell（外壳）** 读 props、展开 look、提供组合角色。与 look 同文件。

**Component（组件）** 一个文件：look 加外壳。copy-into-app 交付。

**Demo Adapter（演示适配层）** `Stage`、`Split`、`Inspector`、`Panel`、`Log`、`Segmented`、`Chips`，只在 `apps/website/demos/stage.tsx`。

**Variant（变体）** 一个词只有一个意思。

- 外观类：`default` 标准样子；`secondary` 一定有看得见的底，可以带边与投影；`outline` 一定有边线，可以带浅底与轻投影，且画法不同于 `secondary`；`ghost` 无底无边；`soft` 浅灰底、可输入（仅输入框类）；`muted` 浅灰底、只展示内容；`tinted` 淡主色底；`destructive` 危险。
- 结构类：`line`（下划线页签）、`border` 与 `separator`（marker 的发丝线）、`tile`（radio 画成卡片）、`icon`、`image`（item 的面与媒体）、`legend` 与 `label`（字段图例）、`highlighted` / `added` / `removed`（代码行的状态）、`traffic-lights` 与 `caption`（窗口按钮在前缘或后缘）。
- 危险有三种写法：`variant="destructive"`（沿用 shadcn）、`tone`（还有其他语义色的组件，用主题的 `Tone`）、菜单行的布尔（来自 `nsh/base`）。
- `size` 用 `sm` / `md` / `lg` 三档。
