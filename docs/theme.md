# 主题

Theme v5 的现行契约。真源是 `packages/theme/themes/<id>/index.ts`：`nsh-gallery` 写出完整的 `base` `ThemeSpec`，`shadcn`、`solid-glass`、`apple`、`material`、`winui` 用 `defineTheme({ extends: base })` 只写差异。`themes/native` 的 `nativeTheme()` 在 `platform.os` 为 `ios` / `macos` 时返回 Apple，`android` 返回 Material，`windows` 返回 WinUI 3，其余返回 NSH Gallery。

`bun run theme:build` 单向导出 `theme.json`（NSH `setTheme` 与 Tailwind 读）、W3C DTCG 2025.10 的 `{light,dark}.tokens.json`（交换用，运行时不读）与 `DESIGN.md`（随 registry 分发，生成，不手改）。解析后的全表是 [`theme-values.md`](theme-values.md)（`bun run docs:semantics` 生成，不手改）。写一套新主题的轴与检查见 `.agents/skills/theme-designer/SKILL.md`。

## 两层契约

键集与字段集由 `packages/theme/schema.ts` 定义，`bun run check:theme` 断言。`theme.json` 只有明暗共用的 9 个键（字体、`radius` 与三档 `radius-*`、`scrim` / `media` / `on-media`）与明暗各 21 个颜色角色；颜色以外的外观都在 `ThemeSpec`（`tokens`、`metrics`、`elevation`、`surfaces`、`feedback`、`motion`、`controls`、`meta`），不进 `theme.json`。省略 `brand` 时编译成 `var(--primary)`。

组件不读 JSON。颜色用 `colors` / `tints` / `chart`，面用 `surface(role)`，槽用 `control(name)`，都在 JSX 或 getter 里读。`surfaceBody(role)` 是同一个面去掉高度（阴影刻度与 Android elevation）后的填充、边、圆角与材质，材质自带的高光仍在：内联在页面上的 `Command` 这样画，浮起它的对话框或弹出层画完整的 `surface(role)`，阴影只出现一次。

`defineTheme` 的合并顺序：被扩展的主题，然后 L1 `paradigm`（`expandParadigm` 六个轴，不留在解析后的 spec 上），然后这次调用自己的 L2 字段，L2 胜。合并只有一份实现（`packages/theme/merge-spec.ts` 的 `mergeSpec`）。稀疏覆写只写差异：与继承值相同的行会被 `check:theme` 拒绝，`tokens.light` / `tokens.dark` 的整份调色板不在此列。

`tokens` 有一条例外：patch 带了 `light` 或 `dark` 时，被扩展主题的 `brand`、`tints` 与 `chart` 都不再继承，改用这次 patch 自己的——派生色是按新调色板算的，留旧的会与底色对不上。只改 `font`、`radius` 或 `fixed` 这类不带调色板的 patch 照常继承三者。

## 颜色、透明度、圆角、字体

颜色只来自角色，组件、`lib` 与演示里不写颜色字面量。带透明度写成 `oklch(L C H / a)`，或 `{ color, alpha }` / `{ tint, alpha }`。`tints.*` 默认由 `tintAlpha` 从对应角色算出，主题可以在 `tokens.tints` 里改成实色（Material 的 tonal container、WinUI 的浅底）；`chart` 默认是 `[brand, info, success, warning, destructive]`。对子按主题角色命名，不按组件。

对比度由 `bun run theme:contrast` 断言：文字对所在的面至少 4.5:1（WCAG 1.4.3），非文字至少 3:1（1.4.11），控件边只在填充不与所在的面分离时才查；选中或悬停的填充与 `background` / `card` / `popover` 的 OKLCH 亮度差至少 `0.015`。平台官方画法低于档位的对子写在该主题的 `meta.contrastWaivers`（`fg`、`bg`、`source`），不再失败的豁免或指向不存在的角色都是错误。

圆角三层：控件 `radius-md`，卡片与弹出层 `radius-lg`，对话框 `radius-xl`；`tokens.radius.curve` 是 `continuous`（连续曲率）或 `circular`。嵌套的面用 `rounded(outer, inset)` 收成同心圆角。按钮角不单走层圆角：`controls.button.corner` 可以是点数、`"control"` / `"container"`，或 `"full"`（胶囊）。

线宽两档：`stroke.hairline` 是最细的一条线，`stroke.control` 是控件边。主题写在点（pt）上，运行时按屏幕密度落到设备像素：点值小于 `1` 就是恰好一个设备像素（`1 / pixelRatio()`），`1` 及以上按 `Math.round(x * pixelRatio()) / pixelRatio()` 取整、最小一个设备像素，`0` 是不画。所以 Apple 的 `0.5` 在 3x 屏上是 1/3 点（一条锐利的线，而不是 1.5 像素的糊线），在 1x 屏上仍是 1 点；NSH Gallery 的 `1` 在哪种密度上都是一条线。要把位置对齐到设备像素时用同一公式，见 [`component-authoring.md`](component-authoring.md#设备与环境)。

不设平台字阶。七个角色（`caption`、`detail`、`body`、`label`、`title`、`headline`、`display`）的字号与行高是共享的 `SHARED_TYPE_SCALE`，主题只覆写 `metrics.typography` 的 `fontWeight` 与 `letterSpacing`。字族默认系统字体，要换才写 `tokens.font`。

## 材质与弹簧

一个面可以要原生材质：`"glass"`、`"acrylic"`，或 `MaterialSpec`（`kind: "glass" | "acrylic" | "blur"`，每种只写画它的平台读得到的字段）。并不是每个值都到得了每个后端：

- **填充与模糊。** 填充照写并压在 `backdropFilter` 上；原生玻璃把填充画在玻璃下面，只有这一层，运行时只写 `backgroundColor`，不另写 `glassTintColor`——iOS 会把两者各叠一次（#632）。`blur` 在 `glassEffect` 下只是回退，`saturate` 只在 web 生效，系统材质自带饱和度。
- **`glass: regular | clear`。** `regular` 在 macOS 与 iOS 真机都有背景模糊（iOS 27.2.1 实测 `σ ≈ 13–15 pt`；模拟器不表现，见 #634）；`clear` 在 macOS 仍有模糊，iOS 真机上几乎无高斯模糊（`σ ≈ 1.1 pt`）且系统 veil 极浅（~`0.11–0.16`），只宜作照片/媒体上方的透明浮层，不用于正文阅读面板。
- **`macos.backdrop`。** 写出即画 `NSVisualEffectView`，盖住 `NSGlassEffectView`；要原生 Liquid Glass 的主题不写它，让 `backdropFilter` 回退。`specular` 只是主题自己的发丝高光，`minOpacity` 只是主题给自己的填充下限，系统都不读。配方写出的 `windows.backdrop` 与 `android.elevation` 各只到自己的平台。
- **着色器。** 面上的 `effect.kind` 是 `liquid-glass`、`acrylic-noise`、`specular-rim`、`paper-grain`。`liquid-glass` 的光学量在 `effect.optics`，按物理量命名：`bevel`、`bend`、`profile`、`dispersion`、`rim`；省略时取内置着色器的值，不写 `optics` 的主题保持原样。着色器拿不到视图的圆角（`nsh` 只给 `size` / `time` / `scale`），所以画这个面的 `SurfaceFrame` 从 frame 的 `style` 读出它画出的圆角（扁平的 `borderRadius`、四个角各自的值，或胶囊的哨兵），也读 `class` / `classList` 里的 `rounded-*`（带状态的变体不算静息圆角，`style` 优先），作为 `uniforms.corner` 传给 `liquid-glass`：亮边与折射跟着画出来的角走，不按尺寸猜。解析后的效果带 `sample`（`content` / `backdrop` / `none`），组件按这个值选画法，不看 shader 源码文本。主题切换是 `motion.presets.themeSwitch`：`none` / `fade` / `dissolve` / `radial-wipe`。
- **动效与弹簧。** `motion.state|fast|default|slow` 是 `{ duration, easing }`，时长有序且落在各自的区间；弹簧的阻尼比落在 `[0.55, 1.5]`，预设可以用 `spring: true` 或 `"snappy" | "smooth" | "bouncy"`。这些由 `check:theme` 的不变量断言。
- **`feedback`。** 交互状态的共享值，不按控件分叉：`press.scale` / `press.compactScale` 是按下深度（`1` 为不缩），`press.stretch` / `press.follow` 是鼠标按下拖动时沿指针方向的拉伸与跟随距离；触摸、键盘与读屏的按下没有指针位置，只取按下深度与纵向位移。`hover.faceOpacity` / `selected.faceOpacity` 是填充面在指针下与选中时的不透明度，各 `*Tint` 是蒙色浓度，`disabled.triggerOpacity` 是自身即触发器的禁用行，`passive.valueOpacity` 是只读数值。组件按这些值画，不自行决定深度或蒙色。焦点环的 halo 透明度（30%）与 `double` 环内分隔线宽度（1pt）是环的画法，不在主题值里；主题用 `feedback.focus.style` 选一种环。

`metrics` 的指针与触屏尺寸在 4px 格子上，触屏不小于对应的指针档，间距取 `4 / 8 / 12 / 16 / 24 / 32`（平台官方的例外写进 `meta.scaleCitations`）。`item.inset` 是行的填充相对列表边的缩进，`item.bleed` 是列表首行之上与末行之下的留白：行不缩进的主题（Material、Apple 的触屏档）靠它让首末行避开容器的圆角，其余主题与 `inset` 同值。

`metrics.height` 的三档（`controlHeight.sm` / `.md` / `.lg`）是所有权件行的高度，`default` 是 `md`：一行里的按钮、图标按钮和字段等高；字段不另读 `hit.touch`，触屏上它和按钮一起走该主题的触屏档（`check:ui` 的 `size-height`）。

## 控件槽位

14 组，组件按值画一种画法，不按主题名分支。面的槽（`face`、`trackOffFace`、`rail.face` 等）可以写 `{ surface: <role> }`，取该层角色的底；轨道、关态开关与选择框的井这样复用 `{ surface: "inset" }`，一个主题改凹槽色只改一处。

槽的值是画法而不是结构：`"full"` 是胶囊；旋钮按下尺寸与静止相同则没有形变，不同则绕中心变大，按下不让旋钮离开原位，桌面端松开时按下态先于新值结束。`button.outline.face` 写 `"none"` 时描边按钮静止为空底、悬停取 `feedback.hover.fill`，给了面它就是凸起控件，悬停与按下走 `feedback.hover.surface` / `feedback.press.surface`。`field.trigger` 让选择器静止时读字段自己的井或标准按钮（面与边直接读 `button.outline.{face,edge}`），只有正在输入的 combobox 换成字段的底、边与焦点画法，终端不受影响。

**加槽的门槛。** 槽是契约里最贵的键：每加一个，六套主题都要有取值（可以沿用缺省），组件按值画的分支也多一路。新槽三条都满足才加：

1. 差异写不成已有层角色或槽上的值（`surface()`、`field`、`choice`、`list`、`popup` 等）。先复用最近的槽：分段控件读 `tabs`，标签式的小块读 `badge`。
2. 差异在某个设计语言里有出处：一份平台规范（HIG、Material、Fluent），或一套真实主题要它，在上面的契约或该主题的 README 里点名。缺省值让不设它的主题画法不变。契约要表达的是设计语言，不只是随库分发的六套主题。
3. 是值，不是结构：组件按值画同一种画法，不因槽值换一套布局。

新槽按它服务的层或角色命名，不按组件命名；过不了第 1 条、只属于一个组件的差异留在该组件的 look 里，从已有的值推出来。门槛只管新键，不回溯已有键。控件组按控件命名（`slider`、`progress`），两件以上控件共用的按角色命名（轨道叫 `rail`，指示点叫 `indicator`），组内的值按角色命名（`face`、`shade`、`edge`、`ink`、`height`）。

[`theme-values.md`](theme-values.md) 列出五套基准主题解析后的值；`solid-glass` 是玻璃示例主题，不在列。平台有意不做的原生差异写在 `themes/apple`、`themes/material`、`themes/winui` 的 README，不在组件里加分支。

## 系统控件

主题不决定控件由谁来画：`Switch`、`Tabs`、`DatePicker`、`TimeField` 在每个平台都画本库的 look，槽值照常作用。要 iOS / Android 的系统控件，应用自己加 [`nsh-system-controls`](https://github.com/longbridge/nsh-system-controls)，按 `platform.os` 选它或本库的版本；系统控件的外观、动效、触感与读屏由系统负责，不读主题。

## 作者工作流

改 `themes/<id>/index.ts`，然后：

```sh
bun run theme:build           # 导出 theme.json、DTCG、DESIGN.md
bun run check:theme           # build --check + lint + contrast + semantics --check
bun run theme:contrast        # 单独跑 WCAG 2 AA 与填充分离
bun run docs:semantics        # 重写 docs/theme-values.md
bun run theme:diff            # 与 origin/main 比解析后的值；--same 不许已有键变
```

只改颜色时，`check:theme`、`theme:diff` 足够。改了尺寸、材质、状态或动效，打开受影响的演示看结果。契约（`schema.ts`、`theme.ts`、`themes/nsh-gallery/index.ts`、导出脚本）或键的增删要先跑 `theme:diff`，再看每一套主题下的演示；它把每个改动键分成颜色、其余值、契约（键的增删）。
