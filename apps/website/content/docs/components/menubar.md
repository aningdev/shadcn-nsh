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

It draws the menu the app registered with `Menu.setApplicationMenu`, so it takes no children: the
rows are [`Menu`](/components/menu)'s and the items, shortcuts, checks, separators and submenus are
the platform's menu data. `menubarItems` resolves each item's `command` through
`keymap.keystrokesFor(command)`, taking its first keystroke as the shortcut at every nesting level
unless an explicit `shortcut` is given; an unbound command shows no shortcut.

## Examples

### Styles of its own

```tsx
<TitleBar>
  <Menubar titleClass="px-2" itemClass="min-h-6" />
  <Text style={{ flex: 1 }}>Notes.nsh</Text>
</TitleBar>
```

Each class slot adds the app's classes after the look's.

### A menu of the app's own

```tsx
<Menubar accessibilityLabel="Application menu" />
```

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

Name a `command` on a `MenubarMenuItem` and let the keymap own the keystroke; write `shortcut` only for a shortcut no keymap action has.

## API

`Menubar` takes every `nsh/base` MenuBar prop except the six class slots, and takes no `children`:
the app's menu holds the items. `titleClass` styles the bar's titles, `popupClass` the menus'
surfaces, `itemClass` their rows, `shortcutClass` a row's trailing note, `checkClass` the mark before a
checked label and `separatorClass` the lines between groups. It draws on Windows and Linux desktops;
macOS keeps the application menu in the system menu bar and a phone has none, so it draws nothing
there.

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
