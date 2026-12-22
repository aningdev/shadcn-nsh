---
title: Select
description: A list of choices from a field trigger, on the shared listbox look.
related: [combobox, listbox, menu, command]
component: true
demo: select
---

## Installation

```npm
npx shadcn-nsh@latest add select
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Select } from "shadcn-nsh/select";
```

## Usage

```tsx
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
```

```tsx
<Select value={value} onValueChange={(value) => setValue(value)}>
  <SelectTrigger>
    <SelectValue placeholder="Language" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="en">English</SelectItem>
    <SelectItem value="de">Deutsch</SelectItem>
  </SelectContent>
</Select>
```

A picker that opens a listbox of choices from a field trigger; for a long list the user filters,
use a [Combobox](/components/combobox). Give `SelectTrigger` an `id` so a
[Label](/components/label) with `htmlFor` or a `FieldLabel` can focus it on press.

## Composition

Use the following composition to build a `Select`:

```text
Select
├── SelectTrigger
│   └── SelectValue
└── SelectContent
    ├── SelectGroup
    │   ├── SelectLabel
    │   └── SelectItem
    └── SelectItem
```

## Examples

### Disabled choice, disabled select

```tsx
<SelectItem value="svelte" disabled>
  Svelte
</SelectItem>
<Select disabled>…</Select>
```

### Invalid

```tsx
<SelectTrigger invalid>
  <SelectValue placeholder="Country" />
</SelectTrigger>
```

### Grouped choices

```tsx
<SelectContent>
  <SelectGroup>
    <SelectLabel>Europe</SelectLabel>
    <SelectItem value="de">Deutsch</SelectItem>
    <SelectItem value="fr">Français</SelectItem>
  </SelectGroup>
  <SelectGroup>
    <SelectLabel>Asia</SelectLabel>
    <SelectItem value="ja">日本語</SelectItem>
  </SelectGroup>
</SelectContent>
```

### Outline trigger, and a width

```tsx
<SelectTrigger style={{ width: 260 }}>
  <SelectValue placeholder="Filter" />
</SelectTrigger>
```

### Filled trigger

The secondary fill alone — no edge, no shadow — for a trigger among quiet controls, such as a sort
order in a list's header.

```tsx
<SelectTrigger variant="soft" style={{ width: 120 }} />
```

### A trigger that takes the room of a row

```tsx
<View style={{ flexDirection: "row", gap: 8 }}>
  <Select placeholder="MM">
    <SelectTrigger style={{ flex: 1, minWidth: 0 }} />
    <SelectContent listAccessibilityLabel="Month">
      <SelectItem value="01">01</SelectItem>
    </SelectContent>
  </Select>
  <Select placeholder="YYYY">
    <SelectTrigger style={{ flex: 1, minWidth: 0 }} />
    <SelectContent listAccessibilityLabel="Year">
      <SelectItem value="2026">2026</SelectItem>
    </SelectContent>
  </Select>
</View>
```

### Search with a query you own

```tsx
<SelectContent
  searchable
  searchPlaceholder="Search fruit"
  query={query()}
  onQueryChange={({ query: next }) => query.set(next)}
>
  <SelectItem value="apple">Apple</SelectItem>
  <SelectItem value="banana">Banana</SelectItem>
</SelectContent>
```

### Uncontrolled

```tsx
<Select defaultValue="en" onValueChange={(value) => save(value)}>
  …
</Select>
```

## API

The root owns the open flag and the value; `SelectContent` mounts [`nsh/base` Select](https://nsh.dev/elements/select) and passes every base prop through but those. `listboxProps` fills the popup, the scrim and the rows by default; `SelectOption`, `SelectGroupLabel` and `SelectEmpty` are the rows, the headers and the empty note an app draws itself in `renderItem`, `renderGroup` and `empty`.

| Part               | Props                                                                                                                                                                            | Description                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Select`           | `value`, `defaultValue`, `open`, `defaultOpen`, `disabled`, `cleanable`, `placeholder`, `onValueChange`, `onOpenChange`, `onOpen`, `onClose`, `onCancel`                         | The root owns the open flag and the value                                                                                                                                                                                          |
| `SelectTrigger`    | `id`: `string`, `children`, `icon`, `lead`, `invalid`, `variant`, `chevron`, `clearSpace`, and every picker prop (`class`, `classList`, `style`, `testID`, `accessibilityLabel`) | A `Picker`. The layout keys on `style` place it where the app puts it; `outline` is the raised surface, a button where the theme rests its picker as one, and `filled` the secondary fill alone for a trigger among quiet controls |
| `SelectValue`      | `placeholder`                                                                                                                                                                    | The placeholder while nothing is chosen                                                                                                                                                                                            |
| `SelectContent`    | `items`, `minWidth`, `presentation` (`"auto" \| "popover" \| "sheet"`); every base prop (`searchable`, `query`, `defaultQuery`, `onQueryChange`, …)                              | The list; `items` instead of `SelectItem` children; `presentation` picks a popup at the trigger or a bottom sheet (same resolution as Menu)                                                                                        |
| `SelectItem`       | `value`, `disabled`, `group`                                                                                                                                                     | A string child is its title                                                                                                                                                                                                        |
| `SelectGroup`      |                                                                                                                                                                                  | A section                                                                                                                                                                                                                          |
| `SelectLabel`      |                                                                                                                                                                                  | The section's name                                                                                                                                                                                                                 |
| `SelectOption`     | `item`, `note`, `lead`, `detail`                                                                                                                                                 | A row, for `renderItem`                                                                                                                                                                                                            |
| `SelectGroupLabel` | `group`                                                                                                                                                                          | A group's header, for `renderGroup`                                                                                                                                                                                                |
| `SelectEmpty`      | `label`                                                                                                                                                                          | The note an empty list shows, for `empty`                                                                                                                                                                                          |

### Select

<!-- api:Select -->

| Prop            | Type                                                                          | Default |
| --------------- | ----------------------------------------------------------------------------- | ------- |
| `value`         | `string \| null`                                                              |         |
| `defaultValue`  | `string \| null`                                                              |         |
| `open`          | `boolean \| null`                                                             |         |
| `defaultOpen`   | `boolean`                                                                     |         |
| `disabled`      | `boolean`                                                                     |         |
| `cleanable`     | `boolean`                                                                     |         |
| `placeholder`   | `string`                                                                      |         |
| `children`      | `JSX.Element`                                                                 |         |
| `onValueChange` | `(value: string \| null, details: ChangeDetails<SelectChangeReason>) => void` |         |
| `onOpenChange`  | `(open: boolean, details: ChangeDetails<OpenChangeReason>) => void`           |         |
| `onOpen`        | `() => void`                                                                  |         |
| `onClose`       | `() => void`                                                                  |         |
| `onCancel`      | `() => void`                                                                  |         |

<!-- /api -->

`onValueChange`'s `details.reason` is `"itemPress"` for a choice or `"clearPress"` for the clear
button; `onOpenChange` uses `nsh/base`'s `OpenChangeReason` names (`"triggerPress"`,
`"pressOutside"`, `"escapeKey"`, …). `details.source` is `"keyboard"` or `"pointer"` from the
input modality; a change whose cause the layer cannot tell keeps `reason: "none"` and no source.

### SelectContent

<!-- api:SelectContent -->

| Prop                     | Type               | Default |
| ------------------------ | ------------------ | ------- |
| `presentation`           | `MenuPresentation` |         |
| `items`                  | `SelectItemData[]` |         |
| `minWidth`               | `number`           |         |
| `listAccessibilityLabel` | `string`           |         |
| `children`               | `JSX.Element`      |         |

<!-- /api -->

`presentation` follows Menu: `auto` opens a popup on desktops and regular-width tablets and a sheet on phones and compact windows, `popover` always opens at the trigger, and `sheet` always opens as a bottom sheet. On desktops the popup opens below the trigger (`side`), and above it only when below has no room, so it never hides the trigger; `cover` (default `false` here) lays the chosen row over the trigger instead, as a macOS pop-up button does. `itemClass` and `itemStyle` go over the listbox look; the highlight a pointer or the keyboard puts
on a row is the row's own `focus:` class, so an app's `focus:` class after it wins where it lights
up, a plain `bg-…` fills the resting row, and `style` beats both. The chosen row's ink takes
`selected:text-*`. `searchable` puts a search field in the popup, drawn as the theme's field recess
and overridable with `searchClass` and `searchStyle`; `query` makes it the app's, `onQueryChange`
reporting every change and the query filtering the rows, while without `query` the field keeps its
own and each opening starts at `defaultQuery`, empty where none is given.

### SelectTrigger

<!-- api:SelectTrigger -->

| Prop                       | Type                                           | Default     |
| -------------------------- | ---------------------------------------------- | ----------- |
| `id`                       | `string`                                       |             |
| `children`                 | `string \| JSX.Element`                        |             |
| `icon`                     | `IconSource`                                   |             |
| `lead`                     | `JSX.Element`                                  |             |
| `invalid`                  | `boolean`                                      | `false`     |
| `clearSpace`               | `boolean`                                      |             |
| `variant`                  | `FieldVariant`                                 | `"default"` |
| `chevron`                  | `boolean`                                      |             |
| `size`                     | `FieldSize`                                    | `"md"`      |
| `class`                    | `string`                                       |             |
| `classList`                | `Record<string, boolean \| null \| undefined>` |             |
| `style`                    | `StyleProp<ViewStyle>`                         |             |
| `testID`                   | `string`                                       |             |
| `accessibilityLabel`       | `string`                                       |             |
| `accessibilityDescribedBy` | `ViewRef`                                      |             |
| `accessibilityState`       | `AccessibilityState`                           |             |

<!-- /api -->

`invalid` edges the trigger in the danger tone, and a wrapping `Field` is invalid too.
`variant="outline"` is the raised surface with the outline button's edge, for a trigger that is not
a form's field; where the theme rests a picker as a standard button, both `default` and `outline`
draw that button. `variant="soft"` is the secondary fill alone — no edge, no shadow — for a
trigger among quiet controls; it keeps that one fill in every theme, the hover fill or wash over it,
and the danger tone's edge only while invalid.
The layout keys on `style` (`flex*`, `width`, `minWidth`, `maxWidth`, `alignSelf`, `margin*`) place
the trigger where the app puts it, while the fill, the edge and the padding stay on the trigger.
With a pointer the trigger asks for 180 points at least, a `width` there overrides that floor, and
`minWidth: 0` lets a narrow row squeeze it with its title ending in an ellipsis.

### SelectValue

<!-- api:SelectValue -->

| Prop          | Type     | Default |
| ------------- | -------- | ------- |
| `placeholder` | `string` |         |

<!-- /api -->

### SelectItem

<!-- api:SelectItem -->

| Prop       | Type      | Default |
| ---------- | --------- | ------- |
| `value`    | `string`  |         |
| `disabled` | `boolean` |         |
| `group`    | `string`  |         |
| `children` | `string`  |         |

<!-- /api -->

### SelectGroup

<!-- api:SelectGroup -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### SelectLabel

<!-- api:SelectLabel -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `children` | `string` |         |

<!-- /api -->

### SelectOption

<!-- api:SelectOption -->

| Prop     | Type          | Default |
| -------- | ------------- | ------- |
| `item`   | `SelectEntry` |         |
| `note`   | `string`      |         |
| `lead`   | `JSX.Element` |         |
| `detail` | `string`      |         |

<!-- /api -->

### SelectGroupLabel

<!-- api:SelectGroupLabel -->

| Prop    | Type          | Default |
| ------- | ------------- | ------- |
| `group` | `SelectGroup` |         |

<!-- /api -->

### SelectEmpty

<!-- api:SelectEmpty -->

| Prop    | Type     | Default |
| ------- | -------- | ------- |
| `label` | `string` |         |

<!-- /api -->

### Picker

<!-- api:Picker -->

| Prop                       | Type                                           | Default     |
| -------------------------- | ---------------------------------------------- | ----------- |
| `title`                    | `string`                                       |             |
| `open`                     | `boolean`                                      |             |
| `disabled`                 | `boolean`                                      |             |
| `muted`                    | `boolean`                                      |             |
| `clearSpace`               | `boolean`                                      |             |
| `invalid`                  | `boolean`                                      |             |
| `icon`                     | `IconSource`                                   |             |
| `lead`                     | `JSX.Element`                                  |             |
| `chevron`                  | `boolean`                                      |             |
| `size`                     | `FieldSize`                                    |             |
| `variant`                  | `FieldVariant`                                 | `"default"` |
| `class`                    | `string`                                       |             |
| `classList`                | `Record<string, boolean \| null \| undefined>` |             |
| `style`                    | `StyleProp<ViewStyle>`                         |             |
| `testID`                   | `string`                                       |             |
| `ref`                      | `ViewRef \| ((view: ViewRef) => void)`         |             |
| `accessibilityLabel`       | `string`                                       |             |
| `accessibilityDescribedBy` | `ViewRef`                                      |             |
| `accessibilityState`       | `AccessibilityState`                           |             |

<!-- /api -->
