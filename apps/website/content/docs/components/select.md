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

For a long list the user filters, use a [Combobox](/components/combobox). Give `SelectTrigger` an
`id` so a [Label](/components/label) with `htmlFor` or a `FieldLabel` can focus it on press.

## Composition

Use the following composition to build a `Select`:

```text
Select
├── SelectTrigger
│   └── SelectValue
└── SelectContent
    ├── SelectHeader
    ├── SelectGroup
    │   ├── SelectGroupLabel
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
    <SelectGroupLabel>Europe</SelectGroupLabel>
    <SelectItem value="de">Deutsch</SelectItem>
    <SelectItem value="fr">Français</SelectItem>
  </SelectGroup>
  <SelectGroup>
    <SelectGroupLabel>Asia</SelectGroupLabel>
    <SelectItem value="ja">日本語</SelectItem>
  </SelectGroup>
</SelectContent>
```

### A title above the choices

```tsx
<SelectContent>
  <SelectHeader>Ship to</SelectHeader>
  <SelectItem value="de">Deutschland</SelectItem>
  <SelectItem value="fr">France</SelectItem>
</SelectContent>
```

### Outline trigger, and a width

```tsx
<SelectTrigger style={{ width: 260 }}>
  <SelectValue placeholder="Filter" />
</SelectTrigger>
```

### Filled trigger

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

### Keywords

```tsx
<SelectContent searchable>
  <SelectItem value="apple" keywords={["pomme", "fruit"]}>
    Apple
  </SelectItem>
</SelectContent>
```

### Uncontrolled

```tsx
<Select defaultValue="en" onValueChange={(value) => save(value)}>
  …
</Select>
```

## API

`SelectContent` mounts [`nsh/base` Select](https://nsh.dev/elements/select) and passes every base prop through except the root's. `listboxProps` fills the popup, the scrim and the rows by default. `SelectOption`, `SelectGroupHeader` and `SelectEmpty` are the rows, headers and empty note for `renderItem`, `renderGroup` and `empty`.

| Part                | Props                                                                                                                                                                               | Description                                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `Select`            | `value`, `defaultValue`, `open`, `defaultOpen`, `disabled`, `cleanable`, `placeholder`, `onValueChange`, `onOpenChange`, `onOpen`, `onClose`, `onCancel`                            | The root owns the open flag and the value                                                                                                   |
| `SelectTrigger`     | `id`: `string`, `children`, `icon`, `leading`, `invalid`, `variant`, `chevron`, `clearSpace`, and every picker prop (`class`, `classList`, `style`, `testID`, `accessibilityLabel`) | A `Picker`; `variant` is `Input`'s (`default`, `soft`, `ghost`), and `style` places it where the app puts it                                |
| `SelectValue`       | `placeholder`                                                                                                                                                                       | The placeholder while nothing is chosen                                                                                                     |
| `SelectContent`     | `items`, `minWidth`, `presentation` (`"auto" \| "popover" \| "sheet"`); every base prop (`searchable`, `query`, `defaultQuery`, `onQueryChange`, …)                                 | The list; `items` instead of `SelectItem` children; `presentation` picks a popup at the trigger or a bottom sheet (same resolution as Menu) |
| `SelectHeader`      | `children`; every view prop                                                                                                                                                         | What stays above the rows: a title, or an element of the app's own                                                                          |
| `SelectItem`        | `value`, `disabled`, `group`, `keywords`                                                                                                                                            | A string child is its title                                                                                                                 |
| `SelectGroup`       |                                                                                                                                                                                     | A section                                                                                                                                   |
| `SelectGroupLabel`  |                                                                                                                                                                                     | The section's name                                                                                                                          |
| `SelectOption`      | `item`, `note`, `leading`, `description`                                                                                                                                            | A row, for `renderItem`                                                                                                                     |
| `SelectGroupHeader` | `group`                                                                                                                                                                             | A group's header, for `renderGroup`                                                                                                         |
| `SelectEmpty`       | `label`                                                                                                                                                                             | The note an empty list shows, for `empty`                                                                                                   |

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

`onValueChange`'s `details.reason` is `"itemPress"` for a choice and `"clearPress"` for the clear
button. `onOpenChange` uses `nsh/base`'s `OpenChangeReason` names. `details.source` is `"keyboard"`
or `"pointer"` from the input modality; a change whose cause the layer cannot tell keeps
`reason: "none"` and no source.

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

`presentation` follows Menu: `auto` opens a popup on desktops and regular-width tablets and a sheet on
phones and compact windows, `popover` always opens at the trigger, and `sheet` always opens as a
bottom sheet. On desktops the popup opens below the trigger (`side`), and above it only when below
has no room; `cover` (default `false` here) lays the chosen row over the trigger instead.
`searchable` puts a search field in the popup: `query` makes it the app's, `onQueryChange` reporting
every change and the query filtering the rows; without `query` the field keeps its own and each
opening starts at `defaultQuery`, empty where none is given.

### SelectHeader

It stays above the rows while they scroll, in the popup and in the sheet. A string is the title; an element of the app's own is drawn as given. It takes every view prop.

### SelectTrigger

<!-- api:SelectTrigger -->

| Prop                       | Type                                           | Default     |
| -------------------------- | ---------------------------------------------- | ----------- |
| `id`                       | `string`                                       |             |
| `children`                 | `string \| JSX.Element`                        |             |
| `icon`                     | `IconSource`                                   |             |
| `leading`                  | `JSX.Element`                                  |             |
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

`invalid` also marks a wrapping `Field` invalid, and layout keys on `style` (`flex*`, `width`,
`minWidth`, `maxWidth`, `alignSelf`, `margin*`) place the trigger. With a pointer the trigger asks for
at least 180 points; a `width` overrides that floor, and `minWidth: 0` lets a narrow row squeeze it
with the title ending in an ellipsis.

### SelectValue

<!-- api:SelectValue -->

| Prop          | Type     | Default |
| ------------- | -------- | ------- |
| `placeholder` | `string` |         |

<!-- /api -->

### SelectItem

<!-- api:SelectItem -->

| Prop       | Type       | Default |
| ---------- | ---------- | ------- |
| `value`    | `string`   |         |
| `keywords` | `string[]` |         |
| `disabled` | `boolean`  |         |
| `group`    | `string`   |         |
| `children` | `string`   |         |

<!-- /api -->

`keywords` are extra words the search matches besides the title.

### SelectGroup

<!-- api:SelectGroup -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### SelectGroupLabel

<!-- api:SelectGroupLabel -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `children` | `string` |         |

<!-- /api -->

### SelectOption

<!-- api:SelectOption -->

| Prop          | Type          | Default |
| ------------- | ------------- | ------- |
| `item`        | `SelectEntry` |         |
| `note`        | `string`      |         |
| `leading`     | `JSX.Element` |         |
| `description` | `string`      |         |

<!-- /api -->

### SelectGroupHeader

<!-- api:SelectGroupHeader -->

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
| `leading`                  | `JSX.Element`                                  |             |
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
