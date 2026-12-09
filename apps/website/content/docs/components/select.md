---
title: Select
description: A list of choices from a field trigger, on the shared listbox look.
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

Give `SelectTrigger` an `id` so a [Label](/docs/components/label) with `htmlFor` or a `FieldLabel`
can focus it on press.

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

The trigger's edge takes the danger tone.

```tsx
<SelectTrigger invalid>
  <SelectValue placeholder="Country" />
</SelectTrigger>
```

### Grouped choices

`SelectLabel` names the section; the list draws its header.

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

### Restyling a row

A list's rows take the app's `itemClass` and `itemStyle` after the listbox look. The highlight a
pointer or the keyboard puts on a row is the row's own `focus:` class (`focus:bg-… focus:border-…`),
so an app's `focus:` class after it wins where it lights up, while a plain `bg-…` fills the row at
rest; `style` wins over both. The chosen row's ink is the row's `text-*`, so
`itemClass="selected:text-destructive"` recolours that row alone.

### Outline trigger, and a width

`variant="outline"` is a trigger that is not a form's field: the `raised` surface instead of the
field's well. Where the theme rests a picker as a standard button (`field.trigger`, as the WinUI
theme does), both variants draw that button.

```tsx
<SelectTrigger variant="outline" style={{ width: 260 }}>
  <SelectValue placeholder="Filter" />
</SelectTrigger>
```

### A trigger that takes the room of a row

`style` on `SelectTrigger` is the trigger's box in the app's layout: the properties that place it
where the app puts it — `flex`, `flexGrow`, `flexShrink`, `flexBasis`, `width`, `minWidth`,
`maxWidth`, `alignSelf` and the margins — go on the view around the trigger, so it grows, shrinks
and keeps its distances like any other view. The rest of the style (the fill, the edge, the
padding) stays on the trigger itself.

```tsx
<View style={{ flexDirection: "row", gap: 8 }}>
  <Select placeholder="MM">
    <SelectTrigger style={{ flex: 1, minWidth: 0 }} />
    <SelectContent accessibilityLabel="Month">
      <SelectItem value="01">01</SelectItem>
    </SelectContent>
  </Select>
  <Select placeholder="YYYY">
    <SelectTrigger style={{ flex: 1, minWidth: 0 }} />
    <SelectContent accessibilityLabel="Year">
      <SelectItem value="2026">2026</SelectItem>
    </SelectContent>
  </Select>
</View>
```

With a pointer the trigger asks for 180 points at least (room for the list's rows). A `width` on
`style` is the trigger's size and wins over that floor, so `style={{ width: 120 }}` stays 120
points inside its parent. `minWidth: 0` still lets a narrow row squeeze a trigger that has no
width of its own, and its title ends in an ellipsis instead of overflowing.

### Search with a query you own

`searchable` puts a search field in the popup, drawn as the theme's field recess (its fill, edge and
corners); `searchClass` and `searchStyle` go over that look. `query` makes the query the app's: `onQueryChange`
reports every change, the query filters the rows while the field is searchable, and a query the
app sets stays set when the select opens again. Without `query` and `defaultQuery` the field keeps
its own, and it opens empty.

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

The root owns the open flag and the value; `SelectContent` mounts [`nsh/base` Select](https://nsh.dev/elements/select) and every base prop passes through except those, `searchable` and the query (`query`, `defaultQuery`, `onQueryChange`) among them. `listboxProps` fills the popup, the scrim and the rows by default; `SelectOption`, `SelectGroupLabel` and `SelectEmpty` are the rows, the headers and the empty note an app draws itself in `renderItem`, `renderGroup` and `empty`.

| Part               | Props                                                                                                                                                                            | Description                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `Select`           | `value`, `defaultValue`, `open`, `defaultOpen`, `disabled`, `cleanable`, `placeholder`, `onValueChange`, `onOpenChange`, `onOpen`, `onClose`, `onCancel`                         | The root owns the open flag and the value                                                                                 |
| `SelectTrigger`    | `id`: `string`, `children`, `icon`, `lead`, `invalid`, `variant`, `chevron`, `clearSpace`, and every picker prop (`class`, `classList`, `style`, `testID`, `accessibilityLabel`) | A `Picker`. The layout keys on `style` place it where the app puts it; a `width` there also overrides the 180-point floor |
| `SelectValue`      | `placeholder`                                                                                                                                                                    | The placeholder while nothing is chosen                                                                                   |
| `SelectContent`    | `items`, `minWidth`; every base prop (`searchable`, `query`, `defaultQuery`, `onQueryChange`, …)                                                                                 | The list; `items` instead of `SelectItem` children                                                                        |
| `SelectItem`       | `value`, `disabled`, `group`                                                                                                                                                     | A string child is its title                                                                                               |
| `SelectGroup`      |                                                                                                                                                                                  | A section                                                                                                                 |
| `SelectLabel`      |                                                                                                                                                                                  | The section's name                                                                                                        |
| `SelectOption`     | `item`, `note`, `lead`, `detail`                                                                                                                                                 | A row, for `renderItem`                                                                                                   |
| `SelectGroupLabel` | `group`                                                                                                                                                                          | A group's header, for `renderGroup`                                                                                       |
| `SelectEmpty`      | `label`                                                                                                                                                                          | The note an empty list shows, for `empty`                                                                                 |

### Select

<!-- api:Select -->

| Prop            | Type                                                                | Default |
| --------------- | ------------------------------------------------------------------- | ------- |
| `value`         | `string \| null`                                                    |         |
| `defaultValue`  | `string \| null`                                                    |         |
| `open`          | `boolean \| null`                                                   |         |
| `defaultOpen`   | `boolean`                                                           |         |
| `disabled`      | `boolean`                                                           |         |
| `cleanable`     | `boolean`                                                           |         |
| `placeholder`   | `string`                                                            |         |
| `children`      | `JSX.Element`                                                       |         |
| `onValueChange` | `(value: string \| null, details: ChangeDetails) => void`           |         |
| `onOpenChange`  | `(open: boolean, details: ChangeDetails<OpenChangeReason>) => void` |         |
| `onOpen`        | `() => void`                                                        |         |
| `onClose`       | `() => void`                                                        |         |
| `onCancel`      | `() => void`                                                        |         |

<!-- /api -->

### SelectContent

<!-- api:SelectContent -->

| Prop       | Type               | Default |
| ---------- | ------------------ | ------- |
| `items`    | `SelectItemData[]` |         |
| `minWidth` | `number`           |         |
| `children` | `JSX.Element`      |         |

<!-- /api -->

### SelectTrigger

<!-- api:SelectTrigger -->

| Prop                       | Type                                           | Default |
| -------------------------- | ---------------------------------------------- | ------- |
| `id`                       | `string`                                       |         |
| `children`                 | `string \| JSX.Element`                        |         |
| `icon`                     | `IconSource`                                   |         |
| `lead`                     | `JSX.Element`                                  |         |
| `invalid`                  | `boolean`                                      | `false` |
| `clearSpace`               | `boolean`                                      |         |
| `variant`                  | `"default" \| "outline"`                       |         |
| `chevron`                  | `boolean`                                      |         |
| `class`                    | `string`                                       |         |
| `classList`                | `Record<string, boolean \| null \| undefined>` |         |
| `style`                    | `StyleProp<ViewStyle>`                         |         |
| `testID`                   | `string`                                       |         |
| `accessibilityLabel`       | `string`                                       |         |
| `accessibilityDescribedBy` | `ViewRef`                                      |         |
| `accessibilityState`       | `AccessibilityState`                           |         |

<!-- /api -->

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

| Prop                       | Type                                           | Default |
| -------------------------- | ---------------------------------------------- | ------- |
| `title`                    | `string`                                       |         |
| `open`                     | `boolean`                                      |         |
| `disabled`                 | `boolean`                                      |         |
| `muted`                    | `boolean`                                      |         |
| `clearSpace`               | `boolean`                                      |         |
| `invalid`                  | `boolean`                                      |         |
| `icon`                     | `IconSource`                                   |         |
| `lead`                     | `JSX.Element`                                  |         |
| `chevron`                  | `boolean`                                      |         |
| `variant`                  | `"default" \| "outline"`                       |         |
| `class`                    | `string`                                       |         |
| `classList`                | `Record<string, boolean \| null \| undefined>` |         |
| `style`                    | `StyleProp<ViewStyle>`                         |         |
| `testID`                   | `string`                                       |         |
| `ref`                      | `ViewRef \| ((view: ViewRef) => void)`         |         |
| `accessibilityLabel`       | `string`                                       |         |
| `accessibilityDescribedBy` | `ViewRef`                                      |         |
| `accessibilityState`       | `AccessibilityState`                           |         |

<!-- /api -->
