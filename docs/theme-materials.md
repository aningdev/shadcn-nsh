# 每套主题的材质

> 本页由 `bun run docs:materials` 生成，请勿手改：修改 `packages/theme/themes/` 源码或生成器 `scripts/theme/materials.ts` 后重新生成。`bun run check:theme` 会校验一致性。

本页列出内置材质、它们的平台参数，以及五套核心主题的每个表面角色（`surfaces`）选了哪个材质。材质表的约定、主题覆盖、降级阶梯与平台落点见 [`theme.md`](theme.md#材质)。

- **材质表**：`packages/theme/materials.ts` 的 `materials` 是唯一来源；主题与角色只写材质名，主题可在 `materials` 里按名字覆盖少量字段。
- **两值折叠**：`a / b` 表示浅色与深色取值不同；一致时仅写一项。
- **—**：表面不透明，或该材质没有这项参数。
- **系统材质**：材质只描述 NSH 提供的三种系统材质（`glass-regular`、`glass-clear`、`acrylic`）；系统玻璃不铺填充也不着色。系统材质画不了时沿阶梯降级：`window` → `glass` → `native` → `css` → `opaque`，`css` 画不了才用对应 surface 的不透明 Solid 填充（结果与 role 写 `material: null` 相同）。
- **强度**：每个表面可声明自己的 `intensity`（0..1，缺省 0.5），全局 `setMaterialIntensity(value)` 缺省 0.5，选主题不重置它。最终强度 `g <= 0.5 ? own * 2g : own + (1 - own) * (2g - 1)`（`own = 请求里的 intensity ?? 表面的 intensity ?? 0.5`）。强度改各材质自己的参数，不会让一种材质变成另一种；`saturate` 不随强度变化。表面格子里的 `name @ intensity` 只在强度不是 0.5 时写出。
- **iOS 档位**：`ios` 按最终强度在 `["ultraThin","thin","regular","thick"]` 上移动：< 0.2 降两档，< 0.4 降一档，≤ 0.75 不动，> 0.75 升一档，两端夹住；阅读层（modal、popover、toast、tooltip）不低于 `regular`。
- **可读性**：`css` 材质把 surface 的 background 乘上材质有效 opacity（含强度、阅读层与 Linux 下限），叠在纯黑与纯白上，正文墨色 ≥ 4.5（`muted-foreground` 只记录最低值），玻璃类再叠加高光渐变/顶部内高光后算最亮处。阅读层（modal、popover、toast、tooltip）的 opacity 下限为浅 0.85 / 深 0.96；Linux 没有模糊，所有层的下限为浅 0.92 / 深 0.96。

## 1 表面角色

| 角色      | NSH Gallery   | shadcn/ui | Apple         | Material | WinUI 3     |
| --------- | ------------- | --------- | ------------- | -------- | ----------- |
| `card`    | —             | —         | —             | —        | —           |
| `chrome`  | —             | —         | acrylic       | —        | acrylic @ 1 |
| `inset`   | —             | —         | —             | —        | —           |
| `overlay` | —             | —         | acrylic       | —        | acrylic     |
| `modal`   | —             | —         | acrylic @ 1   | —        | acrylic @ 1 |
| `hint`    | —             | —         | acrylic       | —        | acrylic     |
| `dock`    | glass-regular | —         | glass-regular | —        | acrylic     |

## 2 内置材质

| 材质            | 用途                                                                 | glass   | ios       | blur | saturate | opacity     |
| --------------- | -------------------------------------------------------------------- | ------- | --------- | ---- | -------- | ----------- |
| `glass-regular` | 默认系统玻璃，用于窗口边框、浮层与底栏                               | regular | regular   | 12   | 1.33     | 0.62 / 0.75 |
| `glass-clear`   | 更薄更透的系统玻璃，用于图标与大字的底栏，忙乱画面上的小字可能读不清 | clear   | ultraThin | 4    | 1.25     | 0.5 / 0.75  |
| `acrylic`       | 亚克力，用于菜单、提示、侧栏与对话框；强度 1 用于大面板              | —       | regular   | 24   | 1.36     | 0.7 / 0.78  |

## 3 层级 × 平台

`materialMode(platformOs, version, place, nested = false, spec = null, options?)` 接收按主题覆盖与最终强度解析好的 `Material`（参数已含强度曲线），逐级往下决定材质怎么画：`window` 窗口材质（仅 macOS/Windows 同时声明窗口材质时），`glass` 系统玻璃，`native` 原生材质，`css` CSS 填充（`backdropFilter` 模糊与饱和、主题填充、玻璃高光；Linux 不写 `backdropFilter`），`opaque` 只画不透明底色；全都画不了就用对应 surface 的 Solid 填充。`place` 是 8 个堆叠层级 `Layer`；层级的 host、`windowLevel` 与是否允许系统玻璃都由 `LAYERS[place]` 推出（系统玻璃只给 `chrome` 与 `dock` 层的普通部件，平台支持 iOS/macOS 26+、Android 13+）。嵌套在另一层材质里、终端、material 为 null、Android 的 popup 与 API ≤ 30、iOS 的 popup 宿主是 `opaque`。Web 的 view/popup、Linux 的 view/popup、Windows 的 view、Android API 31+ 的 view 走 `css`。各档 CSS 填充的 opacity 下限：阅读层（modal、popover、toast、tooltip）浅色 0.85、深色 0.96；Linux 所有层浅色 0.92、深色 0.96。

| 层级      | iOS    | macOS  | Windows | Android | Linux | Web | macOS backdrop material             |
| --------- | ------ | ------ | ------- | ------- | ----- | --- | ----------------------------------- |
| `base`    | native | native | css     | css     | css   | css | 无材质                              |
| `sticky`  | native | native | css     | css     | css   | css | 无                                  |
| `chrome`  | glass  | glass  | css     | glass   | css   | css | sidebar，behindWindow               |
| `dock`    | glass  | glass  | css     | glass   | css   | css | hudWindow，withinWindow             |
| `modal`   | native | native | css     | css     | css   | css | popover，withinWindow               |
| `popover` | opaque | native | native  | opaque  | css   | css | menu，behindWindow，state active    |
| `toast`   | native | native | css     | css     | css   | css | popover，withinWindow               |
| `tooltip` | opaque | native | native  | opaque  | css   | css | toolTip，behindWindow，state active |

表里的档位使用 `glass` 材质与现代平台版本（iOS 26、macOS 26、Windows 11、Android 13+、Linux/Web），按指针输入计算；触屏上 `popover` 与 `tooltip` 的 host 是 `view`（iOS 为 `native`，Windows 为 `css`），`popover` 的角色变成 `modal`。macOS 的 `chrome` 用 `sidebar` 且 `blending: "behindWindow"`；`popover` 桌面用 `menu`、触屏走 `modal` 的 `popover`（`withinWindow`）；`tooltip` 桌面用 `toolTip`（`behindWindow`），触屏走 `view` 的 `withinWindow`。`popup` 宿主用 `behindWindow` 并加 `state: "active"`（浮层不是 key window），其余视图用 `withinWindow`；Windows 的 `popup` 用 `popupWindows.backdrop { material: "blur" }`（Acrylic）；Windows 的 `view` 走 `css`；Linux 所有层都走 `css`（不写 `backdropFilter`）；窗口级 `chrome` 与普通层走同一阶梯。iOS 的 `backdropMaterial` 固定配 `blur(30px)` 的 `backdropFilter`。

弹层统一经 `packages/ui/lib/layer.tsx` 的 `popupHost(resolveSurface({ layer, host: "popup" }))` 取 `{ popupMacos?, popupWindows?, style }`（`style` 是 `materialStyle`，宿主用 `control("popup").corner` 画圆角）；真实视图宿主经 `resolveSurface({ layer })` 配 `SurfaceFrame` 或直接展开 `platformProps` / `materialStyle` 取平台 props 与材质样式；只接样式的调用点取 `resolveSurface({ layer }).style`（自带独立底色）。

## 4 部件（part）

`resolveSurface` 可为 `chrome` / `popover` / `modal` 指定 `part`（缺省 `chrome: sidebar`、`popover: menu`、`modal: dialog`）；`part` 只决定 macOS 材质名与 Windows 画法，不加主题角色。`header` 永不取窗口材质或系统玻璃；触屏 `popover` 仍走 `modal` 的材质。

| part               | macOS 材质   | Windows 画法 |
| ------------------ | ------------ | ------------ |
| `chrome.sidebar`   | sidebar      | window       |
| `chrome.titlebar`  | titlebar     | window       |
| `chrome.header`    | headerView   | surface      |
| `popover.menu`     | menu         | popup-blur   |
| `popover.popover`  | popover      | popup-blur   |
| `modal.dialog`     | popover      | surface      |
| `modal.fullscreen` | fullScreenUI | surface      |
