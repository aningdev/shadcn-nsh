# 组件编写

动手前读 [`ARCHITECTURE.md`](ARCHITECTURE.md)（目录、分层、规则、词汇）和 [`theme.md`](theme.md)。本文写脚手架、文件怎么排、外壳与演示怎么写、文档页的章节，以及提交前跑什么。

## 新增组件

```sh
bun run new:component <id> --base <Symbol> [--family]
bun run new:component <id> --view [--family]
```

`--base <Symbol>` 是该控件在 `nsh/base` 上的符号（`Button`、`Popover`）。`--view` 只排版上色，画在 `nsh` 的 `View` / `Text` 上，不配 `--base`。`--family` 生成 Root / Trigger / Content 这一组零件；`--view --family` 生成 Root / Title / Description。

脚手架写入 `packages/ui/<id>.tsx`、`apps/website/demos/<id>.tsx`、`apps/website/content/docs/components/<id>.md`、`apps/gallery/tests/<id>.fixture.tsx` 与 `<id>.test.tsx`，在 `registry.json` 加条目，在 `packages/ui/index.ts` 加导出，然后格式化这些文件。组件 id 用 kebab-case。已有同名条目或文件时脚本退出，不覆盖。

然后按[交互基线](#交互基线)补外观与状态，再补演示、文档和 gallery 测试，最后跑文末的检查。一族增加 `packages/ui` 组件、`apps/gallery/tests/<family>.fixture.tsx` 与 `.test.tsx`，需要上冒烟页时再在 `apps/gallery/App.tsx` 加一节。每个组件都要被 `apps/gallery/tests` 里的一个 fixture 或 test 渲染：`catalog --check` 拦下没有引用的组件，覆盖不了的写进 `scripts/registry/catalog.ts` 的 `GALLERY_EXEMPT` 并写明原因。`bun run catalog` 重写 `catalog.generated.ts`，过期时 `catalog --check` 失败。

## API 形态

组件的对外形态参照 UI SDK 的 API 指南（[vercel-labs/ui](https://github.com/vercel-labs/ui) 的 `contributing/api-guide.md`），按 NSH 适配。它是行为层，没有外观；本库是外观层，所以 `variant`、`size`、`tone` 仍是 prop（词表见 [`ARCHITECTURE.md`](ARCHITECTURE.md#词汇)）。

- **部件扁平导出，根带组件名。** `MenuTrigger`，不是 `Menu.Trigger`。浮层叫 `Content`，打开它的叫 `Trigger`；固定的部件名是 `Indicator`、`Thumb`、`Track`、`Title`、`Description`、`Label`、`GroupLabel`、`Separator`、`Close`、`Header`、`Arrow`。
- **要一个自己的元素的功能是部件，不是布尔 prop。** 渲染 `SliderValue` 就显示数值，不加 `showValue`。
- **一个部件一个词，三处一致。** 导出的部件名、主题的控件槽（`<组件>.<部件>`）和组件的 class 入口（`thumbClass`）用同一个词，与 `nsh/base` 的部件名相同：`thumb` 不叫 knob，`track` 不叫 rail。
- **受控值三件套。** `value` / `defaultValue` / `onValueChange(value, details)`，键是 `open`、`value`、`checked`、`pressed`；交互结束时的回调叫 `on<Key>Commit`。“什么都没选”是 `null`，`undefined` 表示不受控。受控值用 `lib/state.ts` 的 `createControllable`。
- **`details` 说清一次变更。** `reason` 是 camelCase 的变更原因（`triggerPress`、`itemPress`、`escapeKey`……），每个组件在自己的 JSDoc 与文档页列出它给出的原因；只有 `nsh/base` 报告、本层不知道原因时是 `"none"`。`source` 是用户怎么做到的，`event` 是背后的事件（有时才有）。`cancel()` 撤回这次变更：本层提交值的地方（`createControllable` / `createOpenState`）先报告、再写入，应用在回调里取消就不写；值本来就由 `nsh/base` 提交的地方，在 JSDoc 里写明 `cancel()` 不起作用。
- **组持有值。** 一选一 / 数选一是组的 value，不是各项自己的布尔：`ToggleGroup` 的 `string[]` 加 `multiple`，`RadioGroup` / `SegmentedControl` 的 `string | null`，`CheckboxGroup` 的 `string[]`。项只带自己的 `value`，不带自己的 `pressed` / `checked`。
- **状态词表。** `pressed` 是按下去并留在按下的开关；`checked` 是勾选框、单选、开关和可勾选的菜单行；`selected` 是集合里的一项（标签页、选项、树行、表格选中）；`expanded` 是展开或浮层的触发器；`open` 是浮层或可展开的根；`current` 是导航里的“你在这里”。一个词不借给另一个意思（`Button` 曾带 `selected` 就是反例）。
- **名字。** 布尔不加 `is` / `should`；按下叫 `pressed`，不叫 `active`；位置用 `side` / `align`，不叫 `position`；方向用 `start` / `end`（[`ARCHITECTURE.md`](ARCHITECTURE.md#rules) 的侧向规则）。
- **Context 不公开。** 不新增 `use<Component>()` 这样的公开 hook；要给应用的能力做成部件或 prop。
- **先讨论再改公开 API。** 改公开 API 的名字或形态、新增组件，先开 issue。

## 文件从上到下

一个组件一个文件。第一屏是对外的部件，往下才是不导出的 look。

1. **用途**。顶部一两行：这文件画出什么。起源于 NSH gallery 的，下一行是 Credit Line（见 [`ARCHITECTURE.md`](ARCHITECTURE.md#词汇)）。不写搬运史。
2. **Imports**，按组、组内排序：`../theme`（`lib/` 里是 `../../theme`）、`nsh` / `nsh/base`、`./lib/*`、同级组件。基础图标从 `./lib/icons` 来。
3. **Public Types**。`Variant` / `Size` / `Props`。基于 `nsh/base` 的用 `Omit<BaseProps, …>` 接上事件与无障碍，再加自己的轴。每个导出的类型、prop、函数上方有 `/** … */`。
4. **Public Component(s)**。`split(props, […])` 分开自有 props 与 `{...rest}`。根节点透传 `class`、`classList`、`style`。自带 `class` 写成 `joinClass(own, props.class)`，调用方的 class 在后。
5. **Private Helpers & Looks**。不导出的 `*Look` / `*Sizes` / 几何放下半区。终端形态写进该零件的 look：`if (terminal)` 返回终端的那一份，主干读 look，不再按 `terminal ?` 分叉（只有元素树不同时才在主干留分支并注明）。只画终端字形的辅助放在文件底部的 `// Terminal` 区块。

## 三条原则

**默认私有 Look。** `*Look`、`*Sizes`、`*Classes` 和内部几何函数不导出。只复用样式或几何的辅助放进 `packages/ui/lib/`。整个样式 API 给应用或另一个组件拼的公开 look（`buttonLook`、`menuItemLook`、`toggleSizes`）留在组件文件，并在 `scripts/lint/ui-rules.ts` 的 `allowlist` 里写明理由；`check:ui` 的 `private-look` 只放行这些。组件文件不重新导出 `lib/` 的声明（`lib-reexport`）。导出一个值（不是类型，也不是 `nsh/base` 的重导出）的判据不是“应用读得到”，而是**别的文件读它，或文档页点它的名**：只被某个应用读、又没有页面提过，就是为那个应用而留在产品里（见 [`ARCHITECTURE.md`](ARCHITECTURE.md#产品与应用)）。`scripts/lint/exports.ts` 在单元测试里逐文件检查这条。

**文件拆分。** 行数本身不是拆分的理由：一个组件一个文件，平台分叉也写在同一个文件里，大文件常是这两条的结果；拆文件会多出 registry id，是对外的改动。独立控制族拆成自己的文件。跨至少两个组件复用的原语归入 `packages/ui/lib/`。`lib/` 不 import 任何 `packages/ui/<component>`。

**TUI 尺寸下沉主题。** 行高和内边距从 `../theme` 读：`controlHeight`、`metrics.height`、`metrics.control`。终端里高度三档都是 `TERMINAL_ROW`（16），`metrics.control` 的 `padding` 与 `gap` 都是 `TERMINAL_COLUMN`（8）。组件主干不写满屏 `terminal ? TERMINAL_ROW : …`。例外：`controlSize`（`lib/sizes.ts`）在终端里 padding 仍是 `0`、gap 仍是一列、行高仍是一行。`control(name)` 是配方（`control("field")`），不是 `metrics.control`。

## 外壳写法

样板：单部件 `packages/ui/button.tsx`，复合 `packages/ui/dialog.tsx`。

- 不解构 props。`split(props, […])` 取走外壳处理的键，其余 `{...rest}` 透传。look 的选项传读取函数（`size: () => props.size`）。
- 样式类 props 写成数组，调用方在后：`style={[look.style, props.style ?? null]}`。`hoverStyle`、`activeStyle`、`focusVisibleStyle`、`disabledStyle` 同理。
- 状态的静态外观进对应的 state 样式，不在 `style` 里按 `disabled`、`open`、`selected` 再算一遍。用平台 class 表达状态时，该行写 `// state:`。
- 焦点环、禁用态与压下读 `feedback`：`feedback.focusRing()`（样式，取自 `../theme`）与 `focusRingClass()`、`disabledStyle()` / `disabledFace()` / `disabledClass()`、`pressedClass()`（`lib/feedback`）。不写 `focus-visible:outline-N`、`outline-ring/N`、`disabled:opacity-N` 或 `active:opacity-N`；`replaceFace` 的控件换用主题的禁用面，其余按 `contentOpacity` 淡出。
- **按下深度与状态蒙色由主题给。** 每次按下走 `feedback.press(...)`（样式）或 `pressSink(...)`（只沉不换面）；不传数值 `scale`，小控件传 `compact: true` 读 `press.compactScale`，主题的 `press.scale` 为 1 时两者都不缩。填充面的悬停淡化读 `feedback.hoverFaceOpacity`，裸控件的蒙色读 `hoverDestructiveTint` / `press.tint` / `press.destructiveTint`。
- 字符串 children 渲染成带 look 字体的 `Text`，其余原样。函数 child（`<View>{() => …}</View>`）是一次响应式插入，只重跑它读到的值。需要自己的状态或 cleanup 的部分写成组件。读 `props.children` 的函数 child 只有门户的内容构建函数，并带 `children-lint: <原因>`。
- **主题在绘制时读。** 模块顶层不读主题。look 的成员写成 getter，或直接在 JSX / `style` 里读。不带参数的 look 写成模块级常量对象（`const xLook: XLook = { get … }`），不写每次调用都新建对象的工厂。组件体里的 `const h = controlHeight.md` 只读一次，换主题后留在旧值（`check:ui` 的 `theme-read`；确需在顶层读一次的标 `// theme: <原因>`）。
- **几何走刻度。** 行高 `controlHeight.*`，图标 `iconSize.*`，边宽 `stroke.*`，圆角 `rounded()`，字号与字重走字体角色（`font.size(role)` / `typeClass(role)`；确实固定的一处标 `// font: <原因>`，`check:ui` 拦字面量）。同一行的按钮、图标按钮与字段取同一档高度，字段不另读 `metrics.hit`（见 [`theme.md`](theme.md) 的「控件槽位」）。控件外观从主题槽经 `lib` 解开（`fieldLook()`、`choiceLook()`、`switchLook()` 等）。不按主题名分支。刻度上没有的数字就地注释来源。`*Sizes` 表里的 `height` / `side` 走 `controlHeight.*`；表自己定行高的，把来源写进表的文档注释，或在那一行标 `// density: <来源>`（`check:ui` 的 `size-height`）。
- **平台差异先用平台属性对象。** 元素自己已按平台分的属性写成 `ios={{…}}` / `android={{…}}` / `desktop={{…}}` / `web={{…}}`，只发当前平台那一个，不写 `platform.ios ? … : …`。`platform.*` 只留给结构、颜色、圆角与密度真的不同的地方，并在该处写明为什么（`// platform: <原因>`）。
- **提示用 `tooltip` 属性，不自己记悬停，也不复述自明操作。** `tooltip` 接元素：传 `tooltipBubble("Match case")`（`tooltip.tsx`），传字符串只会浮出一段裸文字。桌面悬停 0.5 秒、键盘聚焦时由元素自己显示，Escape 收起，所以不按 `platform.desktop` 关掉，不写悬停计时器。无字图标按钮一律给 `accessibilityLabel`；`tooltip` 只留给符号不熟、作用范围有歧义或带隐藏快捷键的控件（查找栏的匹配与替换项、表情分组、侧栏开关），返回、关闭、翻页、复制这类自明操作不挂默认提示；带默认提示的部件优先用调用方给的 `tooltip`。只换外观的悬停写在 state 样式或 `group-hover:` 里；`onMouseEnter` 留给要坐标或跨边界的行为，并在那行注明。
- **宽度随容器，形态随设备。** `platform.desktop` 只决定命中区、hover、快捷键与密度。宽度是流式的：理想宽度加容器上限（`w-[342px] max-w-full`、`width: 340, maxWidth: "100%"`），格子与列平分可用宽度，不各自写死。确需固定的（侧栏的列框、弹出层的最小宽度）标 `// fixed: <原因>`（`check:ui`）。
- **密度随设备，结构不随。** 指针与触屏只差密度：命中区、hover 与按下、控件与行的高、内边距、间距、图标与字号；结构、颜色与圆角不因指针改。密度值先找刻度——控件高 `controlHeight.*` / `metrics.height`，图标 `iconSize.*`，页面与控件间距 `metrics.density` / `metrics.control`，列表 `itemSpacing`，字号与字重走字体角色——两档都相符的值就用它。刻度上没有（按钮的 12/13/14 与 14/15/17 就没有哪个角色同时对上两档）或角色与两档对不上时，值留在原地并注明来源：同一行或上一行写 `// density: <来源>`，写成命名常量的写进它的文档注释。
- **时长走 `motion.*`。** 状态过渡用 `motion.state`，浮层入场用主题的入场预设。样式路径展开 `cssMotion(motion.state)`，减弱动态时把 `transitionProperty` 设为 `"none"`；类路径用 `motionClass("colors" | "transform" | "opacity" | "all")`。不写 `duration-N`、`hover:scale-N`、`active:scale-N` 或 `active:opacity-N`。循环动画留常量并注释原因：`animate-*` 类一律带 `motion-reduce:animate-none`，`animate()` 与样式里的循环动画读 `reduceMotion()`，减弱动态时留住静止的一笔（spinner 留一圈静止的环，不是什么都不画）。
- **标题读成标题。** 会被当成小节标题的部件（`CardTitle`、`DialogTitle`、`SheetTitle`、`EmptyTitle`）在透传的 props 上给 `role="header"` 与 `accessibilityLevel` 的默认值，应用给的盖过默认（`role={own.role ?? "header"}`）。层级按部件在页面里的位置定：对话框、卡片、空状态是窗口或页面的一块，2。列表行的标签（`ItemTitle`）不是标题：一列几百行就是几百个标题，读屏的按标题跳转就废了。`nsh` 没有 `heading` role，`header` 是它，web 上自动画成 `h1`–`h6`。`nsh` 没有 `listitem` role，所以列表部件不用 `role="list"` 撑门面；网页上要真列表就给 `web={{ element: "ul" }}` 和行上的 `"li"`，其余平台保持视图。
- 每个导出部件透传它所画节点的 props。不画自己视图的根在 doc comment 里说明 props 去了哪。`class` 用 `joinClass`，不写 `props.class ? …` 或 `props.class ?? …`。
- 等宽字体读 `font.mono`（或 class `font-mono`），界面字体读 `font.sans`。不写 `fontFamily: "…"`；例外标 `// font: <原因>`。
- 定时器、订阅、快捷键在 `cleanup` 里释放（样板 `lib/state.ts` 的 `useCopied`）。同一段形状出现在两个组件里，就搬进 `lib/`，不复制第二份。
- 轴的 prop 名用 `variant`、`size`、`tone`。复合控件的 Root 只持有 `createOpenState()` 与生命周期回调；Content 持有 `nsh/base` 根并透传它的全部 props；Trigger / Close 对字符串 child 渲染 `Button`。
- 一个状态的外观实在进不了 state 样式（边画在触发器上、状态在列表里）时，在那一行注释为什么。元素已经 `disabled` 时，不必再用 JS 关掉 `hoverStyle` / `activeStyle`。
- `classList` 的值与 NSH 的 View 相同：`boolean | null | undefined`，`null` 关掉该类。

**Provider 的 children 在 Provider 里求值。** 子元素要看见 Provider 的值，所以只在它内部求值：就地执行的 `(() => …)()` 既在孩子们建出来的位置读，又只读一次。`props.children` 每读一次都会把子元素重新建一遍。字符串 child 就地交给 `AsText`（`lib/utils.tsx`）。

## 文字大小与截断

`fontScale()`（`nsh`）是用户的文字倍率，默认 1，iOS 的 AX5 约 3.12。字号与行高都跟着它放大，引擎的自动行盒约 1.26 × 字号。四条：

- **容器随字长。** 能长的容器写 `minHeight`，不写 `height`：`minHeight: controlHeight.md`，行本身把它撑高；有纵向内边距的就在其外再加。行盒自带约 1.26 × 字号的余量，所以盒高等于行盒时字仍不贴边。只有字形网格与不随字长变的条是固定高度。
- **固定盒按倍率算。** 单行固定盒（胶囊、`kbd`、chip）的高取 `capsuleHeight(rest, cap)`（`lib/sizes.ts`），文字上的 `maxFontSizeMultiplier` 取同一个 `cap`，否则一侧先停、另一侧继续，必然切字。正文、标题、描述与列表内容不设 `maxFontSizeMultiplier`。
- **只在长不了的地方封顶。** 封顶的只有固定盒：条、`kbd`、chip 取 `BAR_TEXT_CAP`（1.35）——Apple 的条完全不跟随，Android 的 2.0 与 WinUI 的 2.25 也没被各自的条整段跟随，1.35 是都能迈的一步；不到 12 点的胶囊（徽标、计数）取 `CAPSULE_TEXT_CAP`（1.2）。能长的东西不封顶：按钮、下划线标签页都没有上限。
- **截断是最后一招。** 只在完整文字另有出处时用。单行身份文字（标签名、胶囊、`kbd`、状态词、按钮名）用 `numberOfLines: 1` 加尾部省略，并且允许收窄：`flexShrink: 1` 与 `minWidth: 0`；不要用 `flexShrink: 0` 把弹出层撑宽。路径、附件名与仓库名用 `textOverflow: "ellipsis-middle"`。正文、标题、描述、菜单描述换行，列表行至多两行。`"clip"` 只出现在终端的字形网格里；`adjustsFontSizeToFit` 只给必须保持单行的固定胶囊，`minimumFontScale ≥ 0.8`。`allowFontScaling` 从不关掉（终端是例外，见 `terminal` 分支）。

检查：headless 读不了 `fontScale`，所以 gallery 测试只锁静息几何：每个动过的族断言 1.0 下盒高与 `spanStyle()` 的字号不变。倍率本身在模拟器上看（`xcrun simctl ui booted content_size accessibility-extra-extra-extra-large`，然后 `nsh test apps/gallery --target ios --filter <测试名>` 读印出的高度，看完改回 `large`），或跑 `nsh run apps/website/demos/<id>.tsx` 拖窗口看。

## 条件与列表

随响应式值出现的元素，交给 `If` / `Each`，不交给三元或 `.map`：

- 切换元素用 `<If when={…}>`，两个分支用 `else`。`If` 按真假值判断，`when` 可以是布尔、数字、字符串或对象；只在 `when` 翻转时建立或移除分支。
  ```tsx
  <If when={wide()} else={<CompactTools />}>
    <FullTools />
  </If>
  ```
- `when` 是模块加载时定下的条件（`terminal`、`platform.os`、固定 id）时仍可用三元；分支里只是值（`{on() ? "On" : "Off"}`）时也用三元或函数 child。
- 元素是 prop 的值时也用三元（`leading={…}`、`fallback={…}`）：传了与没传（`undefined`）是两回事。
- `{cond && <View />}` 不写，写成 `<If when={cond}>`。
- 数 children 的组件例外：`ToolbarOverflow` 把 `false` 当“没有内容”，而 `<If>` 永远是一个 child（`when={false}` 的也一样），那里保留 `{cond && <MenuItem />}`（`toolbar-overflow.fixture.tsx`）。
- `If` 的函数 child 拿到非空 accessor：`{(editor) => <EditorFindBar editor={editor()} />}`，`when` 从真变假时分支移除。
- 随响应式值出现的多个元素用 `<Each of={…} key={…}>`，item 与 index 都是 accessor：
  ```tsx
  <Each of={thread()} key={(line) => line.id}>
    {(line) => <Text>{line().text}</Text>}
  </Each>
  ```
- 不可变替换对象（`{...turn, done: true}`）时 `key` 用稳定 id；字符串 / 数字数组按值比较，不用 `key`。
- `.map` 只用于常量数组、值转换，或渲染回调拿到固定 item 的参数（`renderItem={(item) => …}`）。
- 行数无界或很长用 `List`，不用 `Each`：`Each` 一次建出所有行。
- **列表行用 `lib/rows`，不本地复制。** 演示、showcase 与 gallery 的控制行都从
  `@/packages/ui/lib/rows` 取 `RowGroup`、`listRow` 与 `RowDivider`：`RowGroup` 收集行，
  `listRow` 给行悬停、按下、焦点、禁用与分隔线的几何，`RowDivider` 画当前行上方的线。
  悬停或焦点中的行由组点亮，组隐藏它上下相邻的线，让填充面代替线；`lit` 可以给应用自己的
  选中态。`listRow()` 必须在 `RowGroup` **内部**求值，通常把行写成子组件（`<RowGroup><WifiRow /></RowGroup>`），
  不要在返回 `RowGroup` 的同一组件体里先调用它。

## 文字选择

**内容可选，chrome 不可选。** 读一段文字的部件，其文字是一块可选择的内容：根或内容子节点上 `selectable`（默认 `true`），外壳、操作与元数据标 `userSelect: "none"`。

- 选中的强调色只有一处：`lib/look` 的 `selectionClass`（`selection:bg-primary/25`），与 `editorClasses.selection` 同值，与 `fieldText` 的 `selectionColor` 同取 `primary`。不要为某个组件另取一个色。主题没有单独的选中色角色是有意的（`docs/theme.md` 的加槽门槛）。
- `selectable` 的写法照 `code-block.tsx`：布尔 prop、默认 `true`、在 `split` 里取走；应用可以把整块关掉（那块自己按下或拖拽时）。
- chrome 的判定：按钮、图标与图标砖、头像、时间戳与作者、reactions、分页与指示器、卡片的 action、diff 的行号 → `userSelect: "none"`；标题、描述、正文、单元格、代码 → 进选择。
- 装应用任意内容的容器（`Card` 的 body 与 footer、`Dialog` 的 body、面板）不设 `selectable`：选择会抢走里面滑块、拖拽视图的拖动。`selectable` 只放在本库自己排好文字的那一块（如 `CardHeader`）。
- 一个视图上同时有拖拽/长按手势与选择时，让手势赢：`selectable={false}`，理由写在 prop 的注释里。
- 终端没有选择：那里 `selectable` 与 `userSelect` 不起作用，不需要为终端分叉。

## 键盘

软件键盘只影响这几件事，都在这里定死：

- **底部固定面要让开键盘。** `toast` 的 `Toaster`、`dialog` 的卡片高度、任何贴底浮层用 `env(keyboard-inset-height)`；`env()` 只能出现一项，所以要么 `marginBottom: "env(keyboard-inset-height)"`（底面透明，不吃安全区），要么把它并进已有的 `calc(env(safe-area-inset-bottom) + …)`。要按数值算（与安全区取最大）时读 `keyboardFrame().height`。
- **可滚动的内容在拖拽时收键盘。** `keyboardDismissMode`：对话框与表单用 `"on-drag"`，会话列表用 `"interactive"`（拖回时键盘回来），页面级列表的 `"none"` 保持默认。`DialogContent` 与 `SheetContent` 各自把 body 包进这样一个 `Scroll`（`scroll={false}` 让应用自己管），弹层里就不必再套一层。
- **输入表面透传键盘属性并给默认外观。** `Input`、`InputGroupInput`、`InputGroupTextarea` 一律 `ios={{ keyboardAppearance: keyboardAppearance(), ...props.ios }}`（`lib/field-look`，读 `isDark()`）。`keyboardType` / `returnKeyType` / `autoCapitalize` / `autoCorrect` / `autoComplete` 是应用的事，本库不猜，也不在 `onChange` 里改写值、不拦按键：受控转换只交给 base（`NumberInput` / `OtpInput` / `ColorField` 已经这么做）。只有本库自己的固定用途字段（查找框、搜索）才设一个，并在注释里写为什么。
- **标识符与搜索没有自动大写。** 邮箱、用户名、URL、代码、搜索一律 `autoCapitalize="none"`；邮箱、URL、代码再 `autoCorrect={false}`（base 默认 `"sentences"` 与 `true`，手机端会把 `ada` 变成 `Ada`）。自动填充用 `autoComplete` 说明字段是什么（`email` / `username` / `tel` / `url` / `one-time-code` / `current-password`），不要用 `off` 挡掉正当的自动填充。`apps/website/demos/input.tsx` 的「Autofill and the Return chain」卡是这一条的示范。
- **Return 走一条链。** 一串字段用 `returnKeyType="next"`，`onSubmit` 里 `ref.focus()` 下一个；最后一个用 `done`（收键盘）或 `submit`（提交且留着键盘）。多行提交用 `submitBehavior="submit"`，桌面与触屏的差异由应用判断。没有隐式提交，也不监听全局回车：Enter 提交就挂在最后一个字段的 `onSubmit` 上。
- **错误状态落在控件本身。** 三件套是 `Field invalid` + `FieldError` + 控件自己的 `accessibilityState.invalid`——只画红边不上报状态视为没做完。控件用 `controlAccessibilityState(field, props)`（`lib/field-state`）算这个状态，应用给的 `accessibilityState` 覆盖它（`Input`、`InputGroupInput`、`InputGroupTextarea`、`NumberInput`、`OtpInput`、`Select` / `DatePicker` / `ColorPicker` 的触发件都已经接上；`InputGroup` 的容器另外保留自己的 group 状态）。`AccessibilityState` 没有 `required`，必填只能靠可见标签说明，不要用 `accessibilityLabel` 后缀冒充。
- **弹层的键位归 base。** 复合控件（`Select` / `Combobox` / `Command` / `DatePicker` / `EmojiPicker`）的 Tab / Enter / Escape 与列表内导航由 `nsh/base` 拥有，库不拦 `onKeyDown`；库只负责触发件的标签、描述与 `invalid`。弹层里 base 自建的搜索框、以及 `NumberInput` / `OtpInput` / `RichEditor`，都不接受键盘参数（`autoCorrect`、`keyboardAppearance`）：这是 base 的缺口，本库先在注释与文档页写明，不要在前面加一层自己的输入框去补。

## 测试 id

组件不给自己画的部件起测试 id。部件的 id 从应用给组件的 `testID` 推出：`partTestID(props.testID, "<part>")`（`lib/utils`），即 `<testID>-<part>`，应用没给就没有。嵌套部件接着推（`RadioRing` 的点是 `<testID>-dot`）；命令式 API 在选项里收 `testID`（`toast(…, { testID })`）。文档注释写出部件名，测试按它找。`testID="…"` 字面量与模板字符串由 `boundary.test.ts` 拦下。

## 文案

组件自己说的话——可见文字、`placeholder`、无障碍标签、屏幕阅读器的播报——一律来自 `t("ui.…")`，不在代码里写英文或其他语言的 literal。

- **一处真源。** 键与译文都在 `packages/ui/locales/ui.yml`（`_version: 2`；`en`、`zh`、`zh-Hant`、`ja`、`ko`、`de`、`fr`、`es`）。它以 registry 的 `i18n` 条目分发，装到应用的 `locales/ui.yml`，即 `nsh/i18n` 读的那份。仓里的演示、showcase 与 gallery 由 `bun install` 的 `postinstall`（`scripts/locales.ts`）代替这次安装：能建符号链接就链接，Windows 上复制；装出的文件被 git 忽略，没有第二份可抄。
- **键名是 `ui.<组件>.<要说的东西>`**，`<组件>` 是组件文件 id 的 camelCase（`ui.editor.next`、`ui.colorPicker.channelHue`），没有对应组件文件的段不用；不止一个组件说的同一句话放进 `ui.` 下（`ui.close`、`ui.more`、`ui.noResults`、`ui.copy`、`ui.copied`）。名字说用途，不说英文原文，改英文不用改键。编号成组的东西把号码并入最后一段（`ui.calendar.month1` … `month12`、`ui.calendar.weekday0` … `weekday6`）：键名最多三段，`boundary.test.ts` 按这一点判定。
- **没有复数，也没有 ICU。** 随数量变形的句子不写：要计数就写 `<名词>：%{count}` 这种形状（`ui.editor.matches`），让词不跟着数变。整句放一个键，用 `%{name}` 填词，不把一句话拼成几段。
- **props 优先。** 应用传进来的文字盖过 `t()`：`closeButton: true` 是 `t("ui.close")`，`closeButton: "Dismiss it"` 就是这句。默认值在用到的地方读 `t()`，不存进模块级常量——`t` 读当前语言，存一次就不跟着变。
- **每个键都在每种语言里。** 少一条 `nsh check` 就报，`%{name}` 对不上也报。加键时八种语言一起加；漏了就先补上再提交。
- **只放组件自己说的话。** 演示、showcase、gallery 或用户应用的文案不进 `ui.yml`，哪怕两个应用说同一句；应用放它自己的 `locales/app.yml`，键另起前缀（`shop.…`、`showcase.…`），不用 `ui.`。`scripts/lint/boundary.test.ts` 判定键名、应用的 `ui.yml` 与真源一致、键前缀。

上面的键管文字从哪来，下面管这句字怎么写——演示与文档页的示例同样遵守：

- **句子式大写，菜单元件例外。** 句子式大写（sentence case）是默认写法，按钮、标签、占位符、标题都如此；菜单项照 macOS 用标题大写（Title Case），平台既有的词（`Zoom`、`Maximize`）照平台写。
- **标点按角色定。** 按钮、占位符、标题、导航、提示气泡、空状态标题、单行 toast 结尾不加句号；进行中的动作与还要再开一层输入的控件（选择、更多输入、面板）用 `…`；只有真问题才用 `?`；不用 `!`，句中不用 `;`。
- **按钮先动词后名词。** 上下文已经说清对象时只留动词，不复述标题里的名词；`Done`、`Close`、`Cancel` 照约定写。
- **提示说发生了什么。** 通知与 toast 写实际发生的事，不写 `successfully` 这类副词，不加 `Please`；正文不复述标题；只给一个动作，不给 `OK` / `Got it`。
- **空状态说这里没有什么。** 标题说清缺什么，正文一到两句说为什么、下一步做什么。
- **确认框复用标题的动词。** 标题写成「动词 + 名词」或一个真问题，按钮用标题里的动词（标题 `Delete account`，按钮 `Delete`），取消永远是 `Cancel`。
- **错误先说问题再说怎么办。** 一句话说完，不道歉、不怪用户，不写没主语的 `It`；一个字段只挂一条错误；引用户输入时原样引。
- **提示气泡只有一行。** 不写句末标点，不放链接与按钮。
- **一个动作一个词。** `Create` / `Add` / `Delete` / `Remove` / `Copy` / `Select` 各管各的；中文用「你」不用「您」，「账号」「登录」「退出登录」「时区」「其他」；`Create account` 不写成 Register / Sign up；平台既有的词（macOS 的 `Trash`）照平台写。
- **日期与数字只给词，不给格式。** 月份给两个键：全名（`January`）与日期里的短名（`Sep`），月视图用短名；星期给两个键：表头两字母（`Su`）与读屏用的全名（`Sunday`）。12/24 小时由 `hourCycle` 决定，12 小时制必须带 AM/PM；没有复数（写 `Matches: %{count}`）；千分位与日期的本地化格式归应用；运行时不保证有 `Intl`，所以月份、星期与其它名字都必须是 `ui.yml` 的键。
- **无障碍标签是可执行的动作或名字。** 用句子式大写写动作（`Close the find bar`），不用符号（`✓`），也不写「这是什么」（`Image`、`Sheet`）；播报可以把标题与正文用句号连起来，可见文字不必；`%{name}` 原样插入，不改大小写。

`en` 的这些写法由 `check:ui` 读 `ui.yml` 判定：`!`、句中的 `;`、标签或标题结尾的句号、`successfully` / `Please` / `OK` / `Got it`。

调用 `t("ui.…")` 的组件必须在 `registryDependencies` 里声明 `i18n`：那句话的译文由该条目分发。`registry:build` 会拦下没声明的组件。

## 设备与环境

设备与系统偏好只在读取它的那一层决定，组件不自带平台分支：

- **语言偏好从 `localeSettings()` 来。** 周首 `localeSettings().firstDayOfWeek % 7`（ISO 1..7，周日是 0），`hourCycle` 在 `"h11"` / `"h12"` 时为 `"h12"`，否则 `"h23"`。组件给这两个默认值，显式 prop 仍能覆盖。`timeZone`、`measurementSystem`、`temperatureUnit` 只在该组件显示它时读，不猜。
- **安全区四面都要让。** 贴哪条边就让哪条边：`env(safe-area-inset-top|right|bottom|left)`，纯 `padding*` / `margin*` 写成 `"env(safe-area-inset-*)"` 或 `"calc(env(safe-area-inset-*) + …)"`，Tailwind 写成 `pt-[env(safe-area-inset-top)]`。`env()` 一项只能写一个值，所以左右两侧各写一项（`paddingStart` / `paddingEnd`），或用 `calc` 合成 `paddingHorizontal`。只有拿数值做算术或定位时才读 `safeArea()`，它只有物理四面。
- **状态栏随底面。** 盖住窗口的深色面在 `nsh/base` 的页或 Dialog 上设 `statusBar`：`foreground: "light"` 给深色 scrim 后的对话框与 `MEDIA_GROUND` 底，全屏看图再 `hidden: true` 与 `animated: true`。`Sheet` 没有这个 host prop，需要时由应用放在页里。
- **读屏在场时不自动消失。** 会自己消失的东西先读 `screenReaderEnabled()`：在场就不倒数，等用户关。计时器读 `lifecycle()`，不在 `background` 里跑。
- **线宽随像素密度。** 线宽只从主题的 `stroke.hairline` / `stroke.control` 来（主题按 `1 / pixelRatio()` 落到设备像素，见 [`theme.md`](theme.md)），组件不写 `0.5`、`1` 这类字面量，也不要有自己的发丝常量；确实要一个刻度上没有的线宽，就标 `// fixed: <原因>`（`check:ui` 的 `stroke-width`）。类里画线同样如此：一侧的边经 `strokeWidthClass("top", stroke.hairline)` 写成 `border-t-[0.5px]`，用底色画的横线经 `hairlineSize(stroke.hairline)` 写成 `h-[0.5px]`；Tailwind 的 `border`、`border-b` 固定一点，`border-2`、`h-px` 把点数写进类里，拦在 `check:ui` 的 `stroke-class`。位置要对齐到设备像素时按 `Math.round(x * pixelRatio()) / pixelRatio()`。
- **方向只走逻辑与类。** `start` / `end`、`marginStart` / `marginEnd`、`paddingStart` / `paddingEnd`、`textAlign: "start"`，镜像的图形用 `rtl:` 类（`rtl:-scale-x-100`、`origin-left rtl:origin-right`）。JS 读不到阅读方向，带方向的定位写成 class，不写成 `left: 数值`。
- **代码与数字固定 LTR。** 代码块、diff、终端、OTP、行号这些“数字即内容”的块写 `direction: "ltr"`，不随界面翻转；行号靠哪一侧由外层 `marginStart` 决定。
- **折叠与挖孔只在对被挡住时让。** 铺满窗口的画布（看图、全屏表单、整幅图）读 `reservedRegions()`，把 `division` / `occlusion` 的 bounds 让出来；不铺满的浮层不用读，系统自己的控件会自己让。

## 交互基线

所有交互组件共同遵守的行为规范，与主题无关：主题决定看起来怎样（颜色、圆角、材质、具体时长），基线决定每个组件必须表达什么、什么时候表达。值的来源依次是 NSH 指南、[Tone UI](https://tonenote.chendahuang.com/zh/system) 设计系统、平台 HIG（只作为主题值）。新组件按这一节写，审查按这一节验；现有组件的差距在 #1107 跟踪。

**原则**

- **内容是主角。** 状态反馈克制，同一时刻只有一个视觉焦点；用留白与层次分组，不靠多加边框。
- **一个状态一种画法。** 同一状态在所有组件里经同一个共享辅助、同一个主题角色画出，组件不各写一套。
- **画出来就要上报。** 每个画出的状态同时出现在无障碍状态里（见[外观与覆盖](#外观与覆盖)）。
- **键盘、读屏、触控与指针同样完整。** 只有指针能走通的交互不算做完。
- **主题给值，基线给关系。** 基线只规定次序与比例（退出比进入快、键盘高亮不带动画），具体数值归主题。

### 状态与优先级

交互组件有八个状态。两个状态同时成立时，优先级高的决定底色、边与墨色；优先级低的只保留不冲突的标记（如选中的勾）。

| 优先级 | 状态     | 规则                                                                                              |
| ------ | -------- | ------------------------------------------------------------------------------------------------- |
| 1      | 禁用     | 整体淡出，只用一种写法，并且可以被应用的 `disabled:` class 覆盖；不响应悬停与按下；不显示报错的边 |
| 2      | 加载     | 锁定宽度，内容换成指示器而不改尺寸；不接受再次触发；上报 `busy`                                   |
| 3      | 报错     | 危险色的边加 `FieldError` 文案，并上报 `invalid`；失焦或提交后才出现，输入时不出现                |
| 4      | 按下     | 按 NSH 指南的按压值下沉或缩放；松开比按下慢                                                       |
| 5      | 键盘焦点 | 只在键盘操作时出现（`focus-visible:`），指针按下不出现；与选中同时成立时两者都要看得见            |
| 6      | 选中     | 列表与菜单：灰色是高亮，强调色是选中，不加粗                                                      |
| 7      | 悬停     | 只在有悬停能力的指针设备上出现，触屏点过后不留悬停态                                              |
| 8      | 静息     | 默认外观                                                                                          |

### 同族齐整

- **字段类控件**（`Input`、`Select`、`Combobox`、`NumberInput`、`OtpInput`、`DatePicker` 的触发件……）：同一个 `size` 下高度、圆角、底色、边与阴影逐像素一致。高度只从 `fieldSize` / `controlHeight` 读，不写死。
- **操作按钮**：`Button`、`IconButton` 与弹层触发件同一个 `variant` 共用同一份底色、边与圆角；同一个 `size` 的字段与按钮等高。

### 指针、焦点与触控

- 可点区域至少 44×44：图形本身不放大，用透明的点击区扩出去。
- 光标说明能做什么：可点、可编辑文字、可拖、不可用，各用对应的光标。
- 弹层里的滚动不带动底下的页面；贴边的栏让开安全区（见[设备与环境](#设备与环境)）。

### 硬件键盘与输入法

- 输入法正在选字时，Return 不提交、不执行。
- Esc 一次只关最上面一层。
- ↑↓ 移动列表高亮时不带动画；↵ 执行高亮项。
- 模态层打开时锁住焦点，关闭后把焦点还给打开它的触发件。
- 弹层与复合控件的键位归 `nsh/base`（见[键盘](#键盘)）；本库自建的控件照这几条补齐。

### 层级与弹层

- 用够用的最轻一层：就地调整用 popover（不打断），要保留上下文用 sheet，要用户做决定用 dialog（锁焦点），长时间专注编辑才用全屏。
- 叠放次序只有一份：文档 < 吸顶 < 顶栏 < 底栏 < 模态 < popover / 菜单 < toast < tooltip。从对话框里打开的菜单压在对话框上面。
- toast 不抢焦点。

### 加载与反馈

- **按时长分级。** 150 ms 以内先乐观更新，失败再回滚；150 ms 到 3 s 用锁宽的忙碌态；首次加载用与真实内容等高的骨架；超过 3 s 给出百分比、当前步骤和取消。
- **按范围选位置。** 字段的错误就地显示，改好前一直在；整页的状态用页顶横幅，常驻、可以关；操作结果用 toast，几秒后消失，可以带撤销。
- **按紧急程度播报。** 常规结果用 polite，只有阻断性错误才用 alert。

### 危险操作

分三级，后果越重，确认越重：

1. **可撤销的**：直接执行，并给出撤销。
2. **单项删除**：弹确认框（`AlertDialog`）。按钮用标题里的动词，默认焦点放在取消上。
3. **全局销毁**：要求输入完整名称，或滑动确认。

### 动效与系统偏好

- 退出比进入快，键盘高亮不带动画；同级切换只淡入淡出，层级下钻和返回带一点位移；高频筛选不做动画。
- 减弱动效时不位移、不用弹簧，只保留透明度变化。
- 减弱透明度时材质改为实色；增强对比度时边与焦点环加粗加强。

### 数字

- 负数用真正的减号 `−`（U+2212），空值显示 `—`，会变化的数字用等宽数字。
- 万/亿与 K/M 跟着语言切换；格式化归应用（见[文案](#文案)），组件只负责不把数字截断、不让它撑破布局。

## 外观与覆盖

组件的外观是 class，不是 inline `style`：inline `style` 比所有 class 都强，应用就没法在用的地方改它。所以一个 look 把**底色、边（色与宽）、圆角、文字墨色、字重、透明度**在每个状态里写成 class，用 `lookClasses(style, state?)`（`lib/look.ts`）把一份 `ViewStyle` 拆成 `{ class, rest }`：能说成 class 的进 class（`bg-[…]`、`border-[…]`、`rounded-[…]`、`text-[…]`、`font-[…]`（字重用 `weightClass`）、`opacity-[…]`，值用任意值写法，不新增 token），其余留在 `rest`（调用方要把 `class` 和 `rest` 都用上，`rest` 当 style 用；带状态调用时 `rest` 是该状态的余下部分）。状态下的 class 带 NSH 的状态前缀（`selected:`、`focus-visible:`、`disabled:`……）。带外观的组件都照这样写。部件自己画出选中、当前、展开或忙碌的样式时，同一处同时给出无障碍状态：`stateProps({ selected: … })`（`lib/look`），它写好 `accessibilityState` 与网页的 `aria-*`；值会变的写成函数（`stateProps(() => ({ expanded: ctx.open() }))`），展开的对象每个属性是 getter，所以铺进视图后仍跟着信号走。纯装饰的部件 `stateProps({}, { decorative: true })`，然后去掉 `accessibilityElementsHidden` 之类的重复写法。应用传进来的状态后合并、覆盖组件自己的；反过来要应用优先的地方（如字段的 `disabled`），继续在组件里写 `accessibilityState` 并注释原因。

- **状态 class 也经 `lookClasses` 拼，不手拼字符串**：`color-mix(in srgb, …)`、`oklch(… / …)` 这类值里有空格，`lookClasses` 把它换成 `_` 才是一条能解析的 class；手写的 `` `border-[${color}]` `` 模板串拼出来的 class 是坏的，NSH 静默丢掉它，状态就悄悄没了（选中的勾选框因此丢过主题的 disabled 边）。
- **留在 style 的**：阴影（`shadow-[…]` 不生效）、transform、transition、材质、布局和尺寸，以及 `hoverStyle` / `activeStyle`。NSH 在 class 串被重建时（换主题）不会清掉指针已离开的视图上的 `hover:` / `active:` class，会留下一块高亮，所以这两个状态仍是整份 style。要改它们，用 `hoverStyle` / `activeStyle`，写 `hover:` / `active:` class 压不过它们。
- **每个可覆盖的键在每个状态里都是 class**：状态 class 压不过基础 `style` 里的同名键，`*Style` 属性又压过状态 class。所以组件的 `style` 与 `*Style` 里不放这些键，否则应用的 `selected:bg-…` 会被盖住。
- **一份 look，按状态的种类落到五个地方**：
  - **有 NSH 变体的离散状态**（`checked:`、`selected:`、`disabled:`、`aria-expanded:`……）：用 `lookClasses(style, "checked")` 写成带前缀的 class，和应用写的同状态 class 比先后。承载它的 View 要自己设对应的 `accessibilityState`：状态 class 只看本层，不从父层继承；`nsh/base` 的部件会给它的 indicator 设，自建零件（如 radio 的 ring）要自己设，并对辅助技术隐藏这层装饰。
  - **没有变体的离散状态**（`current`、`readonly`、`required`、`highlighted`……）：在 JS 里只经 `lookStateClass(style, on)` 算成当层的 class，不在调用点散写 `if` 或模板串。
  - **连续值**（进度、展开程度、淡入淡出）：用 `AnimatedValue`（`follow` / `spring`）驱动，class 只写不随值变化的那部分。
  - **另一个元素的几何**（宽度、位置）：读成信号时只经 `lib/measure` 的 `createMeasure()`（`set` 挂在 `onLayout`，按下前要盒子时用 `measure(ref)`），只在值变了时写；只把一次 `onLayout` 交给一个读者的（`toolbar.tsx` 的 `measureItem`、`Tabs` 的 `onWidth`、`Progress` 的 `sweep`）不另包一层。不在每个调用点各量一次。
  - **进场 / 退场**：用 `lib/motion` 的 preset 与 `popupStartingStyle`，不手写起始 style。
- **应用怎么改**：在用的地方写 `class`，后面的 class 压前面的，`<Button class="rounded-none border-2 bg-destructive" />`；分状态用 `selected:`、`disabled:`、`focus-visible:`、`aria-pressed:`、`checked:`、`aria-expanded:`；`style` 最强，压过两者。组件把 `class` 放在自己的 class 之后（`joinClass(look.class, props.class)`），状态 class 也一样；圆角 class 也传给材质层与内容层。选中态的脸若画了材质（`background-image`），`checked:bg-…` 只换底色，纹理仍盖在上面；要整张换掉，连图像一起清掉（`checked:bg-none checked:bg-destructive`）。
- **墨色挂在宿主上，内层 `Text` 不写颜色**：View 上的 `text-*`（含 `selected:text-*` 这类状态 class）会继承给里面的文字，内层 `Text` 的 `style.color` 却压过继承来的颜色。所以 look 的墨色作为 class 放在部件宿主上，应用在组件上写 `text-…` 就能改字色。子部件跟着父部件的状态变时用 `group` 与 `group-selected:`、`group-aria-pressed:`、`group-aria-busy:` 等。
- **状态从 `accessibilityState` 来**：自建 View 设 `accessibilityState` 的 `busy` / `invalid` / `expanded` / `selected` / `checked` / `pressed` / `disabled`，就能被 `aria-busy:`、`aria-invalid:`、`aria-expanded:`、`selected:`、`checked:`、`aria-pressed:`、`disabled:` 选中（只给语义上确实是这个状态的部件设）。`current`、`readonly`、`required`、`highlighted`、方向等没有变体，`data-<name>:` 只有 `nsh/base` 的部件能带（如日历的 `data-range-start:`），这些状态由组件按 JS 换 class。
- **用 `bg-destructive` 这样的主题 class，不写颜色字面量。** 覆盖的行为在 `apps/gallery/tests/button-class.test.tsx`（底色）与 `button-ink.test.tsx`（墨色、字重、展开态）里守着。

应用（演示、showcase、gallery fixture 以外）里不给组件自写样式：选中/开关态、图标与文字墨色、底色、轨道都交给组件（如 `IconButton icon={…}`、`Button` 的字符串标签、`toggleLabel` / `toggleGlyph`）。在用的地方用 `class` / `style` 覆盖组件自己的外观（`Button` 的 `class="bg-destructive"`、`selected:bg-…`）是允许的；从外面画组件内容的一部分（图标墨色、用单独的视图画选中底色）仍然不行。组件给不了的外观先提出来，由组件补上，不在应用里手画。

## 能力缺口

- **`nsh/base` 组件能力不足**（缺 prop、缺事件、行为有 bug）：本库先绕行或在文档注释里写明限制，再把缺口、绕行和最小复现提给用户，讨论要不要向上游提 issue。不自行认定要报上游，也不改 `nsh` / `nsh/base`。
- **自建组件**（`--view`，画在 `nsh` 的 `View` / `Text` 上，`nsh/base` 没有对应控件）：能力由本库补全。用 `nsh` 已有的原语（现有 role、`accessibilityLabel`、`announce()` 等）组合出最接近的行为，在文档注释里写明取舍；不以“`nsh` 没有某个 role”为由向上游要能力。

## 系统控件

普通组件不调用平台系统控件，要系统控件是应用的 opt-in（见 [`ARCHITECTURE.md`](ARCHITECTURE.md#platform-modules)）。`system-*` 组件（`system-switch`、`system-segmented-control`、`system-date-time-picker`）在一个文件里按 `platform.os` 选一次：有系统控件的平台用 `nsh-system-controls`，其余用本库的控件，两边同一套 props、同一个 value 契约。registry item 用 `nshDependencies` 声明 `nsh-system-controls@^0.2`，`shadcn-nsh add` 执行 `nsh add` 写进应用的 `nsh.json`。

写 `system-*` 时：

- 模块级 `const system = platform.os === "ios" || platform.os === "android";`（`system-segmented-control` 只有 iOS），按一次定下，不在渲染里判断。
- 系统分支显式构造 `nsh-system-controls` 的 props，只传它认识的；本库独有的 props（`size`、`children`、各个 `*Class`）只在回退分支生效，文档页写清哪些在系统分支没有作用。
- `packages/ui/index.ts` 不导出它们，根 `nsh.json` 也不列（`catalog` 从 `nshDependencies` 派生这条规则）。`tsconfig.nsh.json` 的 paths 指向 `packages/ui/types/system-controls.d.ts` 让组件能类型检查。替身 `packages/ui/types/nsh-system-controls.tsx` 是产品的一部分：随 `system-*` 条目装到应用的 `lib/ui/nsh-system-controls.tsx`，`nshDependencies` 的 `alias` 让 `targets` 以外的平台读它；本仓库的演示与 gallery 也 alias 到它，和用户的应用一样。

## 演示与窄屏

演示是一个场景，不是变体矩阵。主体放进 `Split`，`inspector` 里放状态（`Panel`）和事件（`Log`）。组件声明的每个 `variant`、`size`、`tone` 以及共享 `Tone` 都要在 `apps/website/demos/<id>.tsx` 里出现（`bun run check:demos`）。场景里放不下时，用 `Segmented` 或 `Chips`。

| 用什么                                  | 是什么                                                 |
| --------------------------------------- | ------------------------------------------------------ |
| `Split`                                 | 主体与检查器：窗口 ≥ 900 并排，否则上下堆叠            |
| `Stage`                                 | 居中一块的宽窗口外框（上限 440）                       |
| `Panel`                                 | 检查器里的一组状态                                     |
| `Log`                                   | 事件日志，最新在上                                     |
| `Segmented`                             | 检查器里的单行选项                                     |
| `Chips`                                 | 选项多到一条轨道放不下时，换行的小块                   |
| `DemoPage` / `DemoSection`（`kit.tsx`） | 页面外框；小控件用 `inline`，整宽控件用 `axis="block"` |

这些适配层都在 `apps/website/demos/stage.tsx`，外观由演示自己的 `apps/website/demos/look.ts` 从 `@shadcn-nsh/theme` 的角色搭出来（页宽、行、卡片、字段的边），`apps/showcase/look.ts` 同理；两者读组件库的公开面（含 `Icon`），不从 `packages/ui/lib/` 取，不进 `packages/ui`，不进 registry。`desktop` / `wide` 表示指针与键盘（文案用 “Click”）；窗口 ≥ 700 才用桌面布局。`ui()` 是演示自己的调色板，角色来自主题 token。

`Log` 的 `grow` 默认在并排时吃掉检查器剩下的高度；页面级的一条日志在窄窗口不伸、在宽窗口跟着长。页面内容高于窗口时滚动。预览框固定为手机 390 × 640、桌面 1024 × 640（列宽不够时只收窄），不随内容伸缩。切换布局会重载 frame（idiom 在启动时定下），主题变化则发给运行中的应用（`apps/website/scripts/player-options.ts`）。

照片在 `photos.ts` 与 `avatar-data.ts`，只供演示。页面先 `Image.prefetch`，全部到位后再画。

演示是会被复制走的样例，组件的写法规则同样适用：提示、悬停、按下与平台属性照上文写。`check:ui` 的 class 规则（状态颜色、禁用淡化与焦点环、动效、颜色）读 `apps/website/demos` 与 `apps/showcase` 两处的演示。

**窄屏。** `bun run check:narrow` 在 320 × 2000 下截每页首帧到 `shots/narrow/<id>.png`，页面右边 16 点必须是空白。写演示时：固定宽度同时写 `maxWidth: "100%"`；行里的文字列写 `flexShrink: 1, minWidth: 0`；一行放不下的块用 `flexWrap: "wrap"` 或 `axis="block"`。占满整屏、自带边距的演示登记在 `scripts/lint/narrow.ts` 的 `FILLS_THE_SCREEN`，并写明理由。

照片类演示（`avatar`、`carousel`、`image-viewer`、`pressable`、`text-view`）用活网络打开，等图片到位再截。

## 文档页

`apps/website/content/docs/components/<id>.md` 的 `##` 按此顺序，除可选节外都要有，不加别的：

| 章节              | 内容                                                                                                                                                                                                                                                  |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `## Installation` | 先一个 `npm` 代码块 `npx shadcn-nsh@latest add <id>`；再一行 `As a TSX module, added once per app — nothing is copied into it:`，一个 `sh` 代码块 `nsh add github:aningdev/shadcn-nsh`，一个 `tsx` 代码块 `import { <Name> } from "shadcn-nsh/<id>";` |
| `## Usage`        | import 和一段最简用法                                                                                                                                                                                                                                 |
| `## Composition`  | 可选。一行 `Use the following composition to build a …:`，再一个 `text` 代码块，用 `├──` / `└──` 画出零件。每个名字都必须是该文件导出的                                                                                                               |
| `## Examples`     | 每个轴一个 `###`，只写代码                                                                                                                                                                                                                            |
| `## API`          | 第一张表的表头是 `\| Part \| Props \| Description \|`。只列外壳自己加的 props，其余指向 `nsh/base`；每部分的 `\| Prop \| Type \| Default \|` 表由代码生成                                                                                             |

`## Examples` 的 `###` 按这个次序：变体（`Variant`、`Tone`）、尺寸（`Size`）、状态（`Disabled`、`Invalid`、`Read-only`、`Loading`）、其余组合、受控（`Controlled`、`Uncontrolled`）。`bun run check:pages` 检查章节、Composition 的引言与树、示例档次和 API 表头，以及每段 `tsx` 里 import 的名字：组件从 `@/components/ui/<id>` 取，`lib/` 模块从 `@/lib/ui/<name>` 取（CLI 把 `packages/ui/lib` 与主题模块装到这里，`@/components/ui/lib/` 是错误路径），名字必须是该模块的导出。

`## API` 的零件表、散文和说明手写。`bun run docs:api` 从 `packages/ui/<id>.tsx` 导出的 `<Part>Props` 生成每个零件自己的 props 表：只取该类型里直接声明的属性签名，`Omit<BaseProps, …>` 和其它引用都不算外壳自己的 prop；本地字面量联合别名在表里展开。默认值和表格里的补充文字来自属性 JSDoc 的 `@default` 与 `@note`，例如 `@default "default"`。生成的表夹在 `<!-- api:<Part> -->` 与 `<!-- /api -->` 之间，位于已有的 `### <Part>` 下；没有该标题时生成器补一个。`bun run check:api` 逐页逐零件比对，`bun run check` 和 CI 都会跑；代码里的类型或注释变了，就先改注释再跑 `bun run docs:api`，`check` 会指出哪一页的哪个零件过期。

对得上某个官方组件时，在 `apps/website/src/lib/official.ts` 登记。分类由 `kinds.ts` 推出，页面不手写。

## 提交前

```sh
bun run check
```

只读门禁；CI 的 `check` job 跑同样的步骤，另按改动跑 gallery、install、narrow、frames。要就地格式化与自动修复时用 `bun run check:fix`。按改动还要补跑的命令见 [`CONTRIBUTING.md`](../CONTRIBUTING.md#pull-requests)。
