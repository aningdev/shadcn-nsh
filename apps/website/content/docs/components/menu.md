---
title: Menu
description: A menu of items, separators and submenus on the shared menu look.
component: true
demo: menu
---

## Installation

```npm
npx shadcn-nsh@latest add menu
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Menu } from "shadcn-nsh/menu";
```

## Usage

```tsx
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
```

```tsx
<Menu>
  <MenuTrigger>File ▾</MenuTrigger>
  <MenuContent>
    <MenuItem onSelect={() => {}}>New</MenuItem>
  </MenuContent>
</Menu>
```

## Composition

Use the following composition to build a `Menu`:

```text
Menu
├── MenuTrigger
└── MenuContent
    ├── MenuGroup
    │   ├── MenuLabel
    │   ├── MenuItem
    │   │   └── MenuShortcut
    │   ├── MenuCheckboxItem
    │   └── MenuRadioItem
    ├── MenuSeparator
    └── MenuSub
        ├── MenuSubTrigger
        └── MenuSubContent
```

## Examples

### Checkbox and radio

```tsx
<MenuCheckboxItem checked={on} closeOnSelect={false} onSelect={toggle}>
  Show sidebar
</MenuCheckboxItem>
<MenuLabel>Sort by</MenuLabel>
<MenuRadioItem checked={sort === "Name"} onSelect={() => setSort("Name")}>
  Name
</MenuRadioItem>
```

### Icon trigger

`size="icon"` draws a square `Button`, its width the default button's height, from `icon` (or an
element child); `accessibilityLabel` (or a string child) names it, and the open menu fills it.

```tsx
<MenuTrigger variant="ghost" size="icon" icon={Ellipsis} accessibilityLabel="More actions" />
```

### An icon and a line under the label

`icon` draws a row's leading glyph (`menuItemGlyph`'s size and ink, the danger tone with
`destructive`), and `description` a second line under a string label (`menuItemNote`'s). The row
grows to hold both, keeping its least height; a neighbour with one line keeps the one-line height.
The description takes the row's free width, so a long one wraps under its own label rather than
widening the popup.

```tsx
<MenuItem icon={FolderOpen} description="A file, a folder or a link" onSelect={open}>
  Open…
</MenuItem>
```

A row drawn with children of its own keeps them as given: build the column yourself
(`menuItemLabel` over `menuItemNote`) and the icon is not added.

### A destructive item

`destructive` inks the row's label, its note and its icon with the danger tone. The label's ink
is the row's own (`data-destructive:text-destructive` from `menuItemLook`, and `nsh/base` puts
`data-destructive` on the row), so an app's `class` reaches it; `menuItemNote` and `menuItemGlyph`
take `destructive` too, for a row you draw with parts of your own.

```tsx
<MenuItem onSelect={() => {}}>New</MenuItem>
<MenuItem destructive onSelect={() => remove()}>Delete</MenuItem>
```

### The highlighted row

A row lights up by its state classes: the row's own `focus:` class while it is highlighted (the keys
or the pointer on it, the theme's `list.item.highlight`) and its `hover:` class under the pointer;
pressed, it takes the ghost press's `active:` face, and disabled it dims through `disabled:`. So an
app's `focus:bg-…` or `hover:bg-…` class wins where the row lights up, its plain `class` styles the
row at rest, and `style` wins over both. A submenu's row dims deeper than an item while disabled.

### Submenu

```tsx
<MenuSub>
  <MenuSubTrigger lead={<Icon icon={Share2} {...menuItemGlyph()} />}>Share</MenuSubTrigger>
  <MenuSubContent>
    <MenuItem onSelect={() => {}}>Mail</MenuItem>
  </MenuSubContent>
</MenuSub>
```

`lead` is what sits before the label — an icon, or a mark of the app's. A string child is the row's
label, and the label the touch sheet's back row shows above the nested menu; children drawn as given
are laid out between the lead and the chevron, which stays either way.

### The system's menu

`MenuButton` is the platform's pull-down menu — `UIContextMenu` on iOS, the context menu a pointer
opens on the desktops — with its items as data (`MenuButtonItem`: `id`, `label`, `icon`, `checked`,
`disabled`, `destructive`, `items`, `inline`). The app decides that is the better menu there; a phone
without one (Android) draws `Menu` instead. On the web a menu is always the app's own drawing, so
`Menu` and its parts are.

```tsx
<MenuButton
  title="Arrange"
  accessibilityLabel="Arrange"
  items={[
    {
      id: "sort",
      label: "Sort by",
      inline: true,
      items: [{ id: "name", label: "Name", checked: true }],
    },
    { id: "share", label: "Share", icon: "square.and.arrow.up" },
  ]}
  onSelect={(id) => choose(id)}
>
  Sorted by name
</MenuButton>
```

A string child is drawn as the button's label in the theme's look (`variant`, `ghost` by default;
`size` as `Button`'s). It is not a `Button` inside: `nsh/base` makes the button's own view the
pressable on the desktops, and a nested one would take the press. A `MenuTrigger` string child is a
`Button` that reports `aria-expanded` while the menu is open and keeps its hover fill on
`secondary`, `outline` and `ghost`; `size="icon"` is a square `Button`, filled while open. A single
element child is the trigger itself, with no wrapper:
its look, `testID`, name, own press and hover styles stay, and `nsh/base` adds the open state to it
(`expandedStyle`, `expanded:` classes).

`onSelect` reports the chosen row: its `id`, and `details` (`reason: "none"`: `nsh/base` carries no
reason for a choice). A menu row is itself the choice, so `MenuItem`, `MenuCheckboxItem` and
`MenuRadioItem` report the press alone, `onSelect(details)`, and keep the menu open with
`closeOnSelect={false}`.

### Names for screen readers

A string child is the row's label and its name for screen readers; `accessibilityLabel` wins when it should differ. Children drawn as given are named by the texts inside them.

## API

Looks are `menuItemLook`, `menuItemLabel`, `menuItemNote`, `menuItemGlyph`, `menuPopup` and
`menuHighlight`; `menuItemSize.height` is a row's least height, not its height; `SubmenuRow` and
`SubmenuBack` draw a submenu's row and its touch back row. Every prop of [`nsh/base` Menu](https://nsh.dev/elements/menu) on `MenuContent` passes through except open state and `trigger`. There is no radio-group part: a `MenuGroup` holds the rows, and each `MenuRadioItem` carries its own `checked`. `MenuCheckboxItem` and `MenuRadioItem` are controlled only (nsh/base): the app owns `checked`, passes it back in `onChange`, and reads the row's choice from `onSelect`.

`menuIsPopup()` answers what a menu drawn by hand asks before it lays its rows out: a popup at its
trigger, or a sheet. Read it in a getter or a binding — an iPad's window can be resized across it.

| Part               | Props                                                                                                                             | Description                                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `Menu`             | `open`, `defaultOpen`, `onOpenChange(open, details)`, `onOpen`, `onClose`, `onCancel`                                             | Open state and the trigger slot                                                                            |
| `MenuTrigger`      | every `Button` prop but `children`; `size` adds `"icon"`                                                                          | Registers the trigger; a string child is a `Button`, `size="icon"` a square one, an element is the trigger |
| `MenuContent`      | every `nsh/base` Menu prop but open state and `trigger`; `minWidth`; defaults bottom / start / 4                                  | The popup or sheet                                                                                         |
| `MenuItem`         | every `nsh/base` MenuItem prop (`destructive` included); `inset`, `icon`, `description`; a string child is the label              | A row                                                                                                      |
| `MenuCheckboxItem` | as `MenuItem`, plus `checked`                                                                                                     | A checkable row                                                                                            |
| `MenuRadioItem`    | as `MenuItem`, plus `checked`                                                                                                     | One of a group                                                                                             |
| `MenuLabel`        | `children`, `inset`; every `nsh` text prop                                                                                        | A group's title                                                                                            |
| `MenuSeparator`    | every `nsh/base` MenuSeparator prop                                                                                               | A hairline                                                                                                 |
| `MenuShortcut`     | `children`; every `nsh` view prop (`style` is type, a `TextStyle`)                                                                | A trailing note                                                                                            |
| `MenuSub`          | `children`, `disabled`                                                                                                            | A nested menu's root                                                                                       |
| `MenuSubTrigger`   | `SubmenuRow`'s props (`children`, `lead`, `inset`, `disabled`, `style`, every view prop)                                          | The row that opens a submenu                                                                               |
| `MenuSubContent`   | every `nsh/base` Submenu prop but `trigger`; `back` on a touch screen                                                             | The nested menu's popup                                                                                    |
| `MenuButton`       | `items`, `title`, `disabled`, `accessibilityLabel`, `onSelect(id, details)`, `variant`, `size`; the rest of `nsh/base` MenuButton | The platform's pull-down menu; a string child is its label                                                 |

### MenuLabel

<!-- api:MenuLabel -->

| Prop       | Type      | Default |
| ---------- | --------- | ------- |
| `children` | `string`  |         |
| `inset`    | `boolean` |         |

<!-- /api -->

### SubmenuRow

<!-- api:SubmenuRow -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |
| `lead`     | `JSX.Element`           |         |
| `disabled` | `boolean`               |         |
| `inset`    | `boolean`               |         |

<!-- /api -->

### Menu

<!-- api:Menu -->

| Prop           | Type                                                                    | Default |
| -------------- | ----------------------------------------------------------------------- | ------- |
| `open`         | `boolean \| null`                                                       |         |
| `defaultOpen`  | `boolean`                                                               |         |
| `children`     | `JSX.Element`                                                           |         |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<MenuOpenChangeReason>) => void` |         |
| `onOpen`       | `() => void`                                                            |         |
| `onClose`      | `() => void`                                                            |         |
| `onCancel`     | `() => void`                                                            |         |

<!-- /api -->

### MenuContent

<!-- api:MenuContent -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `minWidth` | `number`      |         |
| `children` | `JSX.Element` |         |

<!-- /api -->

### MenuTrigger

<!-- api:MenuTrigger -->

| Prop       | Type                                  | Default     |
| ---------- | ------------------------------------- | ----------- |
| `size`     | `"sm" \| "default" \| "lg" \| "icon"` | `"default"` |
| `children` | `string \| JSX.Element`               |             |

<!-- /api -->

### MenuItem

<!-- api:MenuItem -->

| Prop          | Type                               | Default |
| ------------- | ---------------------------------- | ------- |
| `onSelect`    | `(details: ChangeDetails) => void` |         |
| `children`    | `string \| JSX.Element`            |         |
| `inset`       | `boolean`                          |         |
| `icon`        | `IconSource`                       |         |
| `description` | `string`                           |         |

<!-- /api -->

### MenuCheckboxItem

<!-- api:MenuCheckboxItem -->

| Prop      | Type              | Default |
| --------- | ----------------- | ------- |
| `checked` | `boolean \| null` |         |

<!-- /api -->

### MenuRadioItem

<!-- api:MenuRadioItem -->

| Prop      | Type              | Default |
| --------- | ----------------- | ------- |
| `checked` | `boolean \| null` |         |

<!-- /api -->

### MenuShortcut

<!-- api:MenuShortcut -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |
| `style`    | `StyleProp<TextStyle>`  |         |

<!-- /api -->

### MenuSub

<!-- api:MenuSub -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |
| `disabled` | `boolean`     |         |

<!-- /api -->

### MenuSubTrigger

<!-- api:MenuSubTrigger -->

| Prop       | Type      | Default |
| ---------- | --------- | ------- |
| `disabled` | `boolean` |         |

<!-- /api -->

### MenuSubContent

<!-- api:MenuSubContent -->

| Prop         | Type          | Default |
| ------------ | ------------- | ------- |
| `sideOffset` | `number`      |         |
| `children`   | `JSX.Element` |         |

<!-- /api -->

### MenuButton

<!-- api:MenuButton -->

| Prop       | Type                                                                | Default     |
| ---------- | ------------------------------------------------------------------- | ----------- |
| `onSelect` | `(id: string, details: ChangeDetails) => void`                      |             |
| `variant`  | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"ghost"`   |
| `size`     | `"sm" \| "default" \| "lg"`                                         | `"default"` |
| `children` | `string \| JSX.Element`                                             |             |

<!-- /api -->

Every part that draws a view takes `nsh`'s view props and spreads them on it after its own look, so an app's `testID`, `accessibilityLabel`, `onLongPress` or `class` reaches the row it passes them to; `style` goes over the look's, and the states an app passes (`hoverStyle`, `focusStyle`, `activeStyle`, `disabledStyle`) are merged after the look's own. `Menu` and `MenuSub` draw no view of their own (they own the open state and the trigger slot), so they take none: an app gives those props to the trigger or the content.
