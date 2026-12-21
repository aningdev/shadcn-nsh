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
    ├── MenuGroup
    │   ├── MenuLabel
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

`command` finds the action in the app's `keymap`: the first keystroke from `keymap.keystrokesFor(command)`
is formatted for the platform with `keymap.label` and drawn at the row's trailing edge. An unbound
command shows no shortcut; `shortcut` wins when both are given.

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

### Submenu

```tsx
<MenuSub>
  <MenuSubTrigger lead={<Icon icon={Share2} {...menuItemGlyph()} />}>Share</MenuSubTrigger>
  <MenuSubContent sideOffset={4}>
    <MenuItem onSelect={() => choose("Mail")}>Mail</MenuItem>
  </MenuSubContent>
</MenuSub>
```

### A sheet and its grabber

`presentation="sheet"` shows the rows as a bottom sheet. `grabberContent` replaces the handle's
glyph; `grabberClass` and `grabberStyle` dress the handle itself.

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

## API

`MenuContent` takes every `nsh/base` Menu prop but open state and `trigger`, and adds `onAction(value, details)`: a row with a `value` reports to it, so a menu of rows has one handler. A row's own `onSelect(details)` stays for what one row alone must do. `closeOnPressOutside` defaults to `true`: pressing outside closes the menu; `false` keeps it open and lets `onCancel` hear the press.

`MenuContent` and `ContextMenuContent` follow `presentation`: `auto` picks the desktop look on desktops and regular-width tablets, `popover` always opens at the trigger, and `sheet` always opens as a bottom sheet.

`MenuCheckboxItem` takes `checked` or `defaultChecked` and reports `onCheckedChange(checked, details)`; a `MenuRadioItem` belongs in a `MenuRadioGroup`, which owns `value` and reports `onValueChange(value, details)`. Both keep the menu open after a pick, and a radio carries only its `value` — the group decides which one is on. A checkable row draws its own mark: `MenuItem` does not take `checked`, and neither does a row of the app's own.

`MenuAnchor` is a menu's point when it has no control to hang on: a zero-size view, at `x`/`y` of a positioned parent. A trigger of the app's own is `MenuTrigger`'s element child instead.

`MenuShortcut` writes a shortcut once for every platform: `shortcut="mod+n"` reads ⌘N on Apple's platforms and Ctrl+N elsewhere, and `mod`, `shift`, `alt`, `ctrl` are the keys it spells. A `command` instead resolves its binding in the app's `keymap` (`keymap.keystrokesFor(command)[0]`, formatted with `keymap.label`); an unbound command shows nothing, and `shortcut` wins when both are given. Both only show the keys: the app binds the action itself.

`Menu` and `MenuSub` draw no view of their own, so they take no view props: an app gives those to the trigger or the content. `menuIsPopup()` (in `lib/popup`, shared with the list popups) answers whether a menu draws as a popup at its trigger or as a sheet — read it in a getter or a binding, since an iPad's window can be resized across it. `SubmenuRow` draws a submenu's trigger row and `SubmenuBack` its touch back row; `menuHighlight()` is the fill to spread on a row of the app's own while the pointer is over it.

| Part               | Props                                                                                                                                                                                | Description                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `Menu`             | `open`, `defaultOpen`, `onOpenChange(open, details)`, `onOpen`, `onClose`, `onCancel`                                                                                                | Open state and the trigger slot                                                                                      |
| `MenuAnchor`       | `x`, `y`                                                                                                                                                                             | The point a menu opens at, when it hangs on no control                                                               |
| `MenuTrigger`      | every `Button` prop but `children`                                                                                                                                                   | Registers the trigger; a string child is a `Button`, `icon` with no children a square one, an element is the trigger |
| `MenuContent`      | every `nsh/base` Menu prop but open state and `trigger`; `minWidth`, `onAction(value, details)`, `closeOnPressOutside` (default `true`); defaults bottom / start / 4                 | The popup or sheet                                                                                                   |
| `MenuItem`         | every `nsh/base` MenuItem prop but `checked` and the indicator (`destructive` included); `inset`, `icon`, `description`, `value`, `command`, `shortcut`; a string child is the label | A row                                                                                                                |
| `MenuGroup`        | `label`; every view prop                                                                                                                                                             | Rows a label names as one group                                                                                      |
| `MenuCheckboxItem` | as `MenuItem`, plus `checked`, `defaultChecked`, `onCheckedChange(checked, details)`                                                                                                 | A checkable row                                                                                                      |
| `MenuRadioGroup`   | `value`, `defaultValue`, `onValueChange(value, details)`, `label`                                                                                                                    | The rows one value is chosen from                                                                                    |
| `MenuRadioItem`    | as `MenuItem`, plus `value`, and `checked` when it stands alone                                                                                                                      | One of that group                                                                                                    |
| `MenuLabel`        | `children`, `inset`; every `nsh` text prop                                                                                                                                           | A group's title                                                                                                      |
| `MenuSeparator`    | every `nsh/base` MenuSeparator prop                                                                                                                                                  | A hairline                                                                                                           |
| `MenuShortcut`     | `shortcut`, `command`, `children`; every `nsh` view prop (`style` is type, a `TextStyle`)                                                                                            | A trailing note                                                                                                      |
| `MenuSub`          | `children`, `disabled`                                                                                                                                                               | A nested menu's root                                                                                                 |
| `MenuSubTrigger`   | `SubmenuRow`'s props (`children`, `lead`, `inset`, `disabled`, `style`, every view prop)                                                                                             | The row that opens a submenu                                                                                         |
| `MenuSubContent`   | every `nsh/base` Submenu prop but `trigger`; `back` on a touch screen                                                                                                                | The nested menu's popup                                                                                              |
| `MenuButton`       | `items`, `title`, `disabled`, `accessibilityLabel`, `onSelect(id, details)`, `variant`, `size`; the rest of `nsh/base` MenuButton                                                    | The platform's pull-down menu; a string child is its label                                                           |

### MenuLabel

<!-- api:MenuLabel -->

| Prop       | Type      | Default |
| ---------- | --------- | ------- |
| `children` | `string`  |         |
| `inset`    | `boolean` |         |

<!-- /api -->

`inset` lines a group's title up with checkable rows, so their labels start in one column.

### MenuGroup

<!-- api:MenuGroup -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `label`    | `string`      |         |
| `children` | `JSX.Element` |         |

<!-- /api -->

`label` draws the group's own title and names the group for a screen reader, which is what a set of rows needs when it is not the only one.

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

### MenuTrigger

<!-- api:MenuTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `size`     | `"sm" \| "md" \| "lg"`  | `"md"`  |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A string child is a `Button` that reports the open state; an `icon` with no children draws a square one at `size`, named by `accessibilityLabel`; an element child is the trigger itself, with no wrapper, keeping its own look and press — `variant`, `size` and `icon` do not reach it, while `class`, `style`, `testID` and the accessibility props stay.

### MenuAnchor

<!-- api:MenuAnchor -->

| Prop | Type     | Default |
| ---- | -------- | ------- |
| `x`  | `number` |         |
| `y`  | `number` |         |

<!-- /api -->

A menu with no control to hang on gets a point instead: `MenuAnchor` registers a zero-size view, at `x`/`y` of a positioned parent, and the popup opens from there. Without `y` too it is a 0×0 view where it is laid out. It draws nothing and takes nothing else: the point is all there is.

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

`icon` is a leading glyph and `description` a second line under a string label; `destructive` inks the label, the note and the icon in the danger tone.

A row lights up by its state classes — `focus:` while the keys have it, `hover:` under the pointer, `active:` pressed, `disabled:` dimmed — so an app's `focus:bg-…` or `hover:bg-…` wins where the row lights up, its plain `class` styles the row at rest, and `style` wins over both; the destructive ink is a class on the row too, so an app's `class` reaches it.

`description` takes the row's free width, so a long one wraps under its own label instead of widening the popup; the row grows to hold both, while a one-line neighbour keeps the one-line height. `icon` and `description` are drawn for a string label or none, so children of the app's own keep their layout and get no icon.

A string child is the row's label and its name for screen readers unless `accessibilityLabel` says otherwise; children drawn as given are named by the texts inside them.

`onSelect(details)` reports the choice and `closeOnSelect={false}` keeps the menu open; `value` names the row for the menu's `onAction`. `command` draws the first keystroke from `keymap.keystrokesFor(command)` formatted with `keymap.label`; `shortcut` overrides it with an explicit spelling, and an unbound command shows nothing.

### MenuCheckboxItem

<!-- api:MenuCheckboxItem -->

| Prop              | Type                                                                           | Default |
| ----------------- | ------------------------------------------------------------------------------ | ------- |
| `checked`         | `boolean \| null`                                                              |         |
| `defaultChecked`  | `boolean`                                                                      |         |
| `onCheckedChange` | `(checked: boolean, details: ChangeDetails<MenuCheckboxChangeReason>) => void` |         |

<!-- /api -->

`checked` is the app's value and `defaultChecked` its own; `onCheckedChange(checked, details)` reports the pick, which closes the menu like any other row; `closeOnSelect={false}` keeps it open. The row draws the mark, aligned with `MenuItem`'s icons.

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

One value for its rows: `value` with `onValueChange(value, details)`, or `defaultValue` alone. `label` names the group and draws its title, so radio rows need neither a `MenuLabel` nor a `MenuGroup` around them.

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

`shortcut` is one spelling for every platform (`mod+shift+p`); `command` takes the first `keymap.keystrokesFor(command)` and draws it with `keymap.label`; `shortcut` wins when both are given. Children are drawn as they are, an element keeping its own layout.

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

`lead` sits before the label, and a string child also names the touch sheet's back row.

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

It is the system's pull-down menu on iOS and the pointer's context menu on the desktops, not a `Button`: the platform presses its own view. Android and the web have no system menu, so draw `Menu` there.

`onSelect(id, details)` reports the row the user chose.

Every part that draws a view takes `nsh`'s view props and spreads them after its own look, so an app's `testID`, `accessibilityLabel`, `onLongPress` or `class` reaches the row it passes them to; `style` and the state styles (`hoverStyle`, `focusStyle`, `activeStyle`, `disabledStyle`) go over the look's.
