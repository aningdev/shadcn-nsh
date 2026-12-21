---
title: Menubar
description: The application menu as a bar of titles in the app's title bar, on the shared menu look.
related: [menu]
component: true
demo: menubar
---

## Installation

```sh
npx shadcn-nsh@latest add menubar
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Menubar } from "shadcn-nsh/menubar";
```

## Usage

```tsx
import { Menu } from "nsh/desktop";

import { Menubar, menubarItems } from "@/components/ui/menubar";
```

```tsx
effect(() => {
  Menu.setApplicationMenu(
    menubarItems([
      { label: "File", submenu: [{ label: "New Window", command: "app::new", onSelect: open }] },
      { label: "View", submenu: [{ label: "Zoom In" }] },
    ]),
  );
});
```

```tsx
<TitleBar>
  <Menubar />
  <Text style={{ flex: 1 }}>Notes.nsh</Text>
</TitleBar>
```

It draws the menu the app registered, so it takes no children: the items, their shortcuts, checks, separators and submenus are the platform's menu data, and the rows are [`Menu`](/components/menu)'s. A title's fill and the rows inside follow `Menu`'s look, so a bar and a menu beside it wear the same surface.

`menubarItems` resolves an item's `command` through `keymap.keystrokesFor(command)`: when no explicit `shortcut` is given, the first keystroke becomes the item's shortcut (in the platform form the system menu reads), at every nesting level. An unbound command shows no shortcut, and an explicit `shortcut` wins.

It draws on Windows and Linux desktops; macOS keeps the application menu in the system's menu bar, and a phone has none: on those it draws nothing, so one layout works on every platform.

## Examples

### Styles of its own

```tsx
<TitleBar>
  <Menubar titleClass="px-2" itemClass="min-h-6" />
  <Text style={{ flex: 1 }}>Notes.nsh</Text>
</TitleBar>
```

Each class slot is the look's classes with the app's after them, so one rule restyles every title, row or separator and the theme still decides the rest.

### A menu of the app's own

```tsx
<Menubar accessibilityLabel="Application menu" />
```

The bar is the application menu, so its items, their shortcuts and their checks come from `Menu.setApplicationMenu`; a `Menubar` takes no rows of its own.

### Shortcuts from commands

```tsx
Menu.setApplicationMenu(
  menubarItems([
    {
      label: "Edit",
      submenu: [{ label: "Copy", command: "edit::copy", onSelect: copy }],
    },
  ]),
);
```

Name a `command` on a `MenubarMenuItem` and let the keymap own the keystroke; write `shortcut` only when the menu needs a shortcut no keymap action has.

## API

`Menubar` takes every `nsh/base` MenuBar prop, but the six class slots are its own look's: each one is the look's classes with the app's added after them, so a theme switch restyles them and an app only says how its bar differs. It takes no `children` — the app's menu holds the items.

`titleClass` styles the bar's quiet buttons, `popupClass` the menus' surfaces, `itemClass` their rows, `shortcutClass` a row's trailing note, `checkClass` the mark before a checked label and `separatorClass` the lines between groups. A title takes the button's open fill while its menu is open (`aria-expanded:`), as the trigger of a `Menu` does.

| Part      | Props                                                                                                                                           | Description                                                     |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `Menubar` | every `nsh/base` MenuBar prop but the six class slots; `titleClass`, `popupClass`, `itemClass`, `shortcutClass`, `checkClass`, `separatorClass` | The application menu as a bar of titles in the app's title bar. |

### Menubar

<!-- api:Menubar -->

| Prop             | Type             | Default |
| ---------------- | ---------------- | ------- |
| `titleClass`     | `string \| null` |         |
| `popupClass`     | `string \| null` |         |
| `itemClass`      | `string \| null` |         |
| `shortcutClass`  | `string \| null` |         |
| `checkClass`     | `string \| null` |         |
| `separatorClass` | `string \| null` |         |

<!-- /api -->
