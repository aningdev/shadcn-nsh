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

A menu of rows the app draws itself, in a popup at its trigger or a sheet on a touch screen. Where the platform has its own menu, [`MenuButton`](#menubutton) hands the items over as data instead.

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
<MenuCheckboxItem
  checked={sidebar()}
  closeOnSelect={false}
  onSelect={() => sidebar.set(!sidebar())}
>
  Show sidebar
</MenuCheckboxItem>
<MenuSeparator />
<MenuLabel>Sort by</MenuLabel>
<MenuRadioItem checked={sort() === "Name"} onSelect={() => sort.set("Name")}>
  Name
</MenuRadioItem>
```

### Icon trigger

```tsx
<MenuTrigger variant="ghost" size="icon" icon={Ellipsis} accessibilityLabel="More actions" />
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

`MenuContent` takes every `nsh/base` Menu prop but open state and `trigger`; `MenuCheckboxItem` and `MenuRadioItem` are controlled — the app owns `checked` and reads the choice from `onSelect`. There is no radio-group part: a `MenuGroup` holds the rows.

`Menu` and `MenuSub` draw no view of their own, so they take no view props: an app gives those to the trigger or the content. `menuIsPopup()` answers whether a menu draws as a popup at its trigger or as a sheet — read it in a getter or a binding, since an iPad's window can be resized across it. `SubmenuRow` draws a submenu's trigger row and `SubmenuBack` its touch back row; `menuHighlight()` is the fill to spread on a row of the app's own while the pointer is over it.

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

`inset` lines a group's title up with checkable rows, so their labels start in one column.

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

A string child is a `Button` that reports the open state; an element child is the trigger itself, with no wrapper, keeping its own look and press — `variant`, `size` and `icon` do not reach it, while `class`, `style`, `testID` and the accessibility props stay.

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

`icon` is a leading glyph and `description` a second line under a string label; `destructive` inks the label, the note and the icon in the danger tone.

A row lights up by its state classes — `focus:` while the keys have it, `hover:` under the pointer, `active:` pressed, `disabled:` dimmed — so an app's `focus:bg-…` or `hover:bg-…` wins where the row lights up, its plain `class` styles the row at rest, and `style` wins over both; the destructive ink is a class on the row too, so an app's `class` reaches it.

`description` takes the row's free width, so a long one wraps under its own label instead of widening the popup; the row grows to hold both, while a one-line neighbour keeps the one-line height. `icon` and `description` are drawn for a string label or none, so children of the app's own keep their layout and get no icon.

A string child is the row's label and its name for screen readers unless `accessibilityLabel` says otherwise; children drawn as given are named by the texts inside them.

`onSelect(details)` reports the choice, and `closeOnSelect={false}` keeps the menu open.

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

| Prop       | Type                                                                | Default     |
| ---------- | ------------------------------------------------------------------- | ----------- |
| `onSelect` | `(id: string, details: ChangeDetails) => void`                      |             |
| `variant`  | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"ghost"`   |
| `size`     | `"sm" \| "default" \| "lg"`                                         | `"default"` |
| `children` | `string \| JSX.Element`                                             |             |

<!-- /api -->

It is the system's pull-down menu on iOS and the pointer's context menu on the desktops, not a `Button`: the platform presses its own view. Android and the web have no system menu, so draw `Menu` there.

`onSelect(id, details)` reports the row the user chose.

Every part that draws a view takes `nsh`'s view props and spreads them after its own look, so an app's `testID`, `accessibilityLabel`, `onLongPress` or `class` reaches the row it passes them to; `style` and the state styles (`hoverStyle`, `focusStyle`, `activeStyle`, `disabledStyle`) go over the look's.
