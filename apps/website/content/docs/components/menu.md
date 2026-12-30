---
title: Menu
description: A menu of items, separators and submenus on the shared menu look.
related: [select, combobox, listbox, command]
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

A menu of rows the app draws itself, in a popup at its trigger or a sheet on a touch screen. Where the platform has its own menu, [`MenuButton`](#menubutton) hands the items over as data instead.

## Composition

Use the following composition to build a `Menu`:

```text
Menu
├── MenuAnchor
├── MenuTrigger
└── MenuContent
    ├── MenuHeader
    ├── MenuGroup
    │   ├── MenuGroupLabel
    │   ├── MenuItem
    │   │   └── MenuShortcut
    │   ├── MenuCheckboxItem
    │   └── MenuRadioGroup
    │       └── MenuRadioItem
    ├── MenuSeparator
    └── MenuSub
        ├── MenuSubTrigger
        └── MenuSubContent
```

## Examples

### Checkbox and radio

```tsx
<MenuCheckboxItem checked={sidebar()} onCheckedChange={(checked) => sidebar.set(checked)}>
  Show sidebar
</MenuCheckboxItem>
<MenuSeparator />
<MenuRadioGroup label="Sort by" value={sort()} onValueChange={(value) => sort.set(value)}>
  <MenuRadioItem value="Name">Name</MenuRadioItem>
  <MenuRadioItem value="Date">Date</MenuRadioItem>
</MenuRadioGroup>
```

### A menu at a point

```tsx
<Menu>
  <MenuAnchor x={point().x} y={point().y} />
  <MenuContent>
    <MenuItem value="cut" onSelect={() => cut()}>
      Cut <MenuShortcut shortcut="mod+x" />
    </MenuItem>
  </MenuContent>
</Menu>
```

### Keymap commands

```tsx
<MenuItem command="app::Cut" onSelect={() => cut()}>
  Cut
</MenuItem>
```

`command` finds the action in the app's `keymap`: the first keystroke from `keymap.keystrokesFor(command)` is formatted for the platform with `keymap.label`. An unbound command shows no shortcut; `shortcut` wins when both are given.

### One handler for the rows

```tsx
<MenuContent onAction={(value) => run(value)}>
  <MenuItem value="copy">Copy</MenuItem>
  <MenuItem value="paste">Paste</MenuItem>
</MenuContent>
```

### Icon trigger

```tsx
<MenuTrigger variant="ghost" icon={Ellipsis} accessibilityLabel="More actions" />
```

### An icon and a line under the label

```tsx
<MenuItem icon={FolderOpen} description="A file, a folder or a link" onSelect={open}>
  Open…
</MenuItem>
```

### A destructive item

```tsx
<MenuItem destructive onSelect={() => remove()}>
  Delete
</MenuItem>
```

### A title above the rows

```tsx
<MenuContent>
  <MenuHeader>Move 3 files to</MenuHeader>
  <MenuItem onSelect={() => move("Documents")}>Documents</MenuItem>
  <MenuItem onSelect={() => move("Archive")}>Archive</MenuItem>
</MenuContent>
```

On a phone the sheet covers the trigger, and the title says what the rows act on.

### Submenu

```tsx
<MenuSub>
  <MenuSubTrigger leading={<Icon icon={Share2} {...menuItemGlyph()} />}>Share</MenuSubTrigger>
  <MenuSubContent sideOffset={4}>
    <MenuItem onSelect={() => choose("Mail")}>Mail</MenuItem>
  </MenuSubContent>
</MenuSub>
```

### A sheet and its grabber

`presentation="sheet"` shows the rows as a bottom sheet. `grabberContent` replaces the handle's content; `grabberClass` and `grabberStyle` style the handle.

```tsx
<MenuContent
  presentation="sheet"
  grabberContent={<Text>Drag down</Text>}
  grabberAccessibilityLabel="Resize menu"
  grabberStyle={{ backgroundColor: colors.primary }}
>
  <MenuItem onSelect={archive}>Archive</MenuItem>
</MenuContent>
```

### The system's menu

```tsx
<MenuButton
  title="Sort by"
  accessibilityLabel="Sort by"
  items={SORTS.map((by) => ({ id: by, label: by, checked: sort() === by }))}
  onSelect={(id) => choose(id)}
>
  Sort by ▾
</MenuButton>
```

An item with `closeOnSelect: false` leaves the menu up on iOS 16 and later and on Android, so several checks can be turned on in a row; the desktops close their menus on every choice.

## API

- `MenuContent` takes every `nsh/base` Menu prop but open state and `trigger`, and adds `onAction(value, details)` for rows with a `value`; a row's own `onSelect(details)` stays.
- `closeOnPressOutside` defaults to `true`: pressing outside closes the menu; `false` keeps it open and lets `onCancel` hear the press.
- `MenuContent` and `ContextMenuContent` follow `presentation`: `auto` opens as a popover on desktops and regular-width tablets, `popover` always opens at the trigger, and `sheet` always opens as a bottom sheet.
- A `MenuRadioItem` belongs in a `MenuRadioGroup`, which owns `value` and reports `onValueChange(value, details)`; both checkable rows keep the menu open after a pick, and a radio carries only its `value`.
- `Menu` and `MenuSub` draw no view of their own and take no view props; give them to the trigger or the content.
- `menuIsPopup()` (in `lib/popup`, shared with the list popups) answers whether a menu draws as a popup or a sheet; read it in a getter or a binding, since an iPad's window can be resized across it. `menuHighlight()` is the style to spread on a row of the app's own while the pointer is over it.

| Part               | Props                                                                                                                                                                                | Description                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `Menu`             | `open`, `defaultOpen`, `onOpenChange(open, details)`, `onOpen`, `onClose`, `onCancel`                                                                                                | Open state and the trigger slot                                                                                      |
| `MenuAnchor`       | `x`, `y`                                                                                                                                                                             | The point a menu opens at, when it hangs on no control                                                               |
| `MenuTrigger`      | every `Button` prop but `children`                                                                                                                                                   | Registers the trigger; a string child is a `Button`, `icon` with no children a square one, an element is the trigger |
| `MenuContent`      | every `nsh/base` Menu prop but open state and `trigger`; `minWidth`, `onAction(value, details)`, `closeOnPressOutside` (default `true`); defaults bottom / start / 4                 | The popup or sheet                                                                                                   |
| `MenuHeader`       | `children`; every view prop                                                                                                                                                          | What stays above the rows: a title, or an element of the app's own                                                   |
| `MenuItem`         | every `nsh/base` MenuItem prop but `checked` and the indicator (`destructive` included); `inset`, `icon`, `description`, `value`, `command`, `shortcut`; a string child is the label | A row                                                                                                                |
| `MenuGroup`        | `label`; every view prop                                                                                                                                                             | Rows a label names as one group                                                                                      |
| `MenuCheckboxItem` | as `MenuItem`, plus `checked`, `defaultChecked`, `onCheckedChange(checked, details)`                                                                                                 | A checkable row                                                                                                      |
| `MenuRadioGroup`   | `value`, `defaultValue`, `onValueChange(value, details)`, `label`                                                                                                                    | The rows one value is chosen from                                                                                    |
| `MenuRadioItem`    | as `MenuItem`, plus `value`, and `checked` when it stands alone                                                                                                                      | One of that group                                                                                                    |
| `MenuGroupLabel`   | `children`, `inset`; every `nsh` text prop                                                                                                                                           | A group's title                                                                                                      |
| `MenuSeparator`    | every `nsh/base` MenuSeparator prop                                                                                                                                                  | A row separator                                                                                                      |
| `MenuShortcut`     | `shortcut`, `command`, `children`; every `nsh` view prop (`style` is type, a `TextStyle`)                                                                                            | A shortcut                                                                                                           |
| `MenuSub`          | `children`, `disabled`                                                                                                                                                               | A nested menu's root                                                                                                 |
| `MenuSubTrigger`   | `children`, `leading`, `inset`, `disabled`, `style`, every view prop                                                                                                                 | The row that opens a submenu                                                                                         |
| `MenuSubContent`   | every `nsh/base` Submenu prop but `trigger`; `back` on a touch screen                                                                                                                | The nested menu's popup                                                                                              |
| `MenuButton`       | `items`, `title`, `disabled`, `accessibilityLabel`, `onSelect(id, details)`, `variant`, `size`; the rest of `nsh/base` MenuButton                                                    | The platform's pull-down menu; a string child is its label                                                           |

### MenuGroupLabel

<!-- api:MenuGroupLabel -->

| Prop       | Type      | Default |
| ---------- | --------- | ------- |
| `children` | `string`  |         |
| `inset`    | `boolean` |         |

<!-- /api -->

`inset` aligns a group's title with checkable rows' labels.

### MenuGroup

<!-- api:MenuGroup -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `label`    | `string`      |         |
| `children` | `JSX.Element` |         |

<!-- /api -->

`label` draws the title and names the group for screen readers; give it when the page has more than one set of rows.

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

| Prop                        | Type                                              | Default |
| --------------------------- | ------------------------------------------------- | ------- |
| `presentation`              | `MenuPresentation`                                |         |
| `grabber`                   | `boolean`                                         |         |
| `grabberClass`              | `string \| null`                                  |         |
| `grabberStyle`              | `StyleProp<ViewStyle>`                            |         |
| `grabberContent`            | `JSX.Element`                                     |         |
| `grabberAccessibilityLabel` | `string \| null`                                  |         |
| `minWidth`                  | `number`                                          |         |
| `onAction`                  | `(value: string, details: ChangeDetails) => void` |         |
| `children`                  | `JSX.Element`                                     |         |

<!-- /api -->

### MenuHeader

It stays above the rows while they scroll, in the popup and in the sheet. A string is the title; an element of the app's own is drawn as given. Write it straight in `MenuContent`; a submenu has none. It takes every view prop.

### MenuTrigger

<!-- api:MenuTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `size`     | `"sm" \| "md" \| "lg"`  | `"md"`  |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A string child is a `Button` that reports the open state. `icon` with no children draws a square one named by `accessibilityLabel`; an element child is the trigger itself, with no wrapper and no `variant`, `size` or `icon`, while `class`, `style`, `testID` and the accessibility props stay.

### MenuAnchor

<!-- api:MenuAnchor -->

| Prop | Type     | Default |
| ---- | -------- | ------- |
| `x`  | `number` |         |
| `y`  | `number` |         |

<!-- /api -->

`MenuAnchor` registers a zero-size view at `x`/`y` of a positioned parent; the popup opens from there. Without `y` it sits where it is laid out. It draws nothing and takes no other props.

### MenuItem

<!-- api:MenuItem -->

| Prop          | Type                               | Default |
| ------------- | ---------------------------------- | ------- |
| `onSelect`    | `(details: ChangeDetails) => void` |         |
| `children`    | `string \| JSX.Element`            |         |
| `inset`       | `boolean`                          |         |
| `icon`        | `IconSource`                       |         |
| `description` | `string`                           |         |
| `value`       | `string`                           |         |
| `command`     | `string`                           |         |
| `shortcut`    | `string`                           |         |

<!-- /api -->

- A string child is the label and screen reader name unless `accessibilityLabel` says otherwise; children drawn as given are named by the texts inside them.
- `icon` and `description` are drawn only for a string label or none; a long `description` wraps under its label instead of widening the popup.
- `onSelect(details)` reports the choice and `closeOnSelect={false}` keeps the menu open; `value` names the row for the menu's `onAction`.
- `command` draws the first keystroke from `keymap.keystrokesFor(command)` formatted with `keymap.label`; `shortcut` overrides it, and an unbound command shows nothing.

### MenuCheckboxItem

<!-- api:MenuCheckboxItem -->

| Prop              | Type                                                                           | Default |
| ----------------- | ------------------------------------------------------------------------------ | ------- |
| `checked`         | `boolean \| null`                                                              |         |
| `defaultChecked`  | `boolean`                                                                      |         |
| `onCheckedChange` | `(checked: boolean, details: ChangeDetails<MenuCheckboxChangeReason>) => void` |         |

<!-- /api -->

`checked` is the app's value and `defaultChecked` its own; `onCheckedChange(checked, details)` reports the pick, which closes the menu like any other row; `closeOnSelect={false}` keeps it open. A checkable row draws its own mark; `MenuItem` does not take `checked`.

### MenuRadioGroup

<!-- api:MenuRadioGroup -->

| Prop            | Type                                                                     | Default |
| --------------- | ------------------------------------------------------------------------ | ------- |
| `value`         | `string \| null`                                                         |         |
| `defaultValue`  | `string`                                                                 |         |
| `onValueChange` | `(value: string, details: ChangeDetails<MenuRadioChangeReason>) => void` |         |
| `label`         | `string`                                                                 |         |
| `children`      | `JSX.Element`                                                            |         |

<!-- /api -->

One value for its rows: `value` with `onValueChange(value, details)`, or `defaultValue` alone. `label` names the group and draws its title, so radio rows need neither a `MenuGroupLabel` nor a `MenuGroup` around them.

### MenuRadioItem

<!-- api:MenuRadioItem -->

| Prop      | Type              | Default |
| --------- | ----------------- | ------- |
| `value`   | `string`          |         |
| `checked` | `boolean \| null` |         |

<!-- /api -->

`value` is what the group compares against; a radio outside any group needs `checked` and no group. The group reports the pick, and the menu stays open.

### MenuShortcut

<!-- api:MenuShortcut -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `shortcut` | `string`                |         |
| `command`  | `string`                |         |
| `children` | `string \| JSX.Element` |         |
| `style`    | `StyleProp<TextStyle>`  |         |

<!-- /api -->

`shortcut` is one spelling for every platform (`mod+shift+p`): `mod+n` reads ⌘N on Apple's platforms and Ctrl+N elsewhere. Children are drawn as they are, an element keeping its own layout. Both `shortcut` and `command` only show the keys; the app binds the action itself.

### MenuSub

<!-- api:MenuSub -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |
| `disabled` | `boolean`     |         |

<!-- /api -->

### MenuSubTrigger

<!-- api:MenuSubTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |
| `leading`  | `JSX.Element`           |         |
| `disabled` | `boolean`               |         |
| `inset`    | `boolean`               |         |

<!-- /api -->

`leading` sits before the label, and a string child also names the touch sheet's back row.

### MenuSubContent

<!-- api:MenuSubContent -->

| Prop         | Type          | Default |
| ------------ | ------------- | ------- |
| `sideOffset` | `number`      |         |
| `children`   | `JSX.Element` |         |

<!-- /api -->

On a touch screen the nested menu opens as a sheet with a back row.

### MenuButton

<!-- api:MenuButton -->

| Prop       | Type                                                                | Default   |
| ---------- | ------------------------------------------------------------------- | --------- |
| `onSelect` | `(id: string, details: ChangeDetails) => void`                      |           |
| `variant`  | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"ghost"` |
| `size`     | `"sm" \| "md" \| "lg"`                                              | `"md"`    |
| `children` | `string \| JSX.Element`                                             |           |

<!-- /api -->

It is the system's pull-down menu on iOS, its popup menu on Android and the pointer's context menu on the desktops, not a `Button`: the platform presses its own view. The web has no system menu, so draw `Menu` there. `onSelect(id, details)` reports the row the user chose.
