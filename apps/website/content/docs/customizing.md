---
title: Customizing
description: Derive a theme with defineTheme, or change a copied component's shell and its private look.
---

Two kinds of change. A theme reaches every component; a copied file reaches that component. The TSX `nshm` install copies nothing, so its appearance changes go through [Custom themes](#custom-themes); editing a shell or a look is the copy-into-app path in [Customizing copied components](#customizing-copied-components).

## Custom themes

A theme is a `ThemeSpec` compiled by `defineTheme()`. Pass another theme's `spec` as `extends` and state only what you change. `selectTheme()` applies the result while the app runs. `selectTheme(null)` returns to the theme the app was built with. To tune a theme live — base, seeds, colors, paradigm, materials and fonts — and copy its `defineTheme()` source, use the [Theme Studio](/studio).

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

`extends` is the theme's `spec`, not the `AppTheme` wrapper. Fields you leave out are kept. Omitting `tints` uses the derived tints. A radius change is the same kind of patch: `tokens.radius` is `control`, `container`, `modal`, and `curve` (`"continuous"` or `"circular"`).

`accent` chooses where `primary` comes from: `"theme"` (the default) uses the theme palette, while `"system"` follows the platform's system accent color and keeps the theme palette where the platform reports none and on the web. Apple, Material and WinUI 3 use `"system"`; `nsh-gallery` and `shadcn` use `"theme"`. A patch that states `tokens.light.primary` or `tokens.dark.primary` resolves to `"theme"`, so your colour wins, unless it also sets `accent: "system"`. Derived colors (`primary-foreground`, `primary-ink`, `ring` and `primary` tints) follow the resolved primary, with contrast checked against the theme surfaces. System controls take the same primary through NSH's `accentColor`.

To let the user choose instead, pass the accent beside the theme: `selectTheme(apple, "#af52de")`, or `"theme"` or `"system"`. A color is taken as the primary in both appearances and derives the same colors. [Keep the user's choice](#keep-the-users-choice) stores it.

```tsx
const followSystem = defineTheme({
  id: "follow-system",
  label: "Follow system",
  extends: shadcnTheme.spec,
  accent: "system",
});
```

For a whole-family change, state one or more of the eight `paradigm` axes. An omitted axis keeps the base theme's fields.

| Axis             | Value       | What it sets                                                       |
| ---------------- | ----------- | ------------------------------------------------------------------ |
| `corner`         | `none`      | Square everywhere                                                  |
|                  | `sm`        | Radii 4, 4 and 6 (control, container, modal)                       |
|                  | `md`        | Radii 8, 12 and 14                                                 |
|                  | `lg`        | Radii 12, 16 and 20                                                |
|                  | `full`      | Capsule buttons, badges and tabs; containers keep the base's radii |
| `size`           | `sm`        | Controls 24 high with a pointer, 40 on touch                       |
|                  | `md`        | 28 and 44                                                          |
|                  | `lg`        | 36 and 52, with wider padding                                      |
| `border`         | `thin`      | Half-point hairlines                                               |
|                  | `regular`   | One-point hairlines                                                |
| `borderContrast` | `low`       | Translucent edges on cards, panels, fields and choices             |
|                  | `high`      | The solid `border` colour on the same edges                        |
| `shadow`         | `none`      | No shadows; edges alone separate                                   |
|                  | `sm`        | A faint lift                                                       |
|                  | `md`        | Cards and panels float softly                                      |
|                  | `lg`        | Deeper shadows on the same surfaces                                |
| `speed`          | `off`       | 40 to 220 ms, and the theme switches at once                       |
|                  | `fast`      | 80 to 400 ms, and the theme fades                                  |
|                  | `normal`    | 120 to 500 ms, and the theme dissolves                             |
|                  | `slow`      | 160 to 720 ms, and the theme wipes from a point                    |
| `bounce`         | `none`      | No springs                                                         |
|                  | `low`       | Springs that barely overshoot                                      |
|                  | `high`      | Springs that overshoot a little; a press stretches                 |
| `interaction`    | `tint`      | Hover and press wash the control                                   |
|                  | `underline` | Fields show their bottom edge only, and focus thickens it          |
|                  | `lift`      | A pressed control shrinks and rises a point                        |
|                  | `ring`      | Focus is a ring, two points off the control                        |

`speed` changes timing only and `bounce` changes springs and press deformation only, so the two compose. `interaction` wins the press over `bounce`. `corner` does not change `tokens.radius.curve`, and no axis sets a material: give one per role in `surfaces`.

```tsx
const paperTheme = defineTheme({
  id: "paper",
  label: "Paper",
  extends: shadcnTheme.spec,
  paradigm: { corner: "sm", shadow: "none", borderContrast: "high", speed: "fast" },
});
```

`defineTheme` lays the parts in this order, the later over the earlier: `extends`, `paradigm`, `seeds`, then the fields the call states itself.

For a brand tweak that moves a whole family at once, pass `seeds`: `radius` sets the control radius and shifts `container`, `modal` and every control corner by the same delta; `controlHeight` sets the `md` control height (a number for the pointer tier, or `{ pointer, touch }`); `duration` sets `motion.base.duration` in ms and scales every timing and the theme switch by the same ratio. Seeds derive from the expanded `extends` spec, and fields you state explicitly still win.

```tsx
const squareTheme = defineTheme({
  id: "square",
  label: "Square",
  extends: shadcnTheme.spec,
  seeds: { radius: 4, controlHeight: 32, duration: 200 },
});
```

A surface's `material` is a name from the shared material table in `packages/theme/materials.ts`: `clear`, `regular`, `thick`, `glass`, `glass-clear`, `glass-tinted`, `glass-frosted` or `glass-bar`. The table maps each name to the platform's own material (system glass, iOS `backdropMaterial`, macOS material, WinUI acrylic opacity) and its optional tint. A theme overrides a few fields of an existing material without changing the others:

```tsx
import { defineTheme } from "shadcn-nsh/theme";
import apple from "shadcn-nsh/themes/apple";

const glassTheme = defineTheme({
  id: "glass",
  label: "Glass",
  extends: apple.spec,
  materials: {
    regular: {
      ios: "regular",
      macos: "popover",
      windows: { opacity: { light: 0.82, dark: 0.94 } },
      tint: { color: "card", alpha: 0.4 },
    },
  },
  surfaces: {
    overlay: { material: "regular" },
    modal: { material: "thick" },
  },
});
```

`ThemeSpec.materials` can override fields of existing material names (`glass`, `ios`, `macos`, `windows`, `tint`); unknown names and fields are rejected by `defineTheme()`. A material with no tint draws the system material as-is; a tinted material requires its tint, laid over the `glass` role background, to keep the role's ink and `muted-foreground` at 4.5:1. Built-in materials and their platform values are listed in [Theme specification](./theme#material).

With the CLI, the same call lives in a file the app owns: `npx shadcn-nsh@latest add theme-shadcn` writes `themes/shadcn.ts`, a sparse `defineTheme()` delta beside the build-time theme. Import that module and pass it to `selectTheme`. `init --theme <id>` builds the app on that theme instead. See [Themes](./themes).

`nativeTheme()` from `shadcn-nsh/themes/native` returns Apple on iOS and macOS, Material on Android, WinUI 3 on Windows, and NSH Gallery elsewhere:

```tsx
import { selectTheme } from "shadcn-nsh/theme";
import nativeTheme from "shadcn-nsh/themes/native";

selectTheme(nativeTheme());
```

### Keep the user's choice

`selectTheme`, `setColorScheme` and `setLocale` last while the app runs. `createPreferences` keeps the theme, the accent, the appearance and the language the user chose and brings them back at the next start. What the app offers is plain data: a settings screen lists its options from it, and an agent can read or send the same JSON. The choices are kept as one JSON object under one `Storage` key: `storage.json` in the app's data directory on macOS, iOS, Windows, Linux and Android, `localStorage` on the web. Install it with `npx shadcn-nsh@latest add preferences`; as a TSX module it comes from `shadcn-nsh`.

```tsx
import { createPreferences } from "@/lib/ui/preferences";
import apple from "@/themes/apple";
import { nativeTheme } from "@/themes/native";

export const preferences = createPreferences(
  {
    key: "preferences",
    theme: { options: ["native", "apple"], default: "native" },
    accent: { options: ["system", "#007aff", "#af52de"], default: null },
    appearance: { default: "system" },
    locale: { options: ["en", "zh"], default: null },
  },
  { theme: (id) => (id === "apple" ? apple : nativeTheme()) },
);

await preferences.restore();
```

Await `restore()` at the top of the entry, before `mount`: `Storage` answers with a promise, and the first frame then draws in the kept choices, with a theme the app loads on demand already there. Without `await`, the first frame shows the defaults and switches when storage answers. `preferences.value()` reads the choices in effect, and `preferences.set({ theme: "apple" })` applies one at once and keeps the set. A kept choice the app no longer offers falls back to its default. `null` as the language follows the device's. An accent is `"theme"` (the theme's own palette), `"system"` (the platform's accent) or a color every theme takes as its primary; `null` is what each theme states itself. Another tab of the app on the web follows a choice one tab keeps. The window material is not a preference of its own: it follows the theme.

### What the build writes

`theme.json` is the layer NSH and Tailwind read: `cssVars.theme` (fonts, `radius`, `radius-md`, `radius-lg`, `radius-xl`, `scrim`) and the same color roles in `cssVars.light` and `cssVars.dark`. `MEDIA_GROUND` and `MEDIA_INK` are constants in `lib/ui/media.ts`, not theme keys. Edit keys, and keep the set. Both appearances need the same keys. Components refer to roles by name.

In this repository, `bun run theme:build` exports `theme.json`, `DESIGN.md` and the two `.tokens.json` files from the resolved spec. They are generated: change the TypeScript spec, then run the build. [Theme specification](./theme#files) lists every export.

An app that only needs different colors can edit the copied `theme.json`. A later `add` merges keys the file lacks and keeps values you changed, unless you pass `--overwrite`. Surfaces, controls, metrics, and motion are not in `theme.json`. Those stay on the spec, in `themes/<id>.ts` after a copy, or in the module `nshm` resolves. [Theme specification](./theme) lists the roles. [Architecture](./architecture) is the two-layer contract.

```json
{
  "cssVars": {
    "theme": {
      "font-sans": "system-ui",
      "font-mono": "monospace",
      "radius": "8px",
      "radius-md": "8px",
      "radius-lg": "12px",
      "radius-xl": "14px"
    },
    "light": { "background": "#f6f6f9", "primary": "#c6ef6a" },
    "dark": { "background": "#16191f", "primary": "#c4ec6a" }
  }
}
```

## Customizing copied components

`init` and `add` copy files into the app; after that they are the app's own. Public component shells sit at the top of each file and component-private `*Look` helpers at the bottom: change the shell to add a prop or a part, and the private look to restyle that control. A look other files need is public — a whole style API an app or another component composes (`buttonLook`, `iconButtonLook`, `menuItemLook`, and the `toggleSizes` table), listed with its reason in the guard's allowlist — or it lives in `lib/` (`fieldLook`, `choiceLook`, `calendarLook`, the disclosure row), as does shared geometry that is not a whole style API.

| Change                  | Where                                                      | Reaches                                    |
| ----------------------- | ---------------------------------------------------------- | ------------------------------------------ |
| Colors, radii, surfaces | `theme.json`, and `themes/<id>.ts` for the spec            | every component                            |
| One control's look      | the private look at the bottom of `components/ui/<id>.tsx` | that control's variants, sizes, and states |
| Structure or API        | the public shell at the top of the same file               | that component's props and parts           |

In a monorepo, component files live under `packages/ui/` instead of the app root. The theme readers are still `lib/ui/`.

### Colors, radii, and the spec

`theme.json` holds the colors for both appearances, the three layer radii (`radius-md`, `radius-lg`, `radius-xl`, with `radius` equal to `radius-md`), the fixed `scrim`, and `font-sans` / `font-mono`. `MEDIA_GROUND` and `MEDIA_INK` live in `lib/ui/media.ts` as constants. Every component reads them through `lib/ui/theme.ts`.

```tsx
import { colors, control, shape } from "@/lib/ui/theme";
```

With `nshm` the same values are `import { colors, control, shape } from "shadcn-nsh/theme"`.

What `theme.json` does not carry is the spec's depth: the seven `surfaces` (card, chrome, inset, overlay, modal, hint, glass — each a fill, gradient, shadow, edges, material), `feedback` (hover, press, focus, disabled, passive), `controls` (the `primary` and `raised` control faces, a switch's track, a field's focus line), and `metrics` (sizes per input tier). `add theme-<id>` installs that spec as `themes/<id>.ts`. A field a surface leaves out is a neutral (no gradient, no material, no shadow). A shadow names a step of the theme's own `elevation` scale rather than writing a shadow literal. State a device-dependent size twice, under `pointer` and `touch`, with the same keys.

### One control's look

A look turns a `variant`, a `size`, a `tone`, and a state into the props `nsh/base` draws with. In a copied file the private helpers sit below the public shell. Change a height, a radius, or a hover fill there, and keep the props the base control reads. Helpers only that file uses stay private.

Controls whose shape varies by platform (`checkbox`, `switch`, `slider`, `radio-group`, `progress`, `spinner`, `calendar`, `sheet`) read the theme's control geometry through `control("switch")`, `control("slider")`, `control("choice")`, and `control("field")`.

### Structure and API

The shell is the component and its parts, above the look. It reads props, spreads the look, and gives a composite its roles.

```tsx
// components/ui/button.tsx — public shell, top of the file
export function Button(props: ButtonProps) {
  /* ... */
}
export function IconButton(props: IconButtonProps) {
  /* ... */
}
```

```tsx
// components/ui/dialog.tsx
export function Dialog(props: DialogProps) {
  /* ... */
}
export function DialogTrigger(props: DialogTriggerProps) {
  /* ... */
}
export function DialogContent(props: DialogContentProps) {
  /* ... */
}
```

Change the shell to change which props a component takes, which parts it exports, and how they nest. A new prop is read in the shell and passed to the base control. Keep the caller's `style`, `hoverStyle`, and other style props after the look's, so they still win. Behavior — keyboard, focus, dismissal — stays in `nsh/base`. The shell passes those props through. See [nsh.dev/elements](https://nsh.dev/elements).

### After an update

`update` replaces a file you have not edited since it was installed, and keeps one you have. `diff` shows the lines and marks each file `outdated` or `changed`. `update <name> --overwrite` replaces a file you changed.

```npm
npx shadcn-nsh@latest diff
npx shadcn-nsh@latest update
npx shadcn-nsh@latest update button --overwrite
```

`theme.json` is the exception: a file that only lacks keys is merged, and customized values are kept. `update --overwrite` does not replace them either.
