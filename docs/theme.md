# 主题

Theme v5 的现行契约。真源是 `packages/theme/themes/<id>/index.ts`：`nsh-gallery` 写出完整的 `base` `ThemeSpec`，`shadcn`、`solid-glass`、`apple`、`material`、`winui` 用 `defineTheme({ extends: base })` 只写差异。`themes/native` 的 `nativeTheme()` 在 `platform.os` 为 `ios` / `macos` 时返回 Apple，`android` 返回 Material，`windows` 返回 WinUI 3，其余返回 NSH Gallery。

`bun run theme:build` 从解析后的 spec 单向导出三样东西。运行时只读 `theme.json` 与 TypeScript spec：

| 产物                       | 用途                                     |
| -------------------------- | ---------------------------------------- |
| `theme.json`               | NSH `setTheme` 与 Tailwind 读的 CSS 变量 |
| `{light,dark}.tokens.json` | W3C DTCG 2025.10 交换文件，运行时不读    |
| `DESIGN.md`                | 随 registry 分发的设计说明，生成，不手改 |

解析后的全表是 [`theme-values.md`](theme-values.md)（`bun run docs:semantics` 生成，不手改）。写一套新主题的轴与检查见 `.agents/skills/theme-designer/SKILL.md`。

## 两层契约

**`theme.json`。** `compileNshTheme()` 只写出这些键。

`cssVars.theme`（9 个，明暗共用）：

| 键                                      | 来源                                              |
| --------------------------------------- | ------------------------------------------------- |
| `font-sans` / `font-mono`               | `tokens.font`，缺省 `system-ui` / `monospace`     |
| `radius`                                | 与 `radius-md` 相同，等于 `tokens.radius.control` |
| `radius-md` / `radius-lg` / `radius-xl` | `control` / `container` / `modal`，单位 px        |
| `scrim` / `media` / `on-media`          | `tokens.fixed`                                    |

`cssVars.light` 与 `cssVars.dark` 各 21 键：`background`、`card`、`popover`、`muted`、`surface`、`foreground`、`muted-foreground`、`faint`、`primary`、`primary-foreground`、`secondary`、`accent`、`brand`、`border`、`line`、`input`、`ring`、`info`、`success`、`warning`、`destructive`。省略 `brand` 时编译成 `var(--primary)`。

**`ThemeSpec`。** 颜色以外的外观都在这里，不进 `theme.json`：

| 字段        | 内容                                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens`    | 上面的调色板，外加 `tintAlpha`、可选的 `tints` 与 `chart`                                                                                         |
| `metrics`   | `pointer` / `touch` 两档的高度、图标、密度、控件 padding、行 inset 与列表上下留白、命中区，以及 `stroke`（发丝与控件线，按密度取整）与字重 / 字距 |
| `elevation` | 每种外观的影子刻度：`sm` / `md` / `lg` / `xl` / `inset`，可选 `edgeSurface` / `edgeAccent`                                                        |
| `surfaces`  | 11 个结构面（`chrome` 是页面旁的窗口框层：侧边栏与它上方的标题栏带，无投影）                                                                      |
| `feedback`  | `hover` / `press` / `selected` / `focus` / `disabled` / `passive`                                                                                 |
| `motion`    | 四档时长、弹簧、入场与主题切换预设                                                                                                                |
| `controls`  | 14 组控件槽                                                                                                                                       |
| `meta`      | 给人读的概述、对比度豁免 `contrastWaivers`、不上格尺寸的 `scaleCitations`                                                                         |

`defineTheme` 的合并顺序：被扩展的主题，然后 L1 `paradigm`（`expandParadigm`，六个轴，不留在解析后的 spec 上），然后这次调用自己的 L2 字段。L2 胜出。材质与 `effect` 整份替换，不能拼出半个 `kind`：合并只有一份实现（`packages/theme/merge-spec.ts` 的 `mergeSpec`），`defineTheme` 与 `expandParadigm` 都走它。稀疏覆写只写差异：与继承值相同的行会被 `check:theme` 拒绝，`tokens.light` / `tokens.dark` 的调色板整份写出，不在此列。

`tokens` 有一条例外：patch 带了 `light` 或 `dark`（换了一套调色板）时，被扩展主题的 `brand`、`tints` 与 `chart` 都不再继承，改用这次 patch 自己的；派生色是按新调色板算的，留旧的会与底色对不上。只改 `font`、`radius` 或 `fixed` 这类不带调色板的 patch 照常继承三者。

组件不读 JSON。颜色用 `colors` / `tints` / `chart`，面用 `surface(role)`，槽用 `control(name)`，都在 JSX 或 getter 里读。`surfaceBody(role)` 是同一个面去掉高度（阴影刻度与 Android elevation）后的填充、边、圆角与材质，材质自带的高光仍在。内联在页面上的 `Command` 这样画；浮起它的对话框或弹出层画完整的 `surface(role)`，阴影只出现一次。

## 颜色、透明度、圆角、字体

颜色只来自角色。组件、`lib` 与演示里不写颜色字面量。带透明度写成 `oklch(L C H / a)`，或 `{ color, alpha }` / `{ tint, alpha }`。`tints.brand|info|success|warning|destructive` 默认由 `tintAlpha` 从对应角色算出；主题可以在 `tokens.tints` 里改成实色（Material 的 tonal container、WinUI 的浅底就是这样）。`chart` 默认是 `[brand, info, success, warning, destructive]` 五色，主题可以整组换掉。

`bun run theme:contrast` 查 WCAG 2.2 对比，每一对带自己的 `required` 档。对子按主题角色命名，不按组件：

- **文字**与它所在的面至少 4.5:1（1.4.3）。图标随所在文字角色一起查，不单列。
- **非文字**至少 3:1（1.4.11）：焦点环 `ring` 对 `background` / `card` / `popover`；画出来的控件边（`controls.field.edge`、`controls.choice.edge`）对 `background` / `card`，但只在控件的填充**不**与所在的面分离（达不到下面的填充分离门槛，或没有填充）时才查。填充已经分离，它就是辨认控件的依据，边不查也不豁免。边为 `"none"` 的纯填充控件不查边。
- **填充分离**：选中或悬停的填充与 `background` / `card` / `popover` 的 OKLCH 亮度差至少 `0.015`，没有豁免。
- **豁免**：平台官方画法低于所在档的对子写在该主题的 `meta.contrastWaivers`（`fg`、`bg`、`source`）。不再失败的豁免或指向不存在的角色都是错误。

圆角三层：控件 `radius-md`，卡片与弹出层 `radius-lg`，对话框 `radius-xl`，且 `control ≤ container ≤ modal`。`tokens.radius.curve` 是 `continuous`（连续曲率）或 `circular`。嵌套的面用 `rounded(outer, inset)` 收成同心圆角。按钮角不单走层圆角：`controls.button.corner` 可以是点数、`"control"` / `"container"`，或 `"full"`（胶囊，`999`）。

线宽两档：`stroke.hairline` 是最细的一条线，`stroke.control` 是控件边。主题写在点（pt）上，运行时再按屏幕密度落到设备像素：点值小于 `1` 就是恰好一个设备像素（`1 / pixelRatio()`），`1` 及以上按 `Math.round(x * pixelRatio()) / pixelRatio()` 取整、最小一个设备像素，`0` 是不画。所以 Apple 的 `0.5` 在 3x 屏上是 1/3 点（一条锐利的线，而不是 1.5 像素的糊线），在 1x 屏上仍是 1 点；NSH Gallery 的 `1` 在哪种密度上都是一条线。控件槽的边宽（`choice.edge.width`、`switch.edge.off` / `on`、`indicator.edge.width`、`rail.edge.width`）与 `insetEdge` / `outerEdge` 的线同样经过这一步；组件只读取整后的值，不自己算。要把位置对齐到设备像素时用同一公式，见 [`component-authoring.md`](component-authoring.md#设备与环境)。

不设平台字阶。七个角色（`caption`、`detail`、`body`、`label`、`title`、`headline`、`display`）的字号与行高是共享的 `SHARED_TYPE_SCALE`（指针 / 触屏各一套）。主题只覆写 `metrics.typography` 的 `fontWeight` 与 `letterSpacing`。字族默认系统字体；要换才写 `tokens.font`。

## 材质与弹簧

一个面可以要原生材质：`"glass"`、`"acrylic"`，或 `MaterialSpec`。`MaterialSpec` 是按 `kind` 分的联合类型，每种 `kind` 只写画它的平台读得到的字段：三者共有 `blur`、`saturate`、`minOpacity`、`specular`；`kind: "glass"` 另有 `glass: "regular" | "clear"` 与 `macos` backdrop（iOS 上画的就是玻璃本身，不另写 iOS 材质）；`kind: "blur"` 另有 `ios` 材质与 `macos` backdrop；`kind: "acrylic"` 只有共有字段（窗口的 backdrop 由配方写）。写错 `kind` 的字段过不了类型检查。并不是每个值都到得了每个后端：

| 值                        | web 与没有原生材质的平台                  | iOS 26+ / macOS 26+ 的原生材质                                                                                                                                                                                                                                                                                                    |
| ------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 填充（`background` 的 α） | 照写，压在 `backdropFilter` 上            | 画在玻璃下面，只有这一层；材质的 veil 再叠上去，所以读到的比 `minOpacity` 高。运行时只写 `backgroundColor`，不另写 `glassTintColor`：iOS 会把两者各叠一次（#632）                                                                                                                                                                 |
| `blur`                    | `backdropFilter` 的半径                   | 只是回退：`glassEffect` 下 NSH 不读它（类型里写明“give a glass view a blur to fall back to”），材质自带模糊                                                                                                                                                                                                                       |
| `saturate`                | `saturate()`，只有这里生效                | 不读，系统材质自带饱和度                                                                                                                                                                                                                                                                                                          |
| `glass: regular \| clear` | 不读，`backdropFilter` 照画，两者像素相同 | 选 `NSGlassEffectView` / `UIGlassEffect` 的样式：`regular` 在 macOS 与 iOS 真机均有背景模糊（iOS 27.2.1 真机实测 `σ ≈ 13–15 pt`；iOS 模拟器不表现实际模糊，见 #634）；`clear` 在 macOS 仍有模糊，但在 iOS 真机上几乎无高斯模糊（`σ ≈ 1.1 pt`）且系统 veil 极浅（~`0.11–0.16`），只宜作照片/媒体上方的透明浮层，不用于正文阅读面板 |
| `ios`                     | 不读                                      | 只有 `kind: "blur"` 写得出：`glass` 画 `glassEffect`，`acrylic` 画窗口 backdrop，两者的 iOS 材质都在类型外                                                                                                                                                                                                                        |
| `macos.backdrop`          | 不读                                      | 写出即画 `NSVisualEffectView`，盖住 `NSGlassEffectView`；要原生 Liquid Glass 的主题不写它                                                                                                                                                                                                                                         |
| `specular`                | `inset 0 1px 0` 发丝线                    | 同左；系统玻璃另有一圈自己的高光，主题关不掉，不在主题值里                                                                                                                                                                                                                                                                        |
| `minOpacity`              | 不强制，只是主题给自己的填充下限          | 同左：填充照写，材质的 veil 不归它管                                                                                                                                                                                                                                                                                              |

材质配方写出的 `windows.backdrop`（`acrylic`）与面上的 `android.elevation` 各只到自己的平台。旧系统与 web 回落到 `backdropFilter`。

面上的着色器是 `effect.kind`：`liquid-glass`、`acrylic-noise`、`specular-rim`、`paper-grain`。

- **光学量**（只有 `liquid-glass` 读）在 `effect.optics`，按物理量命名：`bevel`（斜面宽度，pt）、`bend`（弯折距离，pt）、`profile`（`convex` 或 `linear`）、`dispersion`（占 `bend` 的比例）、`rim`（亮边的 `width`（pt）与按明暗的 `shine`）。省略的字段取内置着色器的值（16pt / 4.5pt / `linear` / 0.7÷4.5 / 16pt / 0.65），所以不写 `optics` 的主题保持原样；`maxSampleOffset` 由 `bend × (1 + dispersion)` 取整得出。
- **圆角**：着色器拿不到视图的圆角（`nsh` 只给 `size` / `time` / `scale`），所以 `SurfaceFrame` 读出画出的圆角，作为 `uniforms.corner` 传给 `liquid-glass`，玻璃的亮边与折射跟着画出来的角走，不按尺寸猜。来源先是 frame 的 `style`（扁平的 `borderRadius`，或四个角各自的值；胶囊是 `CAPSULE_RADIUS`，跨成哨兵 `CAPSULE_CORNER`，由着色器取较短边的一半），其次是 `class` / `classList` 里的 `rounded-*`（`rounded-(--radius-md|lg|xl)`、`rounded-full`、`rounded-[Npx]` 与各角/边前缀；带状态的变体不算静息圆角）。
- **采样**：解析后的效果带 `sample`：`content`（画它的孩子）、`backdrop`（画视图背后）或 `none`（画在孩子下面）。组件按这个值选画法，不看 shader 源码文本。自定义 `wgsl` 用它已经读的图声明 `sample`，缺省随 `kind`。

主题切换是 `motion.presets.themeSwitch`：`none` / `fade` / `dissolve` / `radial-wipe`。

`motion.state|fast|default|slow` 是 `{ duration, easing }`，时长保持 `state ≤ fast ≤ default ≤ slow`。弹簧是 `stiffness` / `damping` / 可选 `mass`，阻尼比 `damping / (2 * sqrt(stiffness * mass))` 落在 `[0.55, 1.5]`。预设可以用 `spring: true` 或 `"snappy" | "smooth" | "bouncy"`。

`feedback` 是交互状态的共享值，不按控件分叉。组件按这些值画，不自行决定深度或蒙色：

- **按下深度**：`press.scale` / `press.compactScale`（`1` 为不缩；紧凑控件读 `compactScale`，但 `scale` 为 `1` 时两档都不缩），外加 `press.translateY` 的纵向位移。
- **指针拉伸**：`press.stretch`（无单位比例，`0` 不变形）与 `press.follow`（pt，`0` 不移动）是鼠标按下拖动时沿指针方向的拉伸与跟随：`travel = follow × d/(d + h)`，`scaleX/Y = scale + stretch × |ux|/|uy| × d/(d + h)`，`d` 是指针到控件中心的距离，`h` 是较短边的一半。松开与取消按 `motion.presets.press` 弹回。触摸、键盘与读屏的按下没有指针位置，只取按下深度与纵向位移。
- **填充与蒙色**：`hover.faceOpacity` / `selected.faceOpacity` 是填充面在指针下与选中时的不透明度；`hover.destructiveTint` / `selected.destructiveTint` / `press.destructiveTint` / `press.tint` 是蒙色浓度。
- **禁用与只读**：`disabled.triggerOpacity` 是自身即触发器的禁用行，`passive.valueOpacity` 是只读数值。
- **焦点环**：主题用 `feedback.focus.style` 选一种环。halo 透明度（30%）与 `double` 环内分隔线宽度（1pt）是环的画法，不在主题值里。

`metrics` 的指针与触屏尺寸在 4px 格子上，触屏不小于对应的指针档。`hit.pointer` 是 `0`，`hit.touch` 至少 `44`。间距取 `4 / 8 / 12 / 16 / 24 / 32`，平台官方的例外写进 `meta.scaleCitations`。`item.inset` 是行的填充相对列表边的缩进，`item.bleed` 是列表首行之上与末行之下的留白：行不缩进的主题（Material、Apple 的触屏档）靠它让首末行避开容器的圆角，其余主题与 `inset` 同值。

**控件高度是同一组刻度。** `metrics.height` 的三档（`controlHeight.sm` / `.md` / `.lg`）是所有控件行的高度：`Button`、`IconButton`、`Toggle`、日历的一格和字段（`Input`、`Select`、`Combobox`、`NumberInput`、`DatePicker`、`ColorFields`、`TimeField`）都取同一档，`default` 是 `md`。所以一行里的按钮、图标按钮和字段等高；`IconButton` 的 `xs` 没有自己的档，取 `sm` 下 4 点。字段不另读 `hit.touch`：触屏上它和按钮一起走该主题的触屏档（NSH、shadcn、Material、WinUI 的 `md` 是 40，Apple 是 44）。

## 控件槽位

14 组，组件按值画一种画法，不按主题名分支。`"full"` 是胶囊；旋钮按下尺寸与静止相同则没有形变，不同则绕中心变大（`expand`）；按下不让旋钮离开原位，桌面端松开时按下态先于新值结束，偏移的旋钮会先回弹再滑走。

面（`face`、`trackOffFace`、`rail.face` 等）可以写 `{ surface: <role> }`，取该层角色的底；轨道、关态开关与选择框的井这样复用 `{ surface: "inset" }`，一个主题改凹槽色只改一处。

| 槽          | 主题通常在这里分叉                                                                                                                                                                                        |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `button`    | 分档圆角、选中底与墨、次要 / 描边的底与边、破坏性的边、面的影子                                                                                                                                           |
| `badge`     | 圆角（`"full"` 或层圆角）；字段内徽章（`field`，组合框的已选值）的圆角、底与边                                                                                                                            |
| `field`     | 底色（静止、悬停、焦点）、静止时铺的表面、四边还是只有底边、焦点画法、选择器触发器静止时的样子                                                                                                            |
| `choice`    | 盒尺寸、圆角、未选底、边宽、勾选后面；选中点读共享的 `indicator`；网格单元（日历的日期）的圆角 `cell`（`"full"`：Apple、Material、WinUI）                                                                 |
| `indicator` | 指示点外围环的静止 / 悬停 / 按下宽度与内描边：单选框选中点、进度点与滑杆手柄内点共用，内点 = 容器 - 2 × 环宽（单选框与进度点从 `choice.size` 取容器，滑杆从 `slider.knob.size`）；内点色只给滑杆（WinUI） |
| `switch`    | 轨道与旋钮的宽高、关时的边；旋钮在指针下（`knob.hover`）与按下时（`knob.pressed`）的尺寸，按下时的不透明度（`knob.pressedOpacity`，Apple 的玻璃旋钮按下变清）；旋钮渐变只给立体的 NSH Gallery             |
| `rail`      | 滑杆与进度条共用的轨道：未填的底、借用的表面阴影、边色与边宽                                                                                                                                              |
| `slider`    | 轨高、带宽、旋钮静止与按下的尺寸、拖动时的不透明度（`knob.pressedOpacity`）；盘内的强调点读 `indicator`（WinUI）                                                                                          |
| `progress`  | 条高；步骤点读 `indicator`                                                                                                                                                                                |
| `spinner`   | 槽的不透明度（`0` 是无槽；Apple、Material、WinUI）                                                                                                                                                        |
| `popup`     | 弹出层圆角                                                                                                                                                                                                |
| `list`      | 行的聚焦高亮、指针悬停色与行边                                                                                                                                                                            |
| `tabs`      | 轨道的面、边、圆角；选中标签字重                                                                                                                                                                          |
| `well`      | 井的边，或 `"none"`                                                                                                                                                                                       |

`button.outline.face` 写 `"none"` 时描边按钮静止为空底、悬停取 `feedback.hover.fill`；给了面（颜色或 `{ surface }`）它就是凸起控件，悬停与按下走 `feedback.hover.surface` / `feedback.press.surface`（WinUI 的标准按钮）。`secondary.edge` 与 `outline.edge` 写 `{ surface }` 时取该面的整条描边，`borderTop` / `borderBottom` 的斜面一并带上。斜面是这一边自己的描边色（`borderTopColor` / `borderBottomColor`），与 `border` 不同的边才写，圆角照常画全；与 `border` 相同或 `transparent` 的边不写。控件的 `shade`（`field.shade`、`button.shade` 等）只借面的阴影，不带这些边。

`field.trigger` 管 select、combobox、日期、颜色与时间这些选择器静止时的样子。`"field"` 是字段自己的井。`"button"` 是标准按钮：面与边直接读 `button.outline.{face,edge}`（不另写一份），悬停与焦点走按钮的 `feedback.hover.surface` 与焦点环；只有正在输入的 combobox 换成字段的底、边与焦点画法。终端不受影响。

每个槽的边是一个 `EdgeSpec`：`{ color, width }`。`switch.edge` 每态各一个宽度（`off` / `on`），`field.edge` 另有 `sides` 与 `bottom`，线宽取 `metrics.stroke.control`，`choice.edge` 另有 `disabled`，`indicator.edge` 是圆点内的那一圈（WinUI 的 glyph 边）。`color: "none"` 是“不画边”，此时 `width` 不读；`switch.edge` 的每态宽度写 `0` 也会在那一态收起描边（Material 与 WinUI 的开启态如此）。`choice.edge.disabled` 省略时沿用启用态的边色，写 `"none"` 则是禁用时无边。解析后的边放在 `edge` 下：`switch.edge.{off,on,color}`、`choice.edge.{width,color,disabledColor}`、`indicator.edge.{width,color}`；取表面阴影的槽（`button`、`choice`、`rail`）解析出的阴影叫 `shadow`，`choice.edge.color` 与 `disabledColor` 为 `null` 时没有边。字段的边按解析后的颜色拼类名，调色板 token 与 `oklch()` 字面量、按明暗写的值都得到有效的边框类。

`field.ground` 是字段静止时的底色，`field.hover.ground` 与 `field.focus.ground` 是指针悬停和键盘焦点在字段里时的底色，`"none"` 沿用静止底色；ghost 字段不换焦点底色。nsh 里视图的 hover 高于 focus-within，所以带外框的字段（`InputGroup`、`NumberInput`、combobox、`ColorFields`）在焦点进来后撤掉悬停（`fieldLook` 的 `hasKeys`）。`field.shade` 是字段静止时取阴影的表面角色，和 `button.shade`、`choice.shade` 一样只取它的 `boxShadow`；底色始终是 `field.ground`，`"none"` 不加阴影。

**加槽的门槛。** 槽是契约里最贵的键：每加一个，六套主题都要有取值（可以沿用缺省），组件按值画的分支也多一路。新槽三条都满足才加：

1. 差异写不成已有层角色或槽上的值（`surface()`、`field`、`choice`、`list`、`popup` 等）。先复用最近的槽：分段控件读 `tabs`，标签式的小块读 `badge`。
2. 差异在某个设计语言里有出处：一份平台规范（HIG、Material、Fluent），或一套真实主题要它，在上面这张表或该主题的 README 里点名。缺省值让不设它的主题画法不变。契约要表达的是设计语言，不只是随库分发的六套主题：第三方主题与以后扩展到别的主题上的取值都算。
3. 是值，不是结构：组件按值画同一种画法，不因槽值换一套布局。

新槽按它服务的层或角色命名，不按组件命名。过不了第 1 条、只属于一个组件的差异，留在该组件的 look 里，从已有的值推出来。门槛只管新键，不回溯已有键：已有键按现行契约为准。

控件组按控件命名（`slider`、`progress`），两件以上控件共用的按角色命名：轨道叫 `rail`，指示点叫 `indicator`。组内的值按角色命名（`face`、`shade`、`edge`、`ink`、`height`），不为某个组件的部位另起一套。

[`theme-values.md`](theme-values.md) 列出五套基准主题（NSH Gallery、shadcn/ui、Apple、Material、WinUI）解析后的值；`solid-glass` 是玻璃示例主题，不在列。平台主题的依据与有意不做的原生差异写在 `themes/apple`、`themes/material`、`themes/winui` 的 README，不在组件里加分支。

## 系统控件

主题不决定控件由谁来画：`Switch`、`Tabs`、`DatePicker`、`TimeField` 在每个平台都画本库的 look，槽值照常作用。系统控件由应用 opt-in [`nsh-system-controls`](https://github.com/longbridge/nsh-system-controls)（见 [`ARCHITECTURE.md`](ARCHITECTURE.md#platform-modules)），它的外观、动效、触感与读屏由系统负责，不读主题。

## 作者工作流

改 `themes/<id>/index.ts`，然后：

```sh
bun run theme:build           # 导出 theme.json、DTCG、DESIGN.md
bun run check:theme           # build --check + lint + contrast + semantics --check
bun run theme:contrast        # 单独跑 WCAG 2 AA 与填充分离
bun run docs:semantics        # 重写 docs/theme-values.md
bun run theme:diff            # 与 origin/main 比解析后的值；--same 不许已有键变
```

只改颜色时，`check:theme`、`theme:diff` 足够。改了尺寸、材质、状态或动效，打开受影响的演示看结果。契约（`schema.ts`、`theme.ts`、`themes/nsh-gallery/index.ts`、导出脚本）或键的增删要先跑 `theme:diff`，再看每一套主题下的演示。`theme:diff` 把每个改动键分成颜色、其余值、契约（键的增删）。
