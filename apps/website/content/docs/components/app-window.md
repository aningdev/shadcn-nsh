---
title: AppWindow
description: "The app's window on the desktops: its menu bar from data, and the material behind its content."
component: true
demo: app-window
---

## Installation

```npm
npx shadcn-nsh@latest add app-window
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { AppWindow } from "shadcn-nsh/app-window";
```

## Usage

`AppWindow` wraps the app's root. It draws nothing of its own: on macOS, Windows and Linux it sets
the application menu and keeps the window's material in step with the theme. The phones and the web
have no window of the app's own, and there it only draws its children.

```tsx
import { AppWindow } from "@/components/ui/app-window";
```

```tsx
<AppWindow
  destinations={destinations}
  value={shown()}
  onValueChange={(id, details) => {
    if (details.reason === "reselect") stackOf(id).popToRoot();
    else shown.set(id);
  }}
  onSettings={() => shown.set("settings")}
>
  <AdaptiveNav destinations={destinations} value={shown()} onValueChange={…} stackOf={stackOf}>
    {(destination) => <Section id={destination.id} />}
  </AdaptiveNav>
</AppWindow>
```

### The menu bar

The menu is built from data (`appMenuItems`), in the platform's order:

| Menu    | What is in it                                                                      |
| ------- | ---------------------------------------------------------------------------------- |
| App     | macOS only: About, Settings… (⌘,), Hide, Hide Others, Show All, Quit               |
| File    | `fileMenu`'s rows; off macOS also Settings… and Quit                               |
| Edit    | Undo, Redo, Cut, Copy, Paste, Select All, as the system's own rows                 |
| View    | Enter Full Screen                                                                  |
| `menus` | The app's own menus, such as Format                                                |
| Go      | One row per destination, the one shown checked, ⌘1…⌘9 (Ctrl+1…9) on the first nine |
| Window  | Minimize, Zoom, Close                                                              |

A row of the Go menu reports `menuSelect`, or `reselect` for the destination already shown.

| Platform              | The menu                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| macOS                 | The system menu bar                                                                                                      |
| Windows               | The window's menu, while the title bar is the system's; a [`Menubar`](/docs/components/menubar) draws it in a hidden one |
| Linux                 | Not shown; its shortcuts still work, and a `Menubar` draws it                                                            |
| iOS, Android, the web | None                                                                                                                     |

A page's actions stay out of the menu bar unless the app puts them there: `navPageActionMenu`
turns the same `NavPageActionItem` data a page's header shows into a menu for `menus`.

### The window's material

`backdrop="theme"` (the default) follows the active theme's material (`windowBackdrop()`): Apple
asks for the sidebar glass, WinUI for Mica, and the other themes for none. A theme switch changes
the window with it. The material shows on macOS and Windows; `nsh.json`'s
`window` is only the window as it opens.

## Examples

### The app's own menus

```tsx
<AppWindow
  destinations={destinations}
  fileMenu={[{ label: "New Note", shortcut: "mod+n", onSelect: newNote }]}
  menus={[navPageActionMenu("Note", noteActions(), runNoteAction)]}
>
  <App />
</AppWindow>
```

### Setting the menu yourself

`appMenuItems(options)` gives the same rows, for an app that hands them to
`Menu.setApplicationMenu` itself; give `AppWindow` `menuBar={false}` then.

### A fixed material

```tsx
<AppWindow backdrop="window" titleBar={{ style: "hidden" }}>
  <App />
</AppWindow>
```

## API

| Part                | Props                                                                  | Description                        |
| ------------------- | ---------------------------------------------------------------------- | ---------------------------------- |
| `AppWindow`         | `destinations`, `value`, `fileMenu`, `menus`, `onSettings`, `backdrop` | The window's menu bar and material |
| `appMenuItems`      | `AppMenuOptions`                                                       | The application menu as data       |
| `navPageActionMenu` | `label`, `actions`, `onAction`                                         | A page's actions as one menu       |

### AppWindow

<!-- api:AppWindow -->

| Prop       | Type                           | Default   |
| ---------- | ------------------------------ | --------- |
| `menuBar`  | `boolean`                      | `true`    |
| `backdrop` | `"theme" \| Backdrop \| false` | `"theme"` |
| `titleBar` | `TitleBarOptions`              |           |
| `children` | `JSX.Element`                  |           |

<!-- /api -->
