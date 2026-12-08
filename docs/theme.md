# 主题

Theme v6 的设计体系与现行契约。核心原则：将**材质（Material）**确立为跨平台第一性光学原语，将 GPU（WGSL）职责正交切分为**空间材质（Spatial Material）**与**时间动效（Temporal Motion）**两条独立轴线，并通过运行时响应式纪元（`epoch`）驱动 5 级无感环境与无障碍回退。

真源是 `packages/theme/themes/<id>/index.ts`：`nsh-gallery` 写出完整的 `base` `ThemeSpec`；`shadcn`、`solid-glass`、`apple`、`material`、`winui` 用 `defineTheme({ extends: base })` 只写差异。`themes/native` 的 `nativeTheme()` 在 `platform.os` 为 `ios` / `macos` 时返回 Apple，`android` 返回 Material，`windows` 返回 WinUI 3，其余返回 NSH Gallery。

`bun run theme:build` 从解析后的 spec 单向导出三样东西。运行时只读 `theme.json` 与 TypeScript spec：

| 产物                       | 用途                                     |
| -------------------------- | ---------------------------------------- |
| `theme.json`               | NSH `setTheme` 与 Tailwind 读的 CSS 变量 |
| `{light,dark}.tokens.json` | W3C DTCG 2025.10 交换文件，运行时不读    |
| `DESIGN.md`                | 随 registry 分发的设计说明，生成，不手改 |

解析后的全表是 [`theme-values.md`](theme-values.md)（`bun run docs:semantics` 生成，不手改）。写一套新主题的轴与检查见 `.agents/skills/theme-designer/SKILL.md`。

## 垂直四层架构

```mermaid
flowchart TB
  subgraph L1 ["L1 范式组合层 · ThemeParadigm（7 个正交语义轴）"]
    direction LR
    P_Elev["elevation（几何高度）\nflat | hairline | soft-shadow"]
    P_Mat["material（基础材质）\nnone | vibrancy | liquid-glass | fluent-acrylic | fluent-mica"]
    P_Rest["shape · stroke · density · feedback · motion"]
  end

  subgraph L2 ["L2 语义规范层 · ThemeSpec（6 大正交域）"]
    direction LR
    S_Tok["tokens\n21 语义色 + 圆角 + 字体"]
    S_Met["metrics & elevation\n双端尺寸刻度 + 投影表"]
    S_Surf["surfaces（11 个结构面）\nfill + FoundationMaterial + texture"]
    S_Ctrl["controls（14 组槽位）\n支持 { surface } 引用材质"]
    S_Mot["feedback & motion\n光影动力学 + 弹簧 + 转场预设"]
  end

  subgraph L3 ["L3 响应式编译层 · Runtime Memo"]
    Epoch["epoch = selectedTheme × colorScheme × pixelRatio × shadersAvailable × reduceMotion"]
    Compiler["compileSurfaceLayer()\n按当前能力档位产出 ViewStyle + platformProps + ShaderUniforms"]
    Epoch --> Compiler
  end

  subgraph L4 ["L4 渲染原语与产物层 · Primitives & Outputs"]
    direction LR
    Out_CSS["theme.json（L0 基线）\nCSS 变量与纯 CSS 兜底"]
    Out_Space["SurfaceFrame\n空间材质与交互透镜唯一渲染器"]
    Out_Time["ThemeTransition\n全屏时间转场唯一渲染器"]
  end

  L1 -- "expandParadigm()" --> L2
  L2 -- "theme:build" --> Out_CSS
  L2 --> L3 --> Out_Space & Out_Time
```

| 层级                | 模块路径                                     | 职责边界                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **L0 基线输出层**   | `theme.json`                                 | 导出 9 个共享变量与明暗各 21 个 OKLCH 语义色角色，供 Tailwind 类名、普通文本/边框及无 GPU 纯 CSS 兜底消费                                                                                                                                                                                                                                                                                                                                           |
| **L1 范式组合层**   | `packages/theme/paradigm.ts`                 | 7 个完全正交的语义创作轴：`elevation`（纯几何投影）、`material`（跨平台基础材质）、`shape`、`stroke`、`density`、`feedback`、`motion`。展开后不留在解析后的 `ThemeSpec` 上                                                                                                                                                                                                                                                                          |
| **L2 语义规范层**   | `packages/theme/schema.ts`                   | 解析后的完整 `ThemeSpec`（`tokens`、`metrics`、`elevation`、`surfaces`、`feedback`、`motion`、`controls`、`meta`）。`SurfaceLayer.material`（预设 ID 如 `"vibrancy/thick"`，或按通道 `preset` / `backdrop` / `tintAlpha` / `sheen` / `grain` / `optics` / `native` 覆写的 `MaterialSpec`）一体化封装光学类型、混色浓度 `tintAlpha`、无 GPU 保底浓度 `fallbackOpacity` 与原生宿主开关；静态非透射肌理（`paper-grain`、`specular-rim`）归入 `texture` |
| **L3 响应式编译层** | `packages/theme/runtime/*`                   | `epoch` 统一订阅 `selectedTheme`、`colorScheme`、`pixelRatio`、`shadersAvailable` 与 `reduceMotion` 五个信号。任一信号变化时整张派生缓存表 O(1) 作废重算，`compileSurfaceLayer` 直接产出对应环境档位的样式与 uniform                                                                                                                                                                                                                                |
| **L4 渲染原语层**   | `packages/ui/lib/surface.tsx` / `motion.tsx` | 空间材质与控件透镜统一经 `<SurfaceFrame>` 渲染，全屏主题切换统一经 `<ThemeTransition>` 渲染；组件层不写 Shader 源码判断与主题 ID 分支                                                                                                                                                                                                                                                                                                               |

## 两层数据契约与稀疏合并

**`theme.json`。** `compileNshTheme()` 只写出以下键：

`cssVars.theme`（9 个，明暗共用）：

| 键                                      | 来源                                              |
| --------------------------------------- | ------------------------------------------------- |
| `font-sans` / `font-mono`               | `tokens.font`，缺省 `system-ui` / `monospace`     |
| `radius`                                | 与 `radius-md` 相同，等于 `tokens.radius.control` |
| `radius-md` / `radius-lg` / `radius-xl` | `control` / `container` / `modal`，单位 px        |
| `scrim` / `media` / `on-media`          | `tokens.fixed`                                    |

`cssVars.light` 与 `cssVars.dark` 各 21 键：`background`、`card`、`popover`、`muted`、`surface`、`foreground`、`muted-foreground`、`faint`、`primary`、`primary-foreground`、`secondary`、`accent`、`brand`、`border`、`line`、`input`、`ring`、`info`、`success`、`warning`、`destructive`。省略 `brand` 时编译成 `var(--primary)`。

**`ThemeSpec`。** 颜色以外的外观都在这里，不进 `theme.json`：

| 字段        | 内容                                                                                                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tokens`    | 上面的调色板，外加 `tintAlpha`、可选的 `tints` 与 `chart`                                                                                                                            |
| `metrics`   | `pointer` / `touch` 两档的高度、图标、密度、控件 padding、行 inset 与列表上下留白、命中区，以及 `stroke`（发丝与控件线，按密度取整）与字重 / 字距                                    |
| `elevation` | 每种外观的影子刻度：`sm` / `md` / `lg` / `xl` / `inset`，可选 `edgeSurface` / `edgeAccent`                                                                                           |
| `surfaces`  | 11 个结构面（`card`、`chrome`、`raised`、`inset`、`plate`、`overlay`、`modal`、`inverse`、`glass`、`accent`、`fill`；`chrome` 是页面旁的窗口框层：侧边栏与它上方的标题栏带，无投影） |
| `feedback`  | `hover` / `press` / `selected` / `focus` / `disabled` / `passive`                                                                                                                    |
| `motion`    | 四档时长、弹簧、入场与主题切换预设                                                                                                                                                   |
| `controls`  | 14 组控件槽                                                                                                                                                                          |
| `meta`      | 给人读的概述、对比度豁免 `contrastWaivers`、不上格尺寸的 `scaleCitations`                                                                                                            |

**合并顺序与稀疏规则。** `defineTheme` 的合并顺序：被扩展的主题，然后 L1 `paradigm`（`expandParadigm` 展开七个正交轴，不留在解析后的 spec 上），然后这次调用自己的 L2 字段，L2 胜出。合并只有一份实现（`packages/theme/merge-spec.ts` 的 `mergeSpec`），`defineTheme` 与 `expandParadigm` 都走它。材质规格、纹理规格、弹簧参数、时序对、`{ color, alpha }`、`{ tint }`、`{ surface }` 均为原子值整份替换，不能拼出半个 `kind`。稀疏覆写只写差异：与继承值相同的行会被 `check:theme` 拒绝，`tokens.light` / `tokens.dark` 的调色板整份写出，不在此列。

`tokens` 有一条例外：patch 带了 `light` 或 `dark`（换了一套调色板）时，被扩展主题的 `brand`、`tints` 与 `chart` 都不再继承，改用这次 patch 自己的；派生色是按新调色板算的，留旧的会与底色对不上。只改 `font`、`radius` 或 `fixed` 这类不带调色板的 patch 照常继承三者。

**运行时读取。** 组件不读 JSON。颜色用 `colors` / `tints` / `chart`，面用 `surface(role)`，槽用 `control(name)`，都在 JSX 或 getter 里读。`surfaceBody(role)` 是同一个面去掉高度（阴影刻度与 Android elevation）后的填充、边、圆角与材质，材质自带的高光仍在。内联在页面上的 `Command` 这样画；浮起它的对话框或弹出层画完整的 `surface(role)`，阴影只出现一次。

## 颜色、对比度、圆角、线宽与刻度

颜色只来自角色。组件、`lib` 与演示里不写颜色字面量。带透明度写成 `oklch(L C H / a)`，或 `{ color, alpha }` / `{ tint, alpha }`。`tints.brand|info|success|warning|destructive` 默认由 `tintAlpha` 从对应角色算出；主题可以在 `tokens.tints` 里改成实色（Material 的 tonal container、WinUI 的浅底就是这样）。`chart` 默认是 `[brand, info, success, warning, destructive]` 五色，主题可以整组换掉。

`bun run theme:contrast` 查 WCAG 2.2 对比，每一对带自己的 `required` 档。对子按主题角色命名，不按组件：

- **文字**与它所在的面至少 `4.5:1`（1.4.3）。图标随所在文字角色一起查，不单列。
- **非文字**至少 `3:1`（1.4.11）：焦点环 `ring` 对 `background` / `card` / `popover`；画出来的控件边（`controls.field.edge`、`controls.choice.edge`）对 `background` / `card`，但只在控件的填充**不**与所在的面分离（达不到下面的填充分离门槛，或没有填充）时才查。填充已经分离，它就是辨认控件的依据，边不查也不豁免。边为 `"none"` 的纯填充控件不查边。
- **填充分离**：选中或悬停的填充与 `background` / `card` / `popover` 的 OKLCH 亮度差至少 `0.015`，没有豁免。
- **豁免**：平台官方画法低于所在档的对子写在该主题的 `meta.contrastWaivers`（`fg`、`bg`、`source`）。不再失败的豁免或指向不存在的角色都是错误。

圆角三层：控件 `radius-md`，卡片与弹出层 `radius-lg`，对话框 `radius-xl`，且 `control ≤ container ≤ modal`。`tokens.radius.curve` 是 `continuous`（连续曲率）或 `circular`。嵌套的面用 `rounded(outer, inset)` 收成同心圆角。按钮角不单走层圆角：`controls.button.corner` 可以是点数、`"control"` / `"container"`，或 `"full"`（胶囊，`999`）。

线宽两档：`stroke.hairline` 是最细的一条线，`stroke.control` 是控件边。主题写在点（pt）上，运行时再按屏幕密度落到设备像素：点值小于 `1` 就是恰好一个设备像素（`1 / pixelRatio()`），`1` 及以上按 `Math.round(x * pixelRatio()) / pixelRatio()` 取整、最小一个设备像素，`0` 是不画。所以 Apple 的 `0.5` 在 3x 屏上是 1/3 点（一条锐利的线，而不是 1.5 像素的糊线），在 1x 屏上仍是 1 点；NSH Gallery 的 `1` 在哪种密度上都是一条线。控件槽的边宽（`choice.edge.width`、`switch.edge.off` / `on`、`indicator.edge.width`、`rail.edge.width`）与 `insetEdge` / `outerEdge` 的线同样经过这一步；组件只读取整后的值，不自己算。要把位置对齐到设备像素时用同一公式，见 [`component-authoring.md`](component-authoring.md#设备与环境)。

不设平台字阶。七个角色（`caption`、`detail`、`body`、`label`、`title`、`headline`、`display`）的字号与行高是共享的 `SHARED_TYPE_SCALE`（指针 / 触屏各一套）。主题只覆写 `metrics.typography` 的 `fontWeight` 与 `letterSpacing`。字族默认系统字体；要换才写 `tokens.font`。

`metrics` 的指针与触屏尺寸在 4px 格子上，触屏不小于对应的指针档。`hit.pointer` 是 `0`，`hit.touch` 至少 `44`。间距取 `4 / 8 / 12 / 16 / 24 / 32`，平台官方的例外写进 `meta.scaleCitations`。`item.inset` 是行的填充相对列表边的缩进，`item.bleed` 是列表首行之上与末行之下的留白：行不缩进的主题（Material、Apple 的触屏档）靠它让首末行避开容器的圆角，其余主题与 `inset` 同值。

**控件高度是同一组刻度。** `metrics.height` 的三档（`controlHeight.sm` / `.md` / `.lg`）是所有控件行的高度：`Button`、`IconButton`、`Toggle`、日历的一格和字段（`Input`、`Select`、`Combobox`、`NumberInput`、`DatePicker`、`ColorFields`、`TimeField`）都取同一档，`default` 是 `md`。所以一行里的按钮、图标按钮和字段等高；`IconButton` 的 `xs` 没有自己的档，取 `sm` 下 4 点。字段不另读 `hit.touch`：触屏上它和按钮一起走该主题的触屏档（NSH、shadcn、Material、WinUI 的 `md` 是 40，Apple 是 44）。

## 基础材质体系与 CSS / GPU 混合管线

Theme v6 将**苹果亚克力（`vibrancy`）**、**苹果液态玻璃（`liquid-glass`）**、**Fluent 2 亚克力（`fluent-acrylic`）**与 **Fluent 2 云母（`fluent-mica`）**确立为跨平台通用基础材质原语，在任意主题下均可独立按 `SurfaceRole` 组合或经 L1 `paradigm.material` 整体启用。

### CSS 与 GPU 的四条物理分界公理

NSH 原生 `ViewStyle` 已具备硬件合成的 `backgroundColor`、`backgroundImage`（渐变）、`boxShadow`（多层及 `inset`）、`borderCurve: "continuous"` 与 `backdropFilter`。凡是 `ViewStyle` 能等价表达的视觉特征一律留在 CSS 层（零离屏拷贝、零编译开销）；仅当触及以下四条 CSS 数学天花板之一时，才交由 WGSL 着色器处理，并在同一材质内采用**CSS + GPU 混合分工**：

```mermaid
flowchart LR
  Ask["材质光学特征"] --> Q1{"1. 需要扭曲背景像素坐标?\n(折射 / 放大 / 差动磨砂)"}
  Q1 -- "是" --> GPU_Back["GPU · sample_backdrop\n(仅 liquid-glass 需要)"]
  Q1 -- "否" --> Q2{"2. 需要圆角 SDF 法线光影\n或物理像素噪声 / 防色带?"}
  Q2 -- "是" --> GPU_None["GPU · sample: none\n(不截背景，挂载只画 1 帧，静止 0 开销)"]
  Q2 -- "否" --> CSS_Only["纯 CSS / ViewStyle\n(外投影 / 均匀高斯模糊 / 实色与渐变)"]
```

| 判定维度                         | CSS（`ViewStyle`）承担部分                                                                              | 必须引入 GPU（WGSL）的边界                                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. 像素坐标映射**              | 恒等映射与均匀高斯模糊 `backdropFilter: blur(σ)`（双趟可分离高斯，无摩尔纹）                            | **非均匀空间扭曲** `sample_backdrop(uv + Δ)`：凸透镜边缘拉扯（`bezel` / `radial`）、中心缩放（`zoom`）、中心清透而边缘磨砂（`frostEdge`）                           |
| **2. 光谱与局部非线性曲线**      | 同位置线性调色：`saturate()`、OKLCH 半透明 `tint` 混色                                                  | **多通道异位采样与局部幂函数**：7-tap 红蓝分离色散、按压落点局部透光提亮 `L^(1/(1+glow))`                                                                           |
| **3. 几何距离场（SDF）体积光影** | **所有外投影（Drop Shadow）100% 走 CSS `boxShadow`**（禁止扩大 `maxSampleOffset` 在着色器内画框外阴影） | **框内圆角贴合光影**：沿 `uniforms.corner` 四角曲率连续变化的 1px 镜面内缘高光、凸面法线内凹暗部（`inner`）、对角菲涅尔回光（`fresnel`）与底缘暖色焦散（`caustic`） |
| **4. 高频程序化信号与防色带**    | 平滑实体色与大跨度渐变底                                                                                | **物理像素级高频噪声与防色带抖动（Dithering）**：随 `nsh.scale` 对齐的整数哈希颗粒噪点、双频纸张纤维、以及消除 8-bit 极浅色晕阶梯条纹的 `±0.5/255` 微抖动           |

**零空转铁律。** 所有空间材质与肌理着色器均**不读取 `nsh.time`**：

- `sample: "none"` 着色器挂载时渲染 1 帧并由平台缓存，日常滚动与静止期间 **0 GPU 重绘**。
- `sample: "backdrop"` 着色器静止时渲染 1 帧即停，仅在背后内容滚动、尺寸变化或交互 `AnimatedValue` 驱动时按屏幕帧率重绘。

### 四大跨平台基础材质规格

| 基础材质 ID                                 | 子档位（`variant`）                                                                                | 适用语义表面                                                                 | CSS（`ViewStyle`）承担部分                                                                                                 | GPU（WGSL）承担部分                                                                                                                                                                                                   | 采样模式                    |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| **`vibrancy`**<br>（苹果亚克力）            | `ultraThin` · `thin` · `regular` · `thick` · `chrome`                                              | `chrome`、`overlay`、`modal`、`inverse`、`card`                              | `backdropFilter: blur() saturate(190%)`、语义半透明混底、外投影 `boxShadow`                                                | 沿 `uniforms.corner` 四角连续贴合的 1 设备像素镜面内缘高光环 + 极微防色带颗粒（`0.012`）；可选开启 `backdrop` 亮度收敛钳制档                                                                                          | 默认 `none`<br>（单帧缓存） |
| **`liquid-glass`**<br>（苹果液态玻璃）      | `clear`（清透透镜）<br>`regular`（磨砂面板）；染色正交归口 `SurfaceLayer.background` + `tintAlpha` | `glass`、`raised`、`plate`、`overlay` / `modal`（仅 `regular` 档）及控件透镜 | **仅外投影 `boxShadow`** 与圆角几何约束；GPU 激活时外层不涂抹遮挡背景的实色底，语义底色与 `tintAlpha` 传入 `uniforms.tint` | 平滑圆角折射场 `field` + 凸面高度场 `height` + `bezel`/`radial` 双折射 + 7-tap 色散 + 差动磨砂 + Vibrancy 饱和度矩阵 + `inner` 三段体积暗部 + 菲涅尔主亮边/回光 + `caustic` 暖焦散 + `pressLight`/`clearMix` 交互通道 | `backdrop`                  |
| **`fluent-acrylic`**<br>（Fluent 2 亚克力） | `thin` · `regular`                                                                                 | `overlay`、`modal`、`inverse`、`glass`                                       | `backdropFilter: blur(30px) saturate(125%)`、高混色底、`inset 0 1px 0` 顶线、外投影 `boxShadow`                            | 随 `nsh.scale` 对齐的物理像素级单色高频磨砂颗粒噪点（`acrylic-noise`）                                                                                                                                                | `none`<br>（单帧缓存）      |
| **`fluent-mica`**<br>（Fluent 2 云母）      | `base` · `alt`                                                                                     | `chrome`、页面长驻基底                                                       | 语义基底色与发丝分隔线 `borderColor`（**严禁使用 `backdropFilter`**，绝不透射窗口内滚动内容）                              | 从主题 `brand` / `primary` 派生的超大尺度非对称柔和环境色晕 + 消除 8-bit 阶梯色带的 `±0.5/255` 微抖动（无 GPU 回退双层 CSS `radial-gradient`）                                                                        | `none`<br>（单帧缓存）      |

**`liquid-glass` 光学与圆角参数（`optics`）。** 按物理量命名，缺省取内置常量：

- `mode`: `"bezel"`（凸透镜斜面拉扯）或 `"radial"`（向心拉扯 `(1 - d / band)^curve`）。
- `bevel`（斜面宽度，pt，默认 `16`）、`bend`（边缘拉扯距离，pt，默认 `4.5`）、`profile`（`"convex"` | `"linear"`，默认 `"convex"`）、`zoom`（中心放大倍率，默认 `1`）、`dispersion`（7-tap 色散占 `bend` 比例，色散偏移 `< 0.2px` 时自动短路为单次采样）、`frost` / `frostEdge`（中心与边缘磨砂度）、`inner` / `fresnel` / `caustic`（体积内阴影、菲涅尔回光与底缘暖焦散强度）、`rim: { width, shine: { light, dark } }`（亮边宽度与明暗峰值）。
- `maxSampleOffset` 由 `Math.ceil(bend * (1 + dispersion))` 得出，不再包含外投影区域。
- 着色器拿不到视图的圆角（`nsh` 只提供 `size` / `time` / `scale`），因此 `<SurfaceFrame>` 从 frame 的 `style` 以及 `class` / `classList` 中的静态 `rounded-*`（含 `rounded-(--radius-md|lg|xl)`、`rounded-full`、`rounded-[Npx]` 与各角/边前缀；带状态的变体不算静息圆角，`style` 优先）解析出四角半径，胶囊 `CAPSULE_RADIUS` 映射为哨兵 `CAPSULE_CORNER`，作为 `uniforms.corner` 传入；`liquid-glass` 据此构建平滑折射场 `field`（当 `bevel > corner` 时平滑旋转法线，消除 45° 对角折痕）。

**静态肌理（`SurfaceLayer.texture`）。** 不透射背景的表面纹理（`paper-grain`、`specular-rim`）作为独立字段，以 `sample: "none"` 在宿主实色背景之上、子内容之下绘制单帧纹理，不再与透射材质共用 `effect` 字段。

### 双轨可读性守恒与层叠防眩晕规范

1. **双轨不透明度守恒（`tintAlpha` 与 `fallbackOpacity` 分离）**：
   - `tintAlpha` 仅用于 GPU 材质激活时的内部光学混色。
   - `fallbackOpacity` 为无 GPU 或无模糊环境下的保底实色不透明度，**强制 `≥ 0.75`**。`bun run theme:contrast` 同时以 `fallbackOpacity` 合成底色校验全部文字（`≥ 4.5:1`）与控件边界（`≥ 3:1`），确保极端环境下绝不透底糊字。
   - 阅读承载面（`card`、`overlay`、`modal`、`inverse`）挂载透射材质时，必须选用 `vibrancy`、`fluent-acrylic` 或 `liquid-glass` 的 `regular` 磨砂档，禁止使用零模糊低透的 `clear` 档；`clear` 档仅限 `glass` 装饰层、媒体上方悬浮条与交互控件透镜。
2. **禁止嵌套背景折射（No Nested Backdrop Sampling）**：
   - `chrome` 使用漫射 `vibrancy` 或零穿透 `fluent-mica`；浮层（`overlay`、`modal`、`inverse`）使用单层透射材质；位于透射浮层内部的凹槽（`inset`）与列表行仅使用半透明色晕，禁止再次触发 `sample_backdrop` 产生双重折射伪影。

## 环境能力与减弱动态（5 级回退状态机）

**核心无障碍公理。** `reduceMotion()` 旨在消除前庭眩晕诱因（时间轴位移缩放、滚动时的边缘折射扭曲流动），**绝不剥夺静态光学材质、磨砂遮蔽与圆角高光**。运行时将硬件能力与无障碍偏好解耦为 5 级确定性回退，由 `compileSurfaceLayer()` 依据 `epoch` 状态统一输出，组件层无需分支判断：

```mermaid
flowchart TD
  Start["surface(role) 编译请求"] --> CheckTUI{"1. terminal === true?"}
  CheckTUI -- "是" --> T5["Tier 5 · 字符终端档\n无模糊 / 无圆角 / 无 Shader\n1 Cell 边框 + 终端实色"]
  CheckTUI -- "否" --> CheckNative{"2. material.native === true\n且命中目标原生 OS?"}
  CheckNative -- "是" --> T4["Tier 4 · 原生合成器档\niOS/macOS 原生玻璃或视觉材质\nWin11 原生 Backdrop"]
  CheckNative -- "否" --> CheckGPU{"3. shadersAvailable() === true?"}

  CheckGPU -- "否（无 GPU / WebGL2 不可用）" --> T3["Tier 3 · CSS 安全保底档\neffect = null（退化为普通 View）\nbackdropFilter + fallbackOpacity (>=0.75)\n+ inset 高光边（Mica 退化为 CSS 径向渐变）"]

  CheckGPU -- "是" --> CheckRM{"4. reduceMotion() === true?"}
  CheckRM -- "是" --> T2["Tier 2 · GPU 静态光学档\n保留 WGSL 材质着色器：\n• vibrancy / fluent-acrylic / fluent-mica：100% 保留\n• liquid-glass：bend=0, dispersion=0, zoom=1（去视差保留磨砂体积边）\n• 动效：关弹簧、关拉伸、转场 0ms 瞬切"]
  CheckRM -- "否" --> T1["Tier 1 · GPU 完整光学档\nWGSL 全光学栈（折射 + 7-tap 色散 + 体积光影）\n+ 弹簧物理 + 体积守恒拉伸 + AnimatedValue 交互通道"]
```

### 5 级回退行为对照

| 环境档位                        | 触发条件                            | `vibrancy` / `fluent-acrylic` / `fluent-mica`                                                                                                     | `liquid-glass`                                                                                                                              | 动效与主题转场                                                                          |
| ------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Tier 1 · 完整 GPU 档**        | `shadersAvailable && !reduceMotion` | 全量 CSS 模糊 + GPU 单帧高光/噪点/云母色晕                                                                                                        | 全量光学：平滑折射场 + 7-tap 色散 + 差动磨砂 + 体积暗部 + 菲涅尔边 + 焦散 + `pressLight`/`clearMix`                                         | 弹簧物理 + 体积守恒果冻拉伸 + WGSL 主题转场                                             |
| **Tier 2 · 减弱动态静态光学档** | `shadersAvailable && reduceMotion`  | **100% 原样保留**（本身无几何视差流动）                                                                                                           | **收敛视差、保留质感**：编译期将 `bend=0`、`dispersion=0`、`zoom=1`，消除滚动折射流动感；**完整保留磨砂、Vibrancy、体积内阴影与菲涅尔亮边** | 弹簧变瞬时；拉伸与 `fromBlur` 归零；`pressLight` 无缓动瞬切；`ThemeTransition` 0ms 瞬切 |
| **Tier 3 · CSS 安全保底档**     | `!shadersAvailable`                 | `effect = null`，退化为纯 `<View>`：`backdropFilter` + `fallbackOpacity (≥0.75)` + `inset` 高光（`fluent-mica` 退化为双层 CSS `radial-gradient`） | `effect = null`，退化为纯 `<View>`：`backdropFilter` + `fallbackOpacity (≥0.75)` + `inset` 亮边，确保无模糊环境仍满足 4.5:1 可读            | CSS transition 正常执行（叠加 `reduceMotion` 则瞬切）；转场回退 cross-fade              |
| **Tier 4 · 原生宿主合成器档**   | 显式 `native: true` 且命中平台      | 挂载 `macos.backdrop` / `ios.backdropMaterial` / `windows.backdrop`                                                                               | 挂载 iOS 26 / macOS 26 `glassEffect`（关闭重叠的自定义高光）                                                                                | 随系统偏好与 `reduceMotion`                                                             |
| **Tier 5 · 字符终端档**         | `platform.idiom === "terminal"`     | `1 Cell` 字符边框 + 终端调色板实色填充                                                                                                            | `1 Cell` 字符边框 + 终端调色板实色填充                                                                                                      | 全部瞬切，无过渡                                                                        |

**原生宿主后端（Tier 4）可达性与实测约束。** 当面显式委托原生材质（`native: true`）或处于旧系统回退路径时，平台属性到达规则如下：

- **填充只写 `backgroundColor`**：原生 `glassEffect` 下仅设置 `backgroundColor`（画在玻璃下方），不另写 `glassTintColor`（iOS 会将两者各叠一次）。
- **iOS 26+ / macOS 26+ `glass` 样式差异**：`regular` 在 macOS 与 iOS 真机均有真实背景模糊（iOS 真机实测 `σ ≈ 13–15 pt`；iOS 模拟器不表现实际模糊）；`clear` 在 macOS 仍有模糊，但在 iOS 真机上几乎无高斯模糊（`σ ≈ 1.1 pt`）且系统 veil 极浅（`~0.11–0.16`），只宜作照片/媒体上方的透明浮层，不用于正文阅读面板。
- **`macos.backdrop` 优先级**：写出 `macos.backdrop` 即绘制 `NSVisualEffectView` 并盖住 `NSGlassEffectView`；需要原生 Liquid Glass 的层不能同时声明 `macos.backdrop`。
- **窗口级 Backdrop**：Windows 11 系统级 Mica 属于应用壳（`<Window backdrop="window" | "sidebar">`），不作为 `SurfaceMaterial.kind`；组件层 `fluent-mica` 跨平台负责面级云母表现。

## 材质 × 动效协同与交互反馈

材质不仅决定静态光学，也约束受力形变、光影响应与出入场节奏。Theme v6 将基础时序、物理弹簧与 5 项「材质 × 动效」配套机制纳入同一契约：

**时序与弹簧约束。** `motion.state|fast|default|slow` 是 `{ duration, easing }`，时长满足 `state ≤ fast ≤ default ≤ slow`。弹簧由 `stiffness`、`damping` 与可选 `mass` 定义，阻尼比 `ζ = damping / (2 * sqrt(stiffness * mass))` 落在 `[0.55, 1.5]`；预设支持 `spring: true` 或 `"snappy" | "smooth" | "bouncy"`。主题切换预设 `motion.presets.themeSwitch` 为 `none` / `fade` / `dissolve` / `radial-wipe`。

**共享交互反馈。** `feedback` 为跨控件共享值，不按控件分叉：`hover.faceOpacity` / `selected.faceOpacity` 为填充面悬停与选中不透明度；`hover.destructiveTint` / `selected.destructiveTint` / `press.destructiveTint` / `press.tint` 为裸控件蒙色浓度；`disabled.triggerOpacity` 为触发器禁用行透明度；`passive.valueOpacity` 为只读数值透明度；`feedback.focus.style` 选择焦点环形态（`halo` / `outline` / `double`；halo 30% 透明度与 double 内分隔线 1pt 属环画法，不进主题值）。

在此基础上，Theme v6 引入 5 项材质动效协同机制：

1. **光影动力学（Photodynamics）**：
   - **按压内发光（`feedback.press.light`）**：驱动 WGSL `uniforms.pressLight`，由原生 `AnimatedValue` 在按下落点注入局部亮度幂函数提亮 `L^(1/(1+glow))`（暗底不发灰、亮底不溢出），松手按弹簧阻尼回落；滑块或分段指示器落位时可触发短促落位光脉冲。
   - **动态融化清透（`uniforms.clearMix`）**：玻璃旋钮（`Switch` / `Slider`）按下或拖拽时，通过 `AnimatedValue` 将着色器的磨砂度 `frost` 平滑过渡向 `0`（清透高折射态），**保留 100% 锐利的菲涅尔亮边与阴影**，取代直接降低整个视图 CSS `opacity` 导致的高光发灰问题。
2. **体积守恒力学形变（Volume-Preserving Kinematics）**：
   - `feedback.press.scale` / `press.compactScale` 合法区间为 **`[0.85, 1.10]`**：既支持传统控件下沉（`< 1`）与刚体（`= 1`），也支持液态玻璃按钮/旋钮受压微鼓（`> 1`）。`press.scale === 1` 时紧凑档亦不缩放。
   - `press.stretch` / `press.follow` 驱动鼠标拖拽拉伸与指针跟随（`travel = follow × d / (d + h)`，`d` 为指针到中心距离，`h` 为较短边之半）；沿拖拽轴伸长 `1 + s` 时，**正交轴按体积/面积守恒 `1 / sqrt(1 + s)` 微收腰**，内部文字与图标经 `inverseX/Y` 反向抵消保持端正；松手按 `motion.presets.press` 弹回。触屏、键盘与读屏无指针位置，只取 `scale` 与 `translateY`。
3. **非对称出入场与雾化对焦编排（Material Choreography）**：
   - `motion.presets.{popoverEnter, dialogEnter}` 支持可选 `fromBlur?: number`（经 NSH `filter: blur()` 硬件过渡，使玻璃浮层呈现从微雾失焦凝结对焦的入场质感；扁平主题缺省为 `0`）。
   - **非对称时序**：入场可采用主题配置的弹性曲线（如 `bouncy` / `smooth`），退场自动提速约 25% 且强制临界阻尼无过冲。`DialogContent` 消费 `dialogEnter`（并支持可选 `transitionShader`）。
4. **控件内容交替微过渡（Optical Content Swap）**：
   - 玻璃载体上的图标、加载态（`busy`）与短状态标签交替时，随 `motion.fast` 执行微失焦交叉淡入，与表面光学融为一体。
5. **L1 材质与物理性格的默认联动**：
   - `expandParadigm` 中，指定 `paradigm.material` 会自动铺设物理自洽的默认力学与反馈包（显式声明的 `paradigm.motion` / `feedback` 或 L2 字段优先胜出）：

| `paradigm.material`                      | 默认弹簧阻尼比（`ζ`）                   | 默认按压形变与光学反馈                               | 默认浮层入场特征                           |
| ---------------------------------------- | --------------------------------------- | ---------------------------------------------------- | ------------------------------------------ |
| **`liquid-glass`**                       | 欠阻尼弹性水滴（`ζ ≈ 0.72`）            | 体积守恒拉伸 + `press.light` 内发光 + 旋钮拖拽化清透 | `fromScale: 0.94` + `fromBlur: 4` 凝结对焦 |
| **`vibrancy`**                           | 近临界顺滑阻尼（`ζ ≈ 0.92`）            | 微沉 `scale: 0.97` + 柔和前景洗色                    | `fromScale: 0.96` + `smooth` 弹簧          |
| **`fluent-acrylic`** / **`fluent-mica`** | 严格临界阻尼（`ζ ≥ 1.0`，`decelerate`） | 刚体 `scale: 1.0`，纯表面明度与高光边切换            | `fromScale: 0.98`, `fromY: -6` 无过冲落位  |
| **`none`**                               | 短时缓动（`out-cubic`）                 | 经典微沉或纯色切换，零拉伸、零内发光                 | 纯 `opacity + scale`                       |

**工程与无障碍边界。** 为保障 Copy-into-app 封装性与原生焦点/读屏树完整，基础组件库不引入跨独立组件的全局距离场粘连融化（Metaball Cohesion），也不引入破坏 `nsh/base` 窗口外定位与移动端 Sheet 降级的弹层拉丝断颈（Gooey Neck）。

## 组件引入、三级寻址与控件槽位

材质只在 `surfaces.<role>` 上定义，组件通过语义角色与 `FaceExpr` 消费材质，不在组件 Props 上暴露具体材质名（不写 `<Button material="...">`）。

```mermaid
flowchart LR
  M["基础材质原语\nvibrancy · liquid-glass\nfluent-acrylic · fluent-mica"]
  S["11 个语义表面\nsurfaces.&lt;role&gt;\n（唯一挂载材质之处）"]
  F["控件面表达式 FaceExpr\nColorExpr | { surface: &lt;role&gt; }\n（resolveFaceExpr 完整保留 effect）"]
  U1["容器组件 & ThemedSurface\n通过 SurfaceFrame 绘制 surface(role)"]
  U2["Button / Slider / Switch / Tabs\n读取 control() 解析出的 Face"]

  M -- "主题定义" --> S
  S --> U1
  S -- "{ surface: 'glass' | 'plate' | 'raised' }" --> F --> U2
```

### 三类组件宿主落地边界

受限于 `nsh/base` 对部分内部部件仅暴露 `ViewStyle` 而非子 JSX 插槽（本库不修改 `nsh/base`），组件按宿主能力分为三类落地：

| 组件宿主类别              | 涵盖组件                                                                                                                                                                | 渲染与材质通路                                                                                                                                                   | CSS 光学 |     WGSL 着色器      |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------: | :------------------: |
| **1. 自有视图容器**       | `Card`、`DialogContent`、`SheetContent`、`PopoverContent`、`HoverCard`、`Command`、`Toast`、`Tooltip`、`SplitView`（`chrome` 侧栏）、`Carousel` 悬浮钮、`ThemedSurface` | 容器节点统一通过 `<SurfaceFrame look={surface(role)}>` 渲染（无 `effect` 时退化为普通 `<View>`，零额外节点）                                                     |   全量   |         全量         |
| **2. 带子插槽的交互控件** | `Button` / `IconButton` / `RoundButton` / `Toggle`；具备原生 `renderThumb` 插槽的 `Slider` 旋钮                                                                         | 当槽位 `FaceExpr`（如 `button.secondary.face` 或 `slider.knob.pressedFace`）解析出 GPU `effect` 时，挂载 `<SurfaceFrame>` 透镜层并接入 `pressLight` / `clearMix` |   全量   |         全量         |
| **3. 闭合样式部件**       | `Switch.thumbStyle`、`Tabs.indicatorStyle`、`Menu` / `Select` 的滚动 `popupStyle`                                                                                       | 将 `ResolvedSurface.style`（`backdropFilter`、`glassEffect`、混色、`boxShadow`）直接展开进对应 `*Style` prop                                                     |   全量   | 依赖后续上游插槽扩展 |

### 三方角色使用范式

- **主题作者**：
  - L1 一键启用：在 `defineTheme` 中传入 `paradigm: { elevation: "soft-shadow", material: "vibrancy" }`。
  - L2 精细混搭：在 `surfaces.<role>` 中按角色指定材质（如 `chrome` 用 `fluent-mica`，`overlay` 用 `liquid-glass` `regular` 档，`glass` 用 `clear` 档），并在 `controls` 中用 `{ surface: "glass" }` 赋予次要按钮或拖拽旋钮透镜质感。
- **组件作者**：按视觉语义只读 `surface(role)` 或 `control(name)`，容器用 `<SurfaceFrame>`，不点名具体材质或主题 ID。
- **应用开发者**：标准组件零材质 prop 开箱即用；自定义浮动面板或工具条使用 `<ThemedSurface role="glass">` 消费当前主题的语义表面。

### 14 组控件槽位

面（`face`、`trackOffFace`、`rail.face`、`switch.knob.{face,pressedFace}`、`slider.knob.{face,pressedFace}` 等）可以写 `{ surface: <role> }`，取该层角色的解析结果（`resolveFaceExpr` 完整保留 `style`、`platformProps` 与 `effect`）；轨道、关态开关与选择框的井这样复用 `{ surface: "inset" }`，旋钮与透镜按钮复用 `{ surface: "glass" }` 或 `{ surface: "plate" }`，一个主题改一处即全局生效。`"full"` 是胶囊；旋钮按下尺寸与静止相同则没有形变，不同则绕中心变大（`expand`）；按下不让旋钮离开原位，桌面端松开时按下态先于新值结束，偏移的旋钮会先回弹再滑走。

| 槽          | 主题通常在这里分叉                                                                                                                                                                                        |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `button`    | 分档圆角、选中底与墨、次要 / 描边的底与边、破坏性的边、面的影子                                                                                                                                           |
| `badge`     | 圆角（`"full"` 或层圆角）；字段内徽章（`field`，组合框的已选值）的圆角、底与边                                                                                                                            |
| `field`     | 底色（静止、悬停、焦点）、静止时铺的表面、四边还是只有底边、焦点画法、选择器触发器静止时的样子                                                                                                            |
| `choice`    | 盒尺寸、圆角、未选底、边宽、勾选后面；选中点读共享的 `indicator`；网格单元（日历的日期）的圆角 `cell`（`"full"`：Apple、Material、WinUI）                                                                 |
| `indicator` | 指示点外围环的静止 / 悬停 / 按下宽度与内描边：单选框选中点、进度点与滑杆手柄内点共用，内点 = 容器 - 2 × 环宽（单选框与进度点从 `choice.size` 取容器，滑杆从 `slider.knob.size`）；内点色只给滑杆（WinUI） |
| `switch`    | 轨道与旋钮的宽高、关时的边；旋钮常态面与按下态面（`FaceExpr`）；旋钮在指针下（`knob.hover`）与按下时（`knob.pressed`）的尺寸，按下时的不透明度（`knob.pressedOpacity`）或清透融化通道                     |
| `rail`      | 滑杆与进度条共用的轨道：未填的底、借用的表面阴影、边色与边宽                                                                                                                                              |
| `slider`    | 轨高、带宽、旋钮静止与按下的尺寸及面（`FaceExpr`）、拖动时的不透明度或清透融化通道；盘内的强调点读 `indicator`（WinUI）                                                                                   |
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

只改颜色时，`check:theme`、`theme:diff` 足够。改了尺寸、材质、状态或动效，打开受影响的演示看结果。契约（`schema.ts`、`theme.ts`、`paradigm.ts`、`materials.ts`、`effects.ts`、`themes/nsh-gallery/index.ts`、导出脚本）或键的增删要先跑 `theme:diff`，再看每一套主题下的演示。`theme:diff` 把每个改动键分成颜色、其余值、契约（键的增删）。
