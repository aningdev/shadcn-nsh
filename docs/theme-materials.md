# 每套主题的材质

> 本页由 `bun run docs:materials` 生成，请勿手改：修改 `packages/theme/themes/` 源码或生成器 `scripts/theme/materials.ts` 后重新生成。`bun run check:theme` 会校验一致性。

本页列出内置材质、它们的平台参数，以及五套主题的每个表面角色（`surfaces`）选了哪个材质。材质表的约定、主题覆盖、降级阶梯与平台落点见 [`theme.md`](theme.md#材质)。

- **材质表**：`packages/theme/materials.ts` 的 `materials` 是唯一来源；主题与角色只写材质名，主题可在 `materials` 里按名字覆盖少量字段。
- **两值折叠**：`a / b` 表示浅色与深色取值不同；一致时仅写一项。
- **—**：表面不透明，或该材质没有这项参数。
- **系统材质**：材质只描述 NSH 提供的系统材质；原生与系统玻璃路径不铺填充（显式 `tint` 按它自己的 alpha 铺底；Windows 原生弹层把 `tint` 叠在角色填充上再乘 `windows.opacity`）。系统材质画不了时直接用对应的 surface，结果与 role 写 `material: null` 相同。
- **可读性**：有 tint 的材质把该 tint 叠在 glass role 的 background 上，角色墨色与 `muted-foreground` 都必须 ≥ 4.5。

## 1 表面角色

| 角色      | NSH Gallery | shadcn/ui | Apple   | Material | WinUI 3 |
| --------- | ----------- | --------- | ------- | -------- | ------- |
| `card`    | —           | —         | —       | —        | —       |
| `chrome`  | —           | —         | regular | —        | thick   |
| `inset`   | —           | —         | —       | —        | —       |
| `overlay` | —           | —         | regular | —        | regular |
| `modal`   | —           | —         | thick   | —        | thick   |
| `hint`    | —           | —         | regular | —        | regular |
| `glass`   | glass       | —         | glass   | —        | clear   |

## 2 内置材质

| 材质            | 用途                                             | glass   | ios       | macOS  | windows opacity | tint                        |
| --------------- | ------------------------------------------------ | ------- | --------- | ------ | --------------- | --------------------------- |
| `clear`         | 最薄、最透的常规材质，用于工具栏与小面积浮层     | —       | thin      | 按层级 | 0.85 / 0.96     | —                           |
| `regular`       | 默认材质，用于大多数弹层、菜单与侧栏表面         | —       | regular   | 按层级 | 0.85 / 0.96     | —                           |
| `thick`         | 最厚的常规材质，用于 modal 与需要强遮挡的大面板  | —       | thick     | 按层级 | 0.85 / 0.96     | —                           |
| `glass`         | 系统玻璃，用于贴边工具条与高亮层                 | regular | regular   | 按层级 | 0.85 / 0.96     | —                           |
| `glass-clear`   | 清透系统玻璃，用于高亮与装饰层                   | clear   | ultraThin | 按层级 | 0.85 / 0.96     | —                           |
| `glass-tinted`  | 带主题 card 着色的系统玻璃，用于带品牌色调的浮层 | regular | regular   | 按层级 | 0.85 / 0.96     | card @ 0.336 / card @ 0.36  |
| `glass-frosted` | 强遮挡系统玻璃，用于内容密集的低透光浮层         | regular | thick     | 按层级 | 0.85 / 0.96     | card @ 0.493 / card @ 0.527 |
| `glass-bar`     | 工具栏/导航条系统玻璃，用于贴边条带              | regular | chrome    | 按层级 | 0.85 / 0.96     | card @ 0.452 / card @ 0.484 |

## 3 层级 × 平台

`materialMode(platformOs, version, place, nested = false, spec = null, options?)` 逐级往下决定材质怎么画：`window` 窗口材质，`glass` 系统玻璃，`native` 原生材质，`opaque` 只画不透明底色；画不了就直接用对应的 surface。`place` 是 8 个堆叠层级 `Layer`；层级的 host、`windowLevel` 与是否允许系统玻璃都由 `LAYERS[place]` 推出（系统玻璃只给 `chrome` 与 `dock` 层，即角色 `chrome` / `glass`，平台支持 iOS/macOS 26+、Android 13+）。嵌套在另一层材质里、终端、Android、Windows 的视图与窗口级层级、Linux、Web 与 iOS 的 popup 宿主永远是 `opaque`；`windowLevel` 为真表示窗口级层级（`chrome`：侧栏与标题栏带，下面没有应用页面内容）。

| 层级      | iOS    | macOS  | Windows | Android | Linux  | Web    | macOS backdrop material             |
| --------- | ------ | ------ | ------- | ------- | ------ | ------ | ----------------------------------- |
| `base`    | native | native | opaque  | opaque  | opaque | opaque | 无材质                              |
| `sticky`  | native | native | opaque  | opaque  | opaque | opaque | 无                                  |
| `chrome`  | native | native | opaque  | opaque  | opaque | opaque | sidebar，behindWindow               |
| `dock`    | native | native | opaque  | opaque  | opaque | opaque | hudWindow，withinWindow             |
| `modal`   | native | native | opaque  | opaque  | opaque | opaque | popover，withinWindow               |
| `popover` | opaque | native | native  | opaque  | opaque | opaque | menu，behindWindow，state active    |
| `toast`   | native | native | opaque  | opaque  | opaque | opaque | popover，withinWindow               |
| `tooltip` | opaque | native | native  | opaque  | opaque | opaque | toolTip，behindWindow，state active |

表里的档位使用 `regular` 材质与现代平台版本（iOS 26、macOS 26、Windows 11、Android 13+、Linux/Web），按指针输入计算；触屏上 `popover` 与 `tooltip` 的 host 是 `view`（iOS 为 `native`，Windows 为 `opaque`），`popover` 的角色变成 `modal`。macOS 的 `chrome` 用 `sidebar` 且 `blending: "behindWindow"`；`popover` 桌面用 `menu`、触屏走 `modal` 的 `popover`（`withinWindow`）；`tooltip` 桌面用 `toolTip`（`behindWindow`），触屏走 `view` 的 `withinWindow`。`popup` 宿主用 `behindWindow` 并加 `state: "active"`（浮层不是 key window），其余视图用 `withinWindow`；Windows 的 `popup` 用 `popupWindows.backdrop { material: "blur" }`（Acrylic）；Windows 的 `view` 与窗口级 `chrome` 走 `opaque`。iOS 的 `backdropMaterial` 固定配 `blur(30px)` 的 `backdropFilter`。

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
