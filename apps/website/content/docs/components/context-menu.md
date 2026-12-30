---
title: Context Menu
description: A menu at the pointer, on the shared menu look.
related: [menu]
component: true
demo: context-menu
---

## Installation

```npm
npx shadcn-nsh@latest add context-menu
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { ContextMenu } from "shadcn-nsh/context-menu";
```

## Usage

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
```

```tsx
<ContextMenu>
  <ContextMenuTrigger>
    <View>Right click here</View>
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem onSelect={() => {}}>Copy</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

A secondary click or a long press opens the menu. For a menu from a button, use [Menu](/components/menu).

## Composition

Use the following composition to build a `ContextMenu`:

```text
ContextMenu
├── ContextMenuTrigger
└── ContextMenuContent
    ├── ContextMenuHeader
    ├── ContextMenuGroup
    │   ├── ContextMenuGroupLabel
    │   ├── ContextMenuItem
    │   │   └── ContextMenuShortcut
    │   ├── ContextMenuCheckboxItem
    │   └── ContextMenuRadioGroup
    │       └── ContextMenuRadioItem
    ├── ContextMenuSeparator
    └── ContextMenuSub
        ├── ContextMenuSubTrigger
        └── ContextMenuSubContent
```

## Examples

### A surface

```tsx
<ContextMenu>
  <ContextMenuTrigger>
    <View style={{ height: 150 }}>Right click or hold</View>
  </ContextMenuTrigger>
  <ContextMenuContent collisionPadding={8}>
    <ContextMenuItem onSelect={() => copy()}>Copy</ContextMenuItem>
    <ContextMenuItem onSelect={() => paste()}>Paste</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

### Separator and a destructive item

```tsx
<ContextMenuItem onSelect={() => cut()}>Cut</ContextMenuItem>
<ContextMenuSeparator />
<ContextMenuItem destructive onSelect={() => remove()}>
  Delete
</ContextMenuItem>
```

### A title above the rows

```tsx
<ContextMenuContent>
  <ContextMenuHeader>Report.pdf</ContextMenuHeader>
  <ContextMenuItem onSelect={() => rename()}>Rename</ContextMenuItem>
</ContextMenuContent>
```

### Keep it open

```tsx
<ContextMenuItem closeOnSelect={false} onSelect={() => setPinned(!pinned())}>
  <Text style={menuItemLabel()}>{() => (pinned() ? "Unpin" : "Pin")}</Text>
</ContextMenuItem>
```

### A checkable row and its neighbours

```tsx
<ContextMenuCheckboxItem checked={pinned()} onCheckedChange={(checked) => setPinned(checked)}>
  Pin
</ContextMenuCheckboxItem>
<ContextMenuItem inset onSelect={() => cut()}>Cut</ContextMenuItem>
<ContextMenuItem inset onSelect={() => copy()}>Copy</ContextMenuItem>
```

### One value out of a group

```tsx
<ContextMenuRadioGroup value={sort()} onValueChange={(value) => sort.set(value)} label="Sort by">
  <ContextMenuRadioItem value="Name">Name</ContextMenuRadioItem>
  <ContextMenuRadioItem value="Date">Date</ContextMenuRadioItem>
</ContextMenuRadioGroup>
```

### One handler for the rows

```tsx
<ContextMenuContent onAction={(value) => run(value)}>
  <ContextMenuItem value="copy">Copy</ContextMenuItem>
  <ContextMenuItem value="paste">Paste</ContextMenuItem>
</ContextMenuContent>
```

### From the keyboard

```tsx
<ContextMenuTrigger>
  <View focusable accessibilityLabel="Messages">
    Right click here
  </View>
</ContextMenuTrigger>
```

`nsh/base` opens the menu on Shift+F10 or the context-menu key while the area has focus, so give the view the trigger wraps a `focusable`.

### The platform's own menu

`ContextMenuContent` keeps `nsh/base`'s `items`, `title`, `preview` and `presentation`. With `items`, iOS and Android show the system's own menu in place of the children you wrote, and `onSelect(id, details)` reports the row it chose; written as parts, the rows are the library's on every platform.

### A sheet and its grabber

```tsx
<ContextMenuContent
  presentation="sheet"
  grabberContent={<Text>Drag down</Text>}
  grabberAccessibilityLabel="Resize menu"
>
  <MenuItem onSelect={copy}>Copy</MenuItem>
</ContextMenuContent>
```

### Open change

```tsx
<ContextMenu onOpenChange={(open, { reason }) => log(open, reason)}>…</ContextMenu>
```

`ContextMenuShortcut` (the same `MenuShortcut`) and a row's `command` draw the shortcut from the app's `keymap`, and `shortcut` overrides it; they only show the keys, so the app binds the action itself. `closeOnPressOutside` defaults to `true`, so a press outside closes the content; `false` keeps it open and reports the press to `onCancel`.

## API

Items, separators, labels and submenus are re-exported as `ContextMenu*` parts from Menu; `ContextMenuCheckboxItem` reports `onCheckedChange(checked, details)`, and a `ContextMenuRadioGroup` owns the one `value` its `ContextMenuRadioItem`s choose from. `ContextMenuContent`'s `onSelect(id, details)` reports the row a platform menu chose, with `details.reason: "none"`, while `onAction(value, details)` takes the `value` of any row pressed. A row reports its press alone through `onSelect(details)`.

| Part                 | Props                                                                                                                                                                                                                                                                             | Description                                                                                           |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `ContextMenu`        | `open`, `defaultOpen`, `disabled`, `onOpenChange(open, details)`, `onOpen`, `onClose`, `onCancel`                                                                                                                                                                                 | Open state and the trigger slot                                                                       |
| `ContextMenuTrigger` | `children`, and every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                                                                                                                                                                 | Secondary click or long press; wraps its children in a `View` when it has a look or a name of its own |
| `ContextMenuContent` | every `nsh/base` ContextMenu prop but open state, `disabled`, `trigger`, `children`, `offset`, `margin`, `onSelect` and the lifecycle callbacks; `sideOffset` (default 4), `collisionPadding`, `onSelect(id, details)`, `onAction(value, details)`, `popupStyle`, `backdropStyle` | The popup or sheet                                                                                    |
| `ContextMenuHeader`  | `children`; every view prop                                                                                                                                                                                                                                                       | What stays above the rows: a title, or an element of the app's own                                    |
| `ContextMenuItem` …  | as the Menu counterparts                                                                                                                                                                                                                                                          | Rows, labels, separators and submenus                                                                 |

### ContextMenu

<!-- api:ContextMenu -->

| Prop           | Type                                                                           | Default |
| -------------- | ------------------------------------------------------------------------------ | ------- |
| `open`         | `boolean \| null`                                                              |         |
| `defaultOpen`  | `boolean`                                                                      |         |
| `disabled`     | `boolean`                                                                      |         |
| `children`     | `JSX.Element`                                                                  |         |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<ContextMenuOpenChangeReason>) => void` |         |
| `onOpen`       | `() => void`                                                                   |         |
| `onClose`      | `() => void`                                                                   |         |
| `onCancel`     | `() => void`                                                                   |         |

<!-- /api -->

### ContextMenuContent

<!-- api:ContextMenuContent -->

| Prop                        | Type                                              | Default |
| --------------------------- | ------------------------------------------------- | ------- |
| `presentation`              | `MenuPresentation`                                |         |
| `grabber`                   | `boolean`                                         |         |
| `grabberClass`              | `string \| null`                                  |         |
| `grabberStyle`              | `StyleProp<ViewStyle>`                            |         |
| `grabberContent`            | `JSX.Element`                                     |         |
| `grabberAccessibilityLabel` | `string \| null`                                  |         |
| `onSelect`                  | `(id: string, details: ChangeDetails) => void`    |         |
| `onAction`                  | `(value: string, details: ChangeDetails) => void` |         |
| `children`                  | `JSX.Element`                                     |         |

<!-- /api -->

Every row closes the menu when chosen, a checkable one too; `closeOnSelect={false}` leaves it up. `inset` gives plain rows the checkable row's mark room, and `ContextMenuGroupLabel` and `ContextMenuSubTrigger` take it as well.

### ContextMenuTrigger

<!-- api:ContextMenuTrigger -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->
