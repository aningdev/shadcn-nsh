<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/lockup-dark.svg">
    <img alt="shadcn-nsh" src="brand/lockup.svg" height="44">
  </picture>
</h1>

[中文](./README.zh.md)

Styled UI for [Native Shell (NSH)](https://github.com/longbridge/nsh), built on `nsh/base`, with no third-party runtime dependencies. Use it as a **TSX `nshm`** (`nsh add`) or copy the source into your app with the CLI — the model [shadcn/ui](https://github.com/shadcn-ui/ui) brings to React, adapted for native phone, desktop, web, and terminal surfaces.

Docs, live previews, and API reference: **https://shadcn-nsh.aning.dev/**

- **Data-driven appearance.** Components read colors, radii, surfaces, control slots, and motion from the theme, never literals, so switching a theme restyles the whole UI.
- **Native behavior.** Interaction, keyboard navigation, and accessibility live in `nsh/base`; each component adds a styled shell that adapts to pointer and touch.
- **Design architecture.** The [Architecture guide](https://shadcn-nsh.aning.dev/docs/architecture) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) cover how `nsh/base`, the theme layers, and component shells fit together.

## Built-in themes

Five core themes ship, plus `native` (`nativeTheme()`), which selects `apple`, `material`, or `winui` from `platform.os` at runtime:

| Theme         | Character                                                                                      | Reference                                                                                          | Details                                                                      |
| ------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `nsh-gallery` | Default palette: graphite surfaces, citrus accent, 8pt controls                                | [NSH Gallery](https://github.com/longbridge/nsh)                                                   | [`packages/theme/themes/nsh-gallery`](packages/theme/themes/nsh-gallery)     |
| `shadcn`      | Neutral black-and-white palette and flat surfaces                                              | [shadcn/ui](https://ui.shadcn.com/)                                                                | [`packages/theme/themes/shadcn`](packages/theme/themes/shadcn)               |
| `apple`       | Liquid Glass surfaces, system colors, continuous corners (`ios` / `macos`)                     | [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) | [`packages/theme/themes/apple`](packages/theme/themes/apple/README.md)       |
| `material`    | Tonal surfaces, capsule controls, circular corners, 8/10/10% state layers (`android`)          | [Material Design 3](https://m3.material.io/)                                                       | [`packages/theme/themes/material`](packages/theme/themes/material/README.md) |
| `winui`       | Fluent 2 acrylic layers, 4/8pt circular corners, double focus rings, damped motion (`windows`) | [Windows App Design](https://learn.microsoft.com/windows/apps/design/)                             | [`packages/theme/themes/winui`](packages/theme/themes/winui/README.md)       |

> **Style-inspired, not 1:1 native clones.** Each theme distills its design language's colors, corners, surface materials, and motion onto shared `nsh/base` controls. Its README records the mapping and the trade-offs.

### Style presets

Looks from other component libraries, as theme configuration. The core themes above are the ones restored and guaranteed first; a preset covers the core controls as far as the theme contract can state them, and its README lists what it leaves out. Install one with `init --theme <id>` or `add theme-<id>`.

| Preset        | Character                                                                                             | Original library                                           | Details                                                                            |
| ------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `heroui`      | HeroUI v3 neutrals, blue accent, capsule buttons, borderless fields, 24pt cards                       | [HeroUI](https://github.com/heroui-inc/heroui)             | [`packages/theme/themes/heroui`](packages/theme/themes/heroui/README.md)           |
| `coss`        | White and near-black neutrals, 10pt controls, 16pt cards, one-line bevels                             | [coss ui](https://github.com/cosscom/ui)                   | [`packages/theme/themes/coss`](packages/theme/themes/coss/README.md)               |
| `solid-glass` | Near-solid panes with a lit top rim and visible thickness, monochrome controls                        | [Solid Glass](https://github.com/deeplethe/solid-glass)    | [`packages/theme/themes/solid-glass`](packages/theme/themes/solid-glass/README.md) |
| `bisel`       | Capsule buttons with a machined, light-catching edge; flat outlined fields                            | [Bisel](https://github.com/InfinityZ25/bisel)              | [`packages/theme/themes/bisel`](packages/theme/themes/bisel/README.md)             |
| `win98`       | Windows 98: grey faces, raised and sunken bevels, square corners, no transitions                      | [98.css](https://github.com/jdan/98.css)                   | [`packages/theme/themes/win98`](packages/theme/themes/win98/README.md)             |
| `winxp`       | Windows XP: warm greys, 3pt corners, gradient buttons, orange hover glow, Luna blue                   | [XP.css](https://github.com/botoxparty/XP.css)             | [`packages/theme/themes/winxp`](packages/theme/themes/winxp/README.md)             |
| `arwes`       | Science fiction: cyan light on near-black, square corners, luminous edges                             | [Arwes](https://github.com/arwes/arwes)                    | [`packages/theme/themes/arwes`](packages/theme/themes/arwes/README.md)             |
| `system-css`  | System 6: black on white, solid lines, hard 2pt shadows, inverted press                               | [system.css](https://github.com/sakofchit/system.css)      | [`packages/theme/themes/system-css`](packages/theme/themes/system-css/README.md)   |
| `retroui`     | Neobrutalism: loud yellow, thick black edges, hard shadows a press pushes flat                        | [RetroUI](https://github.com/neobrutalism/neobrutalism)    | [`packages/theme/themes/retroui`](packages/theme/themes/retroui/README.md)         |
| `webtui`      | Terminal: monospaced type, square corners, plain lines, ink–ground swap on press                      | [WebTUI](https://github.com/webtui/webtui)                 | [`packages/theme/themes/webtui`](packages/theme/themes/webtui/README.md)           |
| `omarchy`     | Omarchy: Tokyo Night in dark, Flexoki in light, square corners, one accent, foreground-tinted states  | [nsh-omarchy](https://github.com/native-shell/nsh-omarchy) | [`packages/theme/themes/omarchy`](packages/theme/themes/omarchy/README.md)         |
| `glisse`      | Liquid Glass for the web: capsule controls, a lit rim, a faint colour split at the edges, system blue | [Glisse](https://github.com/0kzh/glisse)                   | [`packages/theme/themes/glisse`](packages/theme/themes/glisse/README.md)           |
| `aqua`        | Mac OS X Aqua: gel capsules, a pinstriped sidebar, white beads, a barber-pole progress bar            | [aqua](https://github.com/igorfelipeduca/aqua)             | [`packages/theme/themes/aqua`](packages/theme/themes/aqua/README.md)               |
| `nes`         | 8-bit console: thick borders with the corner pixel left out, flat bright fills, a hard inner shade    | [NES.css](https://github.com/nostalgic-css/NES.css)        | [`packages/theme/themes/nes`](packages/theme/themes/nes/README.md)                 |

### Custom themes

Derive a theme with `defineTheme({ extends: base, ... })` — colors, layer radii, surfaces, control slots — and apply it at runtime with `selectTheme()`. Or override tokens in `theme.json`, which is generated alongside `DESIGN.md`. See the [Customizing guide](https://shadcn-nsh.aning.dev/docs/customizing) and [`docs/theme.md`](docs/theme.md).

## Usage

Start a new app from the app template — a sidebar on desktops, a tab bar on phones, settings for the theme and language — with the components it uses already copied in:

```sh
npx shadcn-nsh@latest create my-app   # runs nsh init for you; then cd my-app && nsh run
```

`-t showcase` starts from the showcase instead: a scene for every component, to read or to cut down.

To add shadcn-nsh to an app you have, either workflow runs the same component source.

### Option 1: TSX `nshm` (zero npm dependencies)

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Button } from "shadcn-nsh";
import { selectTheme } from "shadcn-nsh/theme";
import apple from "shadcn-nsh/themes/apple";

selectTheme(apple);
```

NSH resolves imports straight from the module, with no `node_modules`. Components bundle their UI icons (`IconNode`-compatible with external `lucide` icons), and every icon prop also takes an icon set's image (`nsh-icon`). `selectTheme()` switches built-in themes at run time. For build-time Tailwind tokens such as `bg-secondary` or `rounded-(--radius-md)` in your own views, install `theme.json` with the CLI below.

### Option 2: Copy-into-app CLI

Your app needs `nsh.json` (from `nsh init`):

```sh
npx shadcn-nsh@latest init                 # writes nsh-ui.json, installs theme.json + reader, sets up @/
npx shadcn-nsh@latest init --theme apple   # or start with any built-in theme
npx shadcn-nsh@latest add button           # copies component source + shared lib dependencies
npx shadcn-nsh@latest add theme-material   # adds another theme to switch with selectTheme()
```

Copied files belong entirely to your app. `list`, `view <name>`, and `diff` compare them with the registry. `update` refreshes a file you have not edited since it was installed; `update --overwrite` replaces one you have. Each CLI version reads its matching release tag (`v<version>/public/r/{name}.json`); see the [CLI reference](https://shadcn-nsh.aning.dev/docs/cli).

### Use with an AI agent

Install the [shadcn-nsh agent skill](https://github.com/aningdev/shadcn-nsh/tree/main/skills/shadcn-nsh) with `npx skills add aningdev/shadcn-nsh --skill shadcn-nsh`. Agents can start at <https://shadcn-nsh.aning.dev/llms.txt> for the docs index, then read individual component and docs pages as Markdown.

## Compatibility

shadcn-nsh 0.33.x requires NSH CLI v0.11.1. Older releases: read the README at its tag.

## Developing in this repo

Requires Bun and the [NSH CLI](https://nsh.dev/) (see `engines.nsh` in [`package.json`](package.json)):

```sh
bun install
bun run prepare:types
bun run dev:docs
bun run check
```

Contribution workflow and architecture rules: [`CONTRIBUTING.md`](CONTRIBUTING.md), [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Acknowledgments and license

- Built on [Native Shell (NSH)](https://github.com/longbridge/nsh) and `nsh/base`; adapted look origins from `nsh-gallery-ui` retain Apache License 2.0 (see [`NOTICE`](NOTICE)).
- Distribution model, registry schema, and composition conventions inspired by [shadcn/ui](https://github.com/shadcn-ui/ui).
- Interaction baseline structure and stacking-layer model informed by [Tone](https://github.com/realchendahuang/tonenote) (MIT License); no code copied.
- Built-in UI icon paths derived from [Lucide](https://lucide.dev/) (ISC License; parts from Feather, MIT License).

This repository is licensed under the **MIT License** — see [`LICENSE`](LICENSE) and [`NOTICE`](NOTICE).
