---
title: Context Menu
description: A menu at the pointer, on the shared menu look.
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

## Composition

Use the following composition to build a `ContextMenu`:

```text
ContextMenu
├── ContextMenuTrigger
└── ContextMenuContent
    ├── ContextMenuGroup
    │   ├── ContextMenuLabel
    │   ├── ContextMenuItem
    │   │   └── ContextMenuShortcut
    │   ├── ContextMenuCheckboxItem
    │   └── ContextMenuRadioItem
    ├── ContextMenuSeparator
    └── ContextMenuSub
        ├── ContextMenuSubTrigger
        └── ContextMenuSubContent
```

## Examples

### A surface

Any view can be the trigger; the menu opens at the pointer on a secondary click or a long press.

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

`ContextMenuContent`'s `onSelect` reports the row the system's own menu chose, from its `items`: its
`id`, and `details` (`reason: "none"`: a platform menu carries no reason for a choice). A row is
itself the choice, so `ContextMenuItem` and its checkable siblings report the press alone,
`onSelect(details)`.

### Separator and a destructive item

```tsx
<ContextMenuItem onSelect={() => cut()}>Cut</ContextMenuItem>
<ContextMenuSeparator />
<ContextMenuItem destructive onSelect={() => remove()}>
  Delete
</ContextMenuItem>
```

### Keep it open

`closeOnSelect={false}` leaves the menu up for a toggle inside it.

```tsx
<ContextMenuItem closeOnSelect={false} onSelect={() => setPinned(!pinned())}>
  <Text style={menuItemLabel()}>{() => (pinned() ? "Unpin" : "Pin")}</Text>
</ContextMenuItem>
```

### A checkable row and its neighbours

A checkable row keeps its mark's room whether it is checked or not, so its label stays put as it
is toggled. `inset` gives the plain rows of the same menu that room too, and their labels line up
with it. `ContextMenuLabel` and `ContextMenuSubTrigger` take it as well.

```tsx
<ContextMenuItem checked={pinned()} closeOnSelect={false} onSelect={() => setPinned(!pinned())}>
  Pin
</ContextMenuItem>
<ContextMenuItem inset onSelect={() => cut()}>Cut</ContextMenuItem>
<ContextMenuItem inset onSelect={() => copy()}>Copy</ContextMenuItem>
```

### Open change

```tsx
<ContextMenu onOpenChange={(open, { reason }) => log(open, reason)}>…</ContextMenu>
```

## API

Row and popup looks come from Menu. Items, separators, labels and submenus are re-exported as `ContextMenu*` parts. There is no radio-group part: a `ContextMenuGroup` holds the rows, and each `ContextMenuRadioItem` carries its own `checked`.

| Part                 | Props                                                                                                                                                                            | Description                                                                                           |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `ContextMenu`        | `open`, `defaultOpen`, `disabled`, `onOpenChange(open, details)`, `onOpen`, `onClose`, `onCancel`                                                                                | Open state and the trigger slot                                                                       |
| `ContextMenuTrigger` | `children`, and every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                                                                | Secondary click or long press; wraps its children in a `View` when it has a look or a name of its own |
| `ContextMenuContent` | every `nsh/base` ContextMenu prop but open state, `disabled`, `trigger` and the lifecycle callbacks; `sideOffset` (default 4), `collisionPadding`, `popupStyle`, `backdropStyle` | The popup or sheet                                                                                    |
| `ContextMenuItem` …  | as the Menu counterparts                                                                                                                                                         | Rows, labels, separators and submenus                                                                 |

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

| Prop       | Type                                           | Default |
| ---------- | ---------------------------------------------- | ------- |
| `onSelect` | `(id: string, details: ChangeDetails) => void` |         |
| `children` | `JSX.Element`                                  |         |

<!-- /api -->

### ContextMenuTrigger

<!-- api:ContextMenuTrigger -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->
