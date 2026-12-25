---
title: Customizing
description: Derive a theme with defineTheme, or change a copied component's shell and its private look.
---

With the TSX `nshm` install, change the app's appearance through [Custom themes](#custom-themes). With copied files, you can also edit [the components themselves](#customizing-copied-components).

## Custom themes

A theme is a `ThemeSpec` compiled by `defineTheme()`. Pass another theme's `spec` as `extends` and state only what you change. `selectTheme()` applies the result at run time; `selectTheme(null)` returns to the app's build-time theme. [Theme Studio](/studio) tunes base, seeds, colors, paradigm, materials and fonts live and copies the `defineTheme()` source.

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

`extends` is the theme's `spec`, not the `AppTheme` wrapper. Omitted fields are kept. If you omit `tints`, the derived tints are used. A radius patch uses the same form: `tokens.radius` is `control`, `container`, `modal`, and `curve` (`"continuous"` or `"circular"`).

`accent` chooses where `primary` comes from. `"theme"` (the default) uses the theme palette. `"system"` follows the platform's system accent color and falls back to the theme palette where the platform reports none and on the web. Apple, Material and WinUI 3 use `"system"`; `nsh-gallery` and `shadcn` use `"theme"`. A patch that states `tokens.light.primary` or `tokens.dark.primary` resolves to `"theme"`, so your colour wins, unless it also sets `accent: "system"`. Derived colors (`primary-foreground`, `primary-ink`, `ring` and `primary` tints) follow the resolved primary, with contrast checked against the theme surfaces. System controls take the same primary through NSH's `accentColor`.

To let the user choose, pass `"theme"`, `"system"` or a color as the second argument to `selectTheme`, for example `selectTheme(apple, "#af52de")`. A color becomes `primary` in both appearances, and the derived colors follow from it. [Keep the user's choice](#keep-the-users-choice) stores it.

```tsx
const followSystem = defineTheme({
  id: "follow-system",
  label: "Follow system",
  extends: shadcnTheme.spec,
  accent: "system",
});
```

State one or more of the eight `paradigm` axes. An omitted axis keeps the base theme's fields.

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

`speed` changes timing only and `bounce` changes springs and press deformation only. `interaction` wins the press over `bounce`. `corner` does not change `tokens.radius.curve`. No axis sets a material; give one per role in `surfaces`. Apps do not choose materials or layers: put blocks in `Card`, panels inside your own `Overlay` or editor bubble in `PopoverPanel`, and let the theme own each role's material. A surface you draw yourself resolves through the theme's public `resolveSurface` (`platformProps` and `materialStyle` on a `View`).

```tsx
const paperTheme = defineTheme({
  id: "paper",
  label: "Paper",
  extends: shadcnTheme.spec,
  paradigm: { corner: "sm", shadow: "none", borderContrast: "high", speed: "fast" },
});
```

`defineTheme` lays the parts in this order, the later over the earlier: `extends`, `paradigm`, `seeds`, then the fields the call states itself.

Pass `seeds` to derive a family of values from one input: `radius` sets the control radius and shifts `container`, `modal` and every control corner by the same delta; `controlHeight` sets the `md` control height (a number for the pointer tier, or `{ pointer, touch }`); `duration` sets `motion.base.duration` in ms and scales every timing and the theme switch by the same ratio. Seeds derive from the expanded `extends` spec, and fields you state explicitly still win.

```tsx
const squareTheme = defineTheme({
  id: "square",
  label: "Square",
  extends: shadcnTheme.spec,
  seeds: { radius: 4, controlHeight: 32, duration: 200 },
});
```

A surface's `material` is a name from the shared material table in `packages/theme/materials.ts`: `clear`, `glass`, `mist`, `frosted`, `acrylic`, `smoked` or `mica`, or `null` to draw Solid. The table maps each name to the platform's own material (system glass, iOS `backdropMaterial`, macOS material), its CSS blur, saturation, opacity and optional tint. A theme overrides selected fields of an existing material:

```tsx
import { defineTheme } from "shadcn-nsh/theme";
import apple from "shadcn-nsh/themes/apple";

const glassTheme = defineTheme({
  id: "glass",
  label: "Glass",
  extends: apple.spec,
  materials: {
    acrylic: {
      ios: "regular",
      macos: "popover",
      blur: 26,
      saturate: 1.4,
      opacity: { light: 0.74, dark: 0.92 },
      tint: { color: "card", alpha: 0.4 },
    },
  },
  surfaces: {
    overlay: { material: "acrylic" },
    modal: { material: "mica" },
  },
});
```

`ThemeSpec.materials` overrides fields of existing material names (`glass`, `ios`, `macos`, `blur`, `saturate`, `opacity`, `tint`); `defineTheme()` rejects unknown names and fields. An untinted material draws the system material as-is and its CSS fill stays untinted. A tinted material requires its tint, laid over the layer background at the material opacity, to keep the role's ink at 4.5:1; the runtime and `bun run theme:contrast` enforce the reading and Linux floors. [Theme specification](./theme#material) lists the built-in materials and platform values.

`materialIntensity` sets how thick the theme's glass is, from `0` (clear) to `1` (thick); `0.5` is the material table as written. It moves `clear`, `glass`, `mist` and `frosted` and leaves the other materials alone. The app can change it at runtime, for example from a settings slider:

```tsx
import { materialIntensity, setMaterialIntensity } from "@/lib/ui/theme";

setMaterialIntensity(0.3); // clearer glass in the whole app
materialIntensity(); // 0.3
setMaterialIntensity(null); // back to the theme's own value
```

Popups, dialogs, toasts and tooltips keep the reading floors, so they change little. Bars and docks have no floor: under `0.5`, text on them can fall below 4.5:1 over a busy picture. The library does not store the value; keep it in your app's settings.

With the CLI, `npx shadcn-nsh@latest add theme-shadcn` writes `themes/shadcn.ts`, a sparse `defineTheme()` delta beside the build-time theme. Import it and pass it to `selectTheme`. `init --theme <id>` builds the app on that theme instead. See [Themes](./themes).

`nativeTheme()` from `shadcn-nsh/themes/native` returns Apple on iOS and macOS, Material on Android, WinUI 3 on Windows, and NSH Gallery elsewhere:

```tsx
import { selectTheme } from "shadcn-nsh/theme";
import nativeTheme from "shadcn-nsh/themes/native";

selectTheme(nativeTheme());
```

### Keep the user's choice

`selectTheme`, `setColorScheme` and `setLocale` last while the app runs. `createPreferences` saves the chosen theme, accent, appearance and language and restores them on the next start. Its options are plain data: a settings screen lists them, and an agent can read or send the same JSON. The choices are stored as one JSON object under one `Storage` key: `storage.json` in the app's data directory on macOS, iOS, Windows, Linux and Android, or `localStorage` on the web. Install it with `npx shadcn-nsh@latest add preferences`; as a TSX module it comes from `shadcn-nsh`.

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

- Await `restore()` at the top of the entry, before `mount`. Without `await`, the first frame shows the defaults.
- `preferences.value()` reads the choices in effect. `preferences.set({ theme: "apple" })` applies a change at once and keeps it.
- A kept choice the app no longer offers falls back to its default.
- `locale: null` follows the device.
- An accent is `"theme"` (the theme's palette), `"system"` (the platform's accent) or a color every theme takes as its primary. `null` keeps the value each theme states.
- On the web, a choice kept in one tab reaches the others.
- The window material follows the theme.

### What the build writes

`theme.json` is the layer NSH and Tailwind read: `cssVars.theme` (fonts, `radius`, `radius-md`, `radius-lg`, `radius-xl`, `scrim`, plus 85 height, icon, density, control, item, hit, type, stroke, focus and duration variables) and the same color roles in `cssVars.light` and `cssVars.dark`. `MEDIA_GROUND` and `MEDIA_INK` are constants in `lib/ui/media.ts`, not theme keys. Keep the key set; both appearances need the same keys. Components refer to roles by name.

In this repository, `bun run theme:build` generates `theme.json`, `DESIGN.md` and the two `.tokens.json` files from the resolved spec. Change the TypeScript spec, then run the build. [Theme specification](./theme#files) lists every export.

An app that only needs different colors, radii or metrics can edit the copied `theme.json`. A later `add` merges missing keys and keeps the values you changed, unless you pass `--overwrite`.

```json
{
  "cssVars": {
    "theme": {
      "font-sans": "system-ui",
      "font-mono": "monospace",
      "radius": "8px",
      "radius-md": "8px",
      "radius-lg": "12px",
      "radius-xl": "14px",
      "height-md": "40px",
      "height-md-touch": "48px"
    },
    "light": { "background": "#f6f6f9", "primary": "#c6ef6a" },
    "dark": { "background": "#16191f", "primary": "#c4ec6a" }
  }
}
```

`height-md` is the pointer tier and `height-md-touch` the touch tier; both are always present. Components read the edited value through `metrics.height.md`, and a class can name it directly (`<Button class="h-(--height-md)">`). **Editing `theme.json` changes the build-time theme only**: `selectTheme(theme)` replaces the whole theme rather than merging with the file, and the edit skips `defineTheme()`'s checks (4pt grid, touch no smaller than pointer). At runtime the token wins when it is a finite number; otherwise the spec value is used, so a missing or partial `theme.json` still works. The reverse holds too: if you edit one of these values in the build-time theme's copied spec, edit its `theme.json` key as well, as with colors and radii, or the old token still wins. See [Metrics, type and motion](./theme#metrics-type-and-motion) for every key.

## Customizing copied components

The copied files are the app's own.

| Change                           | Where                                                      | Reaches                                    |
| -------------------------------- | ---------------------------------------------------------- | ------------------------------------------ |
| Colors, radii, metrics, surfaces | `theme.json`, and `themes/<id>.ts` for the spec            | every component                            |
| One control's look               | the private look at the bottom of `components/ui/<id>.tsx` | that control's variants, sizes, and states |
| Structure or API                 | the public shell at the top of the same file               | that component's props and parts           |

In a monorepo, component files live under `packages/ui/` instead of the app root. The theme readers are still `lib/ui/`.

### Colors, radii, and the spec

Every component reads the theme through `lib/ui/theme.ts`:

```tsx
import { colors, control, shape } from "@/lib/ui/theme";
```

With `nshm` the same values are `import { colors, control, shape } from "shadcn-nsh/theme"`.

Surfaces, materials, elevation, `controls`, and the rest of `feedback` and `motion` stay in the spec. Metrics, type, focus width/offset and motion durations also compile to `theme.json` variables: the token wins when it is a finite number, otherwise the spec value is used. `add theme-<id>` installs the spec as `themes/<id>.ts`; [Theme specification](./theme) lists the fields. State each device-dependent size under both `pointer` and `touch`, with the same keys.

### One control's look

A look turns a `variant`, `size`, `tone` and state into the props `nsh/base` draws with. In a copied file the private helpers sit below the public shell; change a height, radius or hover fill there, and keep the props the base control reads. Helpers only that file uses stay private.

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

Change the shell to change which props a component takes, which parts it exports, and how they nest. A new prop is read in the shell and passed to the base control. Keep the caller's `style`, `hoverStyle` and other style props after the look's, so they win. Keyboard, focus and dismissal stay in `nsh/base`; the shell passes those props through. See [nsh.dev/elements](https://nsh.dev/elements).

### After an update

`update` replaces a file you have not edited since it was installed, and keeps one you have. `diff` shows the lines and marks each file `outdated` or `changed`. `update <name> --overwrite` replaces a file you changed.

```npm
npx shadcn-nsh@latest diff
npx shadcn-nsh@latest update
npx shadcn-nsh@latest update button --overwrite
```

`theme.json` is the exception: a file that only lacks keys is merged, and customized values are kept. `update --overwrite` does not replace them either.
