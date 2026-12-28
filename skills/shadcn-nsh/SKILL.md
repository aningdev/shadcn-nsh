---
name: shadcn-nsh
description: Use shadcn-nsh components, themes, and icons in Native Shell (NSH) apps. Use when an app imports shadcn-nsh or @/components/ui/*, has nsh.json with nsh-ui.json, or asks to add, theme, restyle, or customize NSH UI, or to design a theme for it.
---

# shadcn-nsh

Styled UI for [Native Shell (NSH)](https://nsh.dev) built on `nsh/base`: behavior, focus, keyboard navigation, and accessibility come from `nsh/base`; design tokens and component shells come from `shadcn-nsh`.

Use this skill when working in an app that uses `shadcn-nsh`: an app with `nsh-ui.json` (and its `nsh.json`), or one importing from `shadcn-nsh`, `@/components/ui/*`, or `@/lib/ui/*`. This skill covers using the library in an app, not developing the library itself. For NSH itself — project layout, `nsh run`, base elements, Rust/TSX — use the NSH skill: `npx skills add longbridge/nsh`.

## Reference files

This skill ships self-contained Markdown references under `references/`, generated from the public docs. Read these local files first; no network fetch is needed for the material here. The online docs root (<https://shadcn-nsh.aning.dev/>) remains available for the latest version or anything not covered locally.

- [references/components.md](references/components.md) — component index: every component's id, title, description, kind group, install command, and link to its own page under `references/components/<id>.md`.
- Component pages: `references/components/<id>.md` — parts, props, usage, examples, composition, and API tables for each component (for example [references/components/button.md](references/components/button.md)).
- [references/themes.md](references/themes.md) and `references/themes/<id>.md` — the theme overview, radius layers, the surface/material matrix, per-theme installation, every token for light and dark, and every surface.
- Guides and specifications: [references/getting-started.md](references/getting-started.md), [references/cli.md](references/cli.md), [references/customizing.md](references/customizing.md), [references/theme.md](references/theme.md), [references/icons.md](references/icons.md), [references/architecture.md](references/architecture.md), [references/templates.md](references/templates.md).
- [references/README.md](references/README.md) — the full list of reference files.

## Pick the install model

### Copy-into-app CLI

Use this for an existing app with `nsh.json`. It copies component source and shared files into the app:

```sh
npx shadcn-nsh@latest init
npx shadcn-nsh@latest add button
npx shadcn-nsh@latest add button dialog --dry-run
```

- `create <dir>` starts a new app from a registry template (`-t`, default `app`; a terminal with more than one template asks). It runs `nsh init`, installs the `native` theme, and copies the template's components. The `app` template has a desktop sidebar, a phone tab bar, and a settings screen. The `showcase` template (`-t showcase`) has a scene for every component, to read or to cut down; trim its `nsh.json` capabilities before shipping.
- `init` writes `nsh-ui.json`, installs `theme.json`, `DESIGN.md`, and the theme TypeScript under `lib/ui/` (under `packages/ui/` in a monorepo), points each `nsh.json` at `theme.json`, and sets up the `@/` alias. `--theme nsh-gallery|shadcn|apple|material|winui|native` picks the initial theme (default `nsh-gallery`).
- `add <items...>` copies the named components plus their `registryDependencies` (theme and shared `lib/ui/*` files). `--all` installs every UI item; `--overwrite` replaces changed files. `-c apps/web` targets a monorepo workspace.
- **Copied files belong to the app.** After `add`, edit them freely. `add` skips identical files and keeps changed files unless `--overwrite`; `theme.json` merges by key so app colors survive.
- `list` marks installed items and groups them (Components, Themes, Templates, Files). Internal libraries stay hidden unless `--type lib`. `view <items...>` prints exactly what `add` would write; `diff [items...]` compares installed files with the registry. A binary file is one size line in both, not its bytes. `diff` exits `0` when identical, `1` when files differ or `nsh-ui.json` is missing, and `2` when the registry cannot be reached or is not cached.
- In a monorepo the component files live under `packages/ui/`; the app imports them through the workspace, for example `@workspace/ui/components/ui/button`.

### TSX `nshm`

Use this when the app resolves the module directly, with no `node_modules` install:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Button } from "shadcn-nsh";
import { selectTheme } from "shadcn-nsh/theme";
import apple from "shadcn-nsh/themes/apple";

selectTheme(apple);
```

`selectTheme` switches built-in themes at runtime. Tailwind token names such as `bg-secondary` or `rounded-(--radius-md)` in app views still require the build-time `theme.json` that CLI `init` writes. Components declare no npm dependencies and bundle their UI icon nodes.

## Component API conventions

Read the component's `.md` page before using it; the page lists its parts and props. The shared shape is deliberately consistent:

- **Flat named parts.** A component's root export carries the component name (`Dialog`, `Menu`, `Slider`); parts are named exports, not dot properties: `DialogTrigger` and `DialogContent`, not `Dialog.Trigger`. Common part names are `Trigger`, `Content`, `Header`, `Title`, `Description`, `Label`, `GroupLabel`, `Indicator`, `Thumb`, `Track`, `Separator`, `Close`, and `Arrow`. The docs page is the authority for a given component.
- **Features are parts, not boolean props.** If a component can show a value, that is a part such as `SliderValue`, not `showValue`. If a component renders into a native slot (page actions, navigation items, menus), pass the serializable data description the page documents (`id`, `onAction(id, details)`, no functions or elements inside the description); TSX parts are the handwritten way to produce that same description.
- **Controlled values use one trio.** A control's value is `value` / `defaultValue` / `onValueChange(value, details)`; the key is `open`, `value`, `checked`, or `pressed` depending on the control. A callback fired when interaction ends is `on<Key>Commit`. `undefined` means uncontrolled; `null` means "nothing selected".
- **`details` describes a change.** It can include a camelCase `reason` (`triggerPress`, `itemPress`, `escapeKey`, …), the `source`, and the underlying `event`. Where the value is committed by this layer, calling `cancel()` in the callback withdraws the change; where `nsh/base` already committed it, the docs say `cancel()` does nothing.
- **Groups own their value.** `ToggleGroup` takes `string[]` with `multiple`; `RadioGroup` and `SegmentedControl` take `string | null`; `CheckboxGroup` takes `string[]`. Individual items carry their own `value`, not their own `checked` / `pressed`.
- **State names are exact.** `pressed` is a toggle button held down; `checked` is a checkbox, radio, switch, or checkable menu row; `selected` is a selected item in a set; `expanded` is an expanded/disclosed trigger; `open` is an open overlay or disclosure root; `current` is the current navigation destination. Do not use `is*` or `should*` boolean prefixes, or `active` for pressed.
- **Appearance axes are props.** Components expose `variant`, `size` (`sm` / `md` / `lg`), and `tone` where the page lists them. Do not invent new public context hooks or compound dot APIs.

Components use NSH style props: pass `class` and `style` (and documented style props such as `hoverStyle`) from the caller. The caller's style comes last and wins over the component's own look.

## Themes

Five core themes ship, plus `native`, which selects one from `platform.os`:

| Theme       | Id            | Character                                                                       |
| ----------- | ------------- | ------------------------------------------------------------------------------- |
| NSH Gallery | `nsh-gallery` | Default graphite surfaces, citrus accent, 8pt controls                          |
| shadcn/ui   | `shadcn`      | Neutral black-and-white palette, flat surfaces                                  |
| Apple       | `apple`       | Liquid Glass surfaces, system colors, continuous corners (`ios` / `macos`)      |
| Material    | `material`    | Tonal surfaces, capsule controls, circular corners (`android`)                  |
| WinUI 3     | `winui`       | Fluent 2 acrylic layers, 4/8pt circular corners, double focus rings (`windows`) |

Style presets carry the look of other component libraries as theme configuration: `heroui`, `coss`, `solid-glass`, `bisel`, `win98`, `winxp`, `arwes`, `system-css`, `retroui`, `webtui`, `omarchy`, `glisse`, `aqua`, `nes`. They cover the core controls; prefer a core theme unless the user asks for that look. See [references/themes.md](references/themes.md).

Themes distill each design language's palette, radii, surfaces, and motion onto shared `nsh/base` controls; they are not 1:1 native clones.

### Apply and derive themes

```tsx
import { defineTheme, selectTheme } from "shadcn-nsh/theme";
import shadcnTheme from "shadcn-nsh/themes/shadcn";

const blueTheme = defineTheme({
  id: "blue",
  label: "Blue",
  extends: shadcnTheme.spec,
  tokens: {
    light: {
      primary: "oklch(0.546 0.245 262.881)",
      "primary-foreground": "oklch(0.985 0 0)",
    },
    dark: {
      primary: "oklch(0.707 0.165 254.624)",
      "primary-foreground": "oklch(0.205 0 0)",
    },
  },
});

selectTheme(blueTheme);
```

- `defineTheme` takes another theme's `.spec` as `extends`; omitted fields are inherited. It can patch `tokens` (both `light` and `dark` appearances must keep the same keys), `tokens.radius` (`control`, `container`, `modal`, `curve`), `seeds` (`radius`, `controlHeight`, `duration`), `materials`, `surfaces`, `controls`, and `accent` (`"theme"` or `"system"`).
- `selectTheme(null)` returns to the theme the app was built with. `nativeTheme()` from `shadcn-nsh/themes/native` picks Apple on iOS/macOS, Material on Android, WinUI 3 on Windows, and NSH Gallery elsewhere.
- With the CLI, `add theme-<id>` writes one extra theme as a sparse `themes/<id>.ts` `defineTheme()` delta that the app can pass to `selectTheme`; it does not overwrite the build-time theme. `init --theme <id>` builds the app on that theme instead.
- `theme.json` is the build-time layer read by NSH and Tailwind: `cssVars.theme` (fonts, `radius`, `radius-md`, `radius-lg`, `radius-xl`, `scrim`) and color roles in `cssVars.light` / `cssVars.dark`. Edit keys rather than replacing the set. Surfaces, materials, controls, metrics, and motion live on the theme spec (`themes/<id>.ts` after a copy), not in `theme.json`.
- Components and app code read roles through `colors`, `resolveSurface()`, `control()`, and `shape` from `@/lib/ui/theme` (or `shadcn-nsh/theme` with `nshm`). Do not copy a role into a module-level constant or read it once at module load; read theme roles during render or inside a getter so `selectTheme()` and light/dark switches update the next render.
- To remember a user's theme, accent, appearance, or language, use `createPreferences` (see the customizing guide); await `restore()` at startup before mount.

### Design a theme

Go from the broad to the exact, and stop when it looks right:

1. **Base.** Extend the built-in theme nearest the wanted look.
2. **Axes.** State the `paradigm` axes that differ: `corner`, `size`, `border`, `borderContrast`, `shadow`, `speed`, `bounce`, `interaction`. `seeds` moves the radii, the control height or the timing by a number.
3. **Colors.** Patch `tokens.light` and `tokens.dark` with the same keys. Name a color for its role, never for a component. Give each fill its `-foreground`, and keep text at 4.5:1 or more.
4. **Surfaces.** Give a role an opaque `background` first, since that is what shows where the system draws no material; then a `material` by name if it should be translucent.
5. **Controls.** State a control's own fields last, and only where it departs from the rest.

Look at the result in light and dark, with a pointer and on touch (44 points or more to press). Never branch on `theme.id`: a look that differs between themes is a value in the theme. What each axis value sets is in [references/customizing.md](references/customizing.md); every role, surface and material is in [references/theme.md](references/theme.md).

## Icons

- `lib/ui/icons.tsx` ships the built-in UI icon nodes; components draw them without a runtime `lucide` package.
- `Icon` from `@/lib/ui/icons` accepts an `IconSource`: an `IconNode` compatible with `lucide`, or a string image source such as an `nsh-icon` set's SVG `data:` URI. Props: `icon`, `size` (default `20`), `tint`, `weight` (default `2`), `fill` (default `false`).
- Components that draw icons expose glyph helpers (`buttonGlyph`, `iconButtonGlyph`, `roundButtonGlyph`, `toggleGlyph`, `menuItemGlyph`) so icon size and tint match the surrounding label. Props that take an icon (for example `SelectTrigger`'s `icon`, `Alert`'s, `MarkerIcon`'s) accept `IconSource` directly.
- For external icon sets, add the set (`nsh-icon`, `nsh-icon-lucide`, …) and pass its icon value anywhere an `IconSource` is accepted. A string image follows the same size and tint through its alpha; node-only features such as `weight`, `fill`, and RTL mirroring do not apply to strings.
- Native menu items take an image, not a view: use `iconImage(iconNode, options?)` from `@/lib/ui/icons` (`options.weight` defaults to `2`; `options.ink` defaults to `"currentColor"`).
- The terminal is best effort: `Icon` draws the common ones (check, ×, chevrons, plus, minus, …, star) as a text glyph there and nothing for the rest.

## Styling rules for apps

- **No color literals in app or component code.** Everything outside theme definitions (`theme.json` and `themes/<id>.ts`) uses theme roles/tokens (`colors`, `resolveSurface()`, `control()`, `shape`, etc.). Add a missing role to the theme rather than writing a hex, RGB, HSL, oklch, or palette value at the call site.
- **Do not style component internals.** Don't wrap or reach into a component's DOM to paint its content or states. Overrides on a component use only its `class` / `style` props (and documented style props like `hoverStyle`). For variants, sizes, or behavior changes, add or change the variant/look in the copied component — never per-screen CSS hacks.
- **Missing capability: edit the copied component.** With copy-into-app, the file is yours: the public shell (exports, props, parts) is at the top, and private `*Look` helpers are at the bottom. Change the shell for API/structure, the private look for one control's appearance, or shared helpers in `lib/ui/`. Keep `nsh/base` behavior props intact.
- **Behavior stays in `nsh/base`.** Keyboard navigation, focus, dismissal, and accessibility are provided by `nsh/base`; do not reimplement them in app code. If a base capability is missing or wrong, report it to NSH rather than faking it in a component shell.
- **After an update**, run `npx shadcn-nsh@latest diff` to see how the app's copies drifted (`outdated` still matches the install record, `changed` is your edit). `npx shadcn-nsh@latest update` refreshes outdated files. `update <name> --overwrite` replaces a file you changed. `theme.json` only gains keys it lacks; your colors stay, and `--overwrite` does not replace them.
- Look at the copied component before editing it, and check its reference page (`references/components/<id>.md`) for the current props, parts, and examples. For deeper theme keys and overrides, read the [theme specification](references/theme.md) and [customizing guide](references/customizing.md).
