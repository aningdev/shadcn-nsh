<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/lockup-dark.svg">
    <img alt="shadcn-nsh" src="brand/lockup.svg" height="44">
  </picture>
</h1>

[English](./README.md)

面向 [Native Shell (NSH)](https://github.com/longbridge/nsh) 的带样式 UI 组件库：构建于 `nsh/base`，零第三方运行时依赖。可以像原生包一样用 **TSX `nshm`**（`nsh add`）引入，也可以用 **CLI 复制源码进工程（Copy-into-app）** —— 沿用 [shadcn/ui](https://github.com/shadcn-ui/ui) 带进 React 的组合模型，在手机、桌面、Web 与终端形态间自适应。

文档、在线预览与 API 说明：**https://shadcn-nsh.aning.dev/**

- **外观数据驱动。** 组件从主题层读取颜色、圆角、表面、控件槽与动效，不写字面量，切换一套主题即重绘整套界面。
- **该原生处原生。** 交互、键盘焦点与无障碍由 `nsh/base` 提供；组件外壳只负责样式与结构，并在指针、触屏与终端下自适应。
- **设计架构。** [架构说明](https://shadcn-nsh.aning.dev/docs/architecture)与 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) 说明 `nsh/base`、主题各层与组件外壳如何分层协作。

## 内置主题

内置五套核心主题，另带按 `platform.os` 运行时自动匹配的 `native`（`nativeTheme()`，取 `apple`、`material` 或 `winui`）：

| 主题          | 风格特点                                                                     | 参考规范                                                                                           | 实现说明                                                                     |
| ------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `nsh-gallery` | 默认主题：石墨表面、柑橘强调色、8pt 控件圆角                                 | [NSH Gallery](https://github.com/longbridge/nsh)                                                   | [`packages/theme/themes/nsh-gallery`](packages/theme/themes/nsh-gallery)     |
| `shadcn`      | shadcn 中性黑白灰调色板与克制扁平表面                                        | [shadcn/ui](https://ui.shadcn.com/)                                                                | [`packages/theme/themes/shadcn`](packages/theme/themes/shadcn)               |
| `apple`       | Liquid Glass 玻璃层、系统色、连续曲率圆角（`ios` / `macos`）                 | [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) | [`packages/theme/themes/apple`](packages/theme/themes/apple/README.md)       |
| `material`    | Tonal 层次表面、胶囊按钮、圆形圆角、8/10/10% 状态层（`android`）             | [Material Design 3](https://m3.material.io/)                                                       | [`packages/theme/themes/material`](packages/theme/themes/material/README.md) |
| `winui`       | Fluent 2 Acrylic 亚克力层、4/8pt 圆形圆角、双焦点环与无过冲动效（`windows`） | [Windows App Design](https://learn.microsoft.com/windows/apps/design/)                             | [`packages/theme/themes/winui`](packages/theme/themes/winui/README.md)       |

> **风格取材，而非 1:1 像素级还原。** 每套内置主题提炼对应设计语言的色彩、圆角、表面材质与动效节奏，落在同一套共享 `nsh/base` 控件契约上；具体的映射与取舍记录在各主题目录的 README 中。

### 风格预设

取自其他组件库的外观，只是主题配置。优先还原并保证的是上面五套核心主题；预设在主题契约能表达的范围内覆盖核心控件，没还原的部分列在各自的 README。用 `init --theme <id>` 或 `add theme-<id>` 安装。

| 预设          | 风格特点                                                                     | 原组件库                                                   | 实现说明                                                                           |
| ------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `heroui`      | HeroUI v3 中性底色、蓝色强调、胶囊按钮、无边框输入框与 24pt 卡片             | [HeroUI](https://github.com/heroui-inc/heroui)             | [`packages/theme/themes/heroui`](packages/theme/themes/heroui/README.md)           |
| `coss`        | 黑白中性色、10pt 控件与 16pt 卡片，面板和输入框带一线斜面                    | [coss ui](https://github.com/cosscom/ui)                   | [`packages/theme/themes/coss`](packages/theme/themes/coss/README.md)               |
| `solid-glass` | 近乎不透明的面板，靠顶部高光、细边与厚度区分，冷灰页面配黑白控件             | [Solid Glass](https://github.com/deeplethe/solid-glass)    | [`packages/theme/themes/solid-glass`](packages/theme/themes/solid-glass/README.md) |
| `bisel`       | 带切削斜边的胶囊按钮、平直描边的输入框，卡片平放在页面上                     | [Bisel](https://github.com/InfinityZ25/bisel)              | [`packages/theme/themes/bisel`](packages/theme/themes/bisel/README.md)             |
| `win98`       | Windows 98：灰色面、凸起与凹陷斜面、直角、藏青选中色，无过渡                 | [98.css](https://github.com/jdan/98.css)                   | [`packages/theme/themes/win98`](packages/theme/themes/win98/README.md)             |
| `winxp`       | Windows XP：暖灰底、3pt 圆角、白到灰的渐变按钮、橙色悬停光与 Luna 蓝         | [XP.css](https://github.com/botoxparty/XP.css)             | [`packages/theme/themes/winxp`](packages/theme/themes/winxp/README.md)             |
| `arwes`       | 科幻界面：近黑页面上的青色光、直角、细亮边与柔和辉光                         | [Arwes](https://github.com/arwes/arwes)                    | [`packages/theme/themes/arwes`](packages/theme/themes/arwes/README.md)             |
| `system-css`  | System 6：纯黑白、统一实线边、2pt 硬阴影，按下时反色                         | [system.css](https://github.com/sakofchit/system.css)      | [`packages/theme/themes/system-css`](packages/theme/themes/system-css/README.md)   |
| `retroui`     | 新粗野主义：亮黄主色、粗黑边、直角，硬阴影随按下被压平                       | [RetroUI](https://github.com/neobrutalism/neobrutalism)    | [`packages/theme/themes/retroui`](packages/theme/themes/retroui/README.md)         |
| `webtui`      | 终端风格：等宽字体、直角、纯线条、无阴影，按下时墨色与底色互换               | [WebTUI](https://github.com/webtui/webtui)                 | [`packages/theme/themes/webtui`](packages/theme/themes/webtui/README.md)           |
| `omarchy`     | Omarchy 桌面：深色 Tokyo Night、浅色 Flexoki，直角、单一强调色、前景色状态层 | [nsh-omarchy](https://github.com/native-shell/nsh-omarchy) | [`packages/theme/themes/omarchy`](packages/theme/themes/omarchy/README.md)         |
| `glisse`      | Web 版 Liquid Glass：胶囊控件、受光的边缘、边上淡淡的色散，系统蓝            | [Glisse](https://github.com/0kzh/glisse)                   | [`packages/theme/themes/glisse`](packages/theme/themes/glisse/README.md)           |
| `aqua`        | Mac OS X Aqua：果冻胶囊按钮、细条纹侧栏、白色圆珠旋钮、斜纹进度条            | [aqua](https://github.com/igorfelipeduca/aqua)             | [`packages/theme/themes/aqua`](packages/theme/themes/aqua/README.md)               |
| `nes`         | 8 位游戏机：缺一个角像素的粗边框、平涂亮色、按钮右下的硬阴影边               | [NES.css](https://github.com/nostalgic-css/NES.css)        | [`packages/theme/themes/nes`](packages/theme/themes/nes/README.md)                 |

### 定制主题

基于 `defineTheme({ extends: base, ... })` 衍生品牌主题（颜色、各层圆角、表面、控件槽），用 `selectTheme()` 在运行时应用；也可直接编辑 `theme.json` 覆写构建期 token，它与 `DESIGN.md` 一起生成。详情见[定制指南](https://shadcn-nsh.aning.dev/docs/customizing)与 [`docs/theme.md`](docs/theme.md)。

## 使用方式

从应用模板开一个新应用：桌面端是侧边栏，手机上是标签栏，带主题和语言设置，用到的组件已经拷好：

```sh
npx shadcn-nsh@latest create my-app   # 会替你跑 nsh init；然后 cd my-app && nsh run
```

加 `-t showcase` 则从 showcase 开始：每个组件一个场景，可以照着读，也可以删减成自己的应用。

给已有的应用加上 shadcn-nsh 时，两种方式都跑同一份组件源码，按项目偏好选择。

### 方式一：TSX `nshm`（零 npm 依赖，开箱即用）

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Button } from "shadcn-nsh";
import { selectTheme } from "shadcn-nsh/theme";
import apple from "shadcn-nsh/themes/apple";

selectTheme(apple);
```

NSH 直接从模块解析组件与主题，无需 `node_modules`。组件自带 UI 图标（`IconNode` 结构兼容外部 `lucide` 图标），凡是图标 prop 也能收图标集（`nsh-icon`）的 SVG 图片。`selectTheme()` 在运行时切换内置主题；若要在应用自写视图里使用 `bg-secondary`、`rounded-(--radius-md)` 等构建期 Tailwind token，用下方 CLI 写入 `theme.json`。

### 方式二：Copy-into-app CLI（源码拷入工程，完全可控）

应用需先包含 `nsh.json`（由 `nsh init` 创建）：

```sh
npx shadcn-nsh@latest init                 # 写入 nsh-ui.json、安装 theme.json 与读取层、配置 @/ 别名
npx shadcn-nsh@latest init --theme apple   # 或直接以任意内置主题起步
npx shadcn-nsh@latest add button           # 拷贝组件源码及其共享 lib 依赖
npx shadcn-nsh@latest add theme-material   # 额外安装一套主题供运行时 selectTheme() 切换
```

复制后的源码完全归应用所有。用 `list`、`view <name>` 与 `diff` 与 registry 比对本地副本。`update` 把安装后没改过的文件换成 registry 里的新内容；`update --overwrite` 替换你改过的文件。CLI 按发布标签读取对应版本的 registry（`v<version>/public/r/{name}.json`），完整命令与参数见 [CLI 参考](https://shadcn-nsh.aning.dev/docs/cli)。

## 兼容性

shadcn-nsh 0.34.x 需要 NSH CLI v0.12.0。旧版本的要求见对应 tag 下的 README。

## 本地开发

需要 Bun 与 [NSH CLI](https://nsh.dev/)（版本见 [`package.json`](package.json) 的 `engines.nsh`）：

```sh
bun install
bun run prepare:types
bun run dev:docs
bun run check
```

贡献规范与架构约定见 [`CONTRIBUTING.md`](CONTRIBUTING.md) 与 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)。

## 致谢与开源协议

- 感谢 [Native Shell (NSH)](https://github.com/longbridge/nsh) 提供原生底座与 `nsh/base` 行为层；借鉴自 `nsh-gallery-ui` 外观的部分保持 Apache License 2.0（详见 [`NOTICE`](NOTICE)）。
- 感谢 [shadcn/ui](https://github.com/shadcn-ui/ui) 提供的 Copy-into-app、registry 与组件组合设计模型。
- 感谢 [Tone](https://github.com/realchendahuang/tonenote)（MIT License）提供交互基线的结构与堆叠层级模型的参考；未复制其代码。
- 感谢 [Lucide](https://lucide.dev/) 提供的内置基础图标路径数据（ISC License；部分图标源自 Feather，MIT License）。

本仓库主体遵循 **MIT License** 开源，详见 [`LICENSE`](LICENSE) 与 [`NOTICE`](NOTICE)。
