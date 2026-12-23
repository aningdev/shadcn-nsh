---
title: Architecture
description: How nsh/base, the two-layer theme contract, and the component shells fit together, and how nshm and the CLI share one source.
---

Behavior stays in `nsh/base`. Appearance comes from the theme. The file you import, or copy, is a styled shell. The same source is published two ways, and neither way adds a third-party runtime dependency.

## Layers

| Layer                       | Owns                                                                                                            | You read it as                                                         |
| --------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `nsh/base`                  | Behavior, keyboard navigation, focus, dismissal, accessibility                                                  | The unstyled props. This library does not change them.                 |
| Theme, layer 1              | Tokens: both appearances, the radii, fonts, `scrim`; `MEDIA_GROUND` / `MEDIA_INK` are constants, not theme keys | `theme.json`, compiled from the spec                                   |
| Theme, layer 2              | `ThemeSpec`: surfaces and their materials, controls, metrics, elevation, feedback, motion                       | `defineTheme()` in `themes/<id>/index.ts`.                             |
| Component shells and `lib/` | The JSX you compose, and the helpers more than one component shares                                             | `shadcn-nsh/<name>`, or `components/ui/<name>` after the CLI copies it |

`nativeTheme()` picks a built-in theme from `platform.os`: Apple on iOS and macOS, Material on Android, WinUI 3 on Windows, and NSH Gallery everywhere else. `defineTheme({ extends })` derives a theme from one that already exists. [Customizing](./customizing) is the working example. [Theme specification](./theme) is the contract. [Themes](./themes) is each built-in theme's own spec.

## What a component file looks like

One component is one file. The public part is the top of the file. The private part is the bottom.

1. A one-line purpose, then imports.
2. **Public types.** `Variant`, `Size`, and `Props`. A control built on `nsh/base` starts from that control's props and adds its own axes.
3. **Public shell.** The JSX. The root passes `class`, `classList`, and `style` through. The caller's `class` is applied after the shell's own class (`joinClass`). Style props are arrays, and the caller's style is last, so it wins.
4. **Private look.** Unexported `*Look` helpers, sizes, and geometry live at the bottom.

Another file can use a look only when it is public (`buttonLook`, `iconButtonLook`, `menuItemLook`, `toggleSizes`) or lives in `lib/` (`fieldLook`, `choiceLook`, `calendarLook`). No component file re-exports `lib/`.

```tsx
export type ButtonProps = { variant?: "default" | "secondary" };

// Public shell. The caller's class and style come last.
export function Button(props: ButtonProps) {
  const look = buttonLook(() => props.variant);
  return (
    <BaseButton
      {...look}
      class={joinClass(look.class, props.class)}
      style={[look.style, props.style]}
    />
  );
}

// Private look. Read the theme here, in the getter, not once at module scope.
function quietFace() {
  return { backgroundColor: colors.muted };
}
```

Keyboard, focus, and dismissal stay in `nsh/base`.

## Appearance follows the theme, live

Read a color, a surface, or a control slot in JSX or in a getter: `colors.primary`, `resolveSurface({ role: "card" })`, `control("button")`. `selectTheme()` and the light/dark switch then update the next render.

Do not copy a theme value into a module-level constant, or into a `const` in the component body: it would not follow a theme switch.

The same shell serves pointer and touch. Heights, icons, padding, and hit targets come from the theme's `pointer` and `touch` tiers. Keep content inside the safe area with `env(safe-area-inset-*)` on padding and margin, and read `safeArea()` only when the layout does arithmetic with the inset.

## One source, two installs

|                 | TSX `nshm`                                                                         | Copy-into-app CLI                                                                                                                    |
| --------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Install         | `nsh add github:aningdev/shadcn-nsh`                                               | `npx shadcn-nsh@latest init`, then `add <name>`                                                                                      |
| What you import | `shadcn-nsh/<name>`, `shadcn-nsh/theme`, `shadcn-nsh/themes/<id>`                  | `@/components/ui/<name>` after the copy                                                                                              |
| npm             | None                                                                               | None for the components. An icon from `lucide` is the app's own dependency.                                                          |
| Editing         | Use the module as shipped. Change appearance with `defineTheme` and `selectTheme`. | The files are yours. `diff` shows the drift. `update` refreshes a file you have not edited. `update --overwrite` replaces your copy. |

The root `nsh.json` lists the exports: the component barrel, the theme runtime, each built-in theme, and every component. `public/r` is the registry the CLI copies from. Both are built from `packages/ui` and `packages/theme`.

`lib/ui/icons.tsx` ships 43 UI icons, so no component needs the `lucide` package. See [Icons](./icons).

## Where to go next

- [Getting started](./getting-started) installs either way.
- [CLI](./cli) is every command and flag.
- [Themes](./themes) is each built-in theme.
- [Customizing](./customizing) derives a theme and edits a copied component.
