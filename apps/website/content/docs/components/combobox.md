---
title: Combobox
description: A searchable field with a list of choices and chips for the values chosen, on the shared listbox look.
related: [select, listbox, menu, command]
component: true
demo: combobox
---

## Installation

```npm
npx shadcn-nsh@latest add combobox
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Combobox } from "shadcn-nsh/combobox";
```

## Usage

```tsx
import { Combobox, ComboboxContent, ComboboxItem, ComboboxTrigger } from "@/components/ui/combobox";
import { Icon } from "@/lib/ui/icons";
```

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](/docs/icons) for adding it and picking a size and color.

```tsx
<Combobox value={value} onValueChange={(value) => setValue(value)}>
  <ComboboxTrigger />
  <ComboboxContent>
    <ComboboxItem value="react">React</ComboboxItem>
    <ComboboxItem value="vue">Vue</ComboboxItem>
  </ComboboxContent>
</Combobox>
```

Without `multiple`, `value` is the chosen item or `null` (`string | null`); with `multiple`, the
chosen items (`string[]`). Inside a `Field` the combobox follows the field's `invalid` — its edge and
focus ring in the danger tone — and `disabled`, and the field's `FieldLabel` names the input for
screen readers while a press on the label opens the list. The trigger opens and closes the list,
typing filters it and opens it, and tabbing in does not open it: with a pointer, a press on the field
puts the caret there, so the trigger's chevron is the way in.

## Composition

Use the following composition to build a `Combobox`:

```text
Combobox
├── ComboboxTrigger
├── ComboboxChips
│   └── ComboboxChip
└── ComboboxContent
    ├── ComboboxEmpty
    ├── ComboboxGroup
    │   ├── ComboboxGroupLabel
    │   └── ComboboxItem
    └── ComboboxItem
```

## Examples

### Disabled and cleanable

```tsx
<Combobox disabled>…</Combobox>
<Combobox cleanable>…</Combobox>
```

### One value

```tsx
const assignee = signal<string | null>(null);

<Combobox value={assignee()} onValueChange={(value) => assignee.set(value)}>
  <ComboboxTrigger />
  <ComboboxContent>
    <ComboboxItem value="ada">Ada Lovelace</ComboboxItem>
    <ComboboxItem value="grace">Grace Hopper</ComboboxItem>
  </ComboboxContent>
</Combobox>;
```

### Several values

```tsx
<Combobox multiple value={tags} onValueChange={(value) => setTags(value)}>
  …
</Combobox>
```

### Chips in the field

```tsx
<Combobox multiple value={tags} onValueChange={(value) => setTags(value)}>
  <ComboboxChips />
  <ComboboxContent>…</ComboboxContent>
</Combobox>
```

```tsx
<ComboboxChips>
  {(value) => (
    <ComboboxChip
      value={value}
      leading={<Avatar name={name} style={{ width: 18, height: 18 }} />}
      showRemove={value !== "ada"}
    />
  )}
</ComboboxChips>
```

### Remote search

`filterable={false}` leaves the filtering to the app: `onQueryChange` reports each query and
`items` holds the rows that answer it. While the request is out, `loading` keeps `empty` off the
list, marks it busy and draws the `ui.combobox.loading` row; `autoFocus` focuses the field once
the list shows.

```tsx
const query = signal("");
const loading = signal(false);
const results = signal<ComboboxItemData[]>([]);

<Combobox value={value()} onValueChange={(value) => value.set(value)}>
  <ComboboxTrigger accessibilityLabel="Assignee" />
  <ComboboxContent
    filterable={false}
    loading={loading()}
    autoFocus
    items={results()}
    onQueryChange={({ query: next }) => {
      query.set(next);
      loading.set(true);
      search(next).then((rows) => {
        results.set(rows);
        loading.set(false);
      });
    }}
  />
</Combobox>;
```

### Groups and an empty list

```tsx
<ComboboxContent>
  <ComboboxGroup>
    <ComboboxGroupLabel>Front end</ComboboxGroupLabel>
    <ComboboxItem value="react">React</ComboboxItem>
  </ComboboxGroup>
  <ComboboxEmpty>No matches</ComboboxEmpty>
</ComboboxContent>
```

### A trigger of your own

```tsx
<ComboboxTrigger>
  <Icon icon={ChevronRight} size={14} tint={colors.mutedForeground} />
</ComboboxTrigger>
```

## API

The root owns the open flag and the chosen values; `ComboboxContent` mounts [`nsh/base`
Combobox](https://nsh.dev/elements/combobox) and every base prop passes through except open state,
the value and its callbacks, `placeholder`, `cleanable`, `disabled`, `triggerButton`, `items`,
`children`, `placement`, `offset` and `margin`, which `side`, `sideOffset` and `collisionPadding`
replace. `listboxProps` fills the popup, the backdrop and the rows, while the field is the combobox
look's alone.

| Part                  | Props                                                                                                                                                                                                                    | Description                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `Combobox`            | `value` / `defaultValue` (`string \| null`, or `string[]` with `multiple`), `multiple`, `open` / `defaultOpen`, `disabled`, `cleanable`, `placeholder`, `onValueChange`, `onOpenChange`, `onOpen`, `onClose`, `onCancel` | The root: one value, or several when `multiple` is set. `onValueChange` follows that: `string \| null`, or `string[]`. |
| `ComboboxTrigger`     | a `Button`'s props (`children`, `variant`, `size`, `icon`, `pending`, `disabled`, `class`, `classList`, `style`, `testID`, the accessibility ones)                                                                       | The disclosure at the field's end (a `ComboboxToggle` by default).                                                     |
| `ComboboxContent`     | `items` (instead of `ComboboxItem` children), `minWidth`, `presentation` (`"auto" \| "popover" \| "sheet"`), `children`                                                                                                  | The field and the list anchored to it; it mounts `nsh/base` Combobox; `presentation` picks a popup or a bottom sheet.  |
| `ComboboxItem`        | `value`, `disabled`, `group`, `children` (a string is its title)                                                                                                                                                         | One choice in the list.                                                                                                |
| `ComboboxChips`       | `children`: a `(value) => JSX.Element` that draws each one, a `ComboboxChip` by default                                                                                                                                  | The chosen values as chips at the field's start (NSH's `prefix`).                                                      |
| `ComboboxChip`        | `value`, `children` (its text, the item's title by default), `leading`, `showRemove` (default `true`), and every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                             | One value's chip. It has to sit inside `<Combobox>`.                                                                   |
| `ComboboxGroup`       | `children`, and every view prop                                                                                                                                                                                          | A section of the list.                                                                                                 |
| `ComboboxGroupLabel`  | `children` (a string)                                                                                                                                                                                                    | A section's name.                                                                                                      |
| `ComboboxEmpty`       | `children` (the message)                                                                                                                                                                                                 | What the list shows while the query matches nothing.                                                                   |
| `ComboboxOption`      | `item`, `note`, `leading`, `description`                                                                                                                                                                                 | A row, for `renderItem`.                                                                                               |
| `ComboboxGroupHeader` | `group`                                                                                                                                                                                                                  | A group's header, for `renderGroup`.                                                                                   |

### ComboboxSingle

<!-- api:ComboboxSingle -->

| Prop            | Type                                                                            | Default     |
| --------------- | ------------------------------------------------------------------------------- | ----------- |
| `id`            | `string`                                                                        |             |
| `open`          | `boolean \| null`                                                               |             |
| `defaultOpen`   | `boolean`                                                                       |             |
| `disabled`      | `boolean`                                                                       |             |
| `cleanable`     | `boolean`                                                                       |             |
| `placeholder`   | `string`                                                                        |             |
| `size`          | `FieldSize`                                                                     | `"md"`      |
| `variant`       | `FieldVariant`                                                                  | `"default"` |
| `children`      | `JSX.Element`                                                                   |             |
| `onOpenChange`  | `(open: boolean, details: ChangeDetails<ComboboxOpenChangeReason>) => void`     |             |
| `onOpen`        | `() => void`                                                                    |             |
| `onClose`       | `() => void`                                                                    |             |
| `onCancel`      | `() => void`                                                                    |             |
| `multiple`      | `false`                                                                         |             |
| `value`         | `string \| null`                                                                |             |
| `defaultValue`  | `string \| null`                                                                |             |
| `onValueChange` | `(value: string \| null, details: ChangeDetails<ComboboxChangeReason>) => void` |             |

<!-- /api -->

### ComboboxMultiple

<!-- api:ComboboxMultiple -->

| Prop            | Type                                                                        | Default     |
| --------------- | --------------------------------------------------------------------------- | ----------- |
| `id`            | `string`                                                                    |             |
| `open`          | `boolean \| null`                                                           |             |
| `defaultOpen`   | `boolean`                                                                   |             |
| `disabled`      | `boolean`                                                                   |             |
| `cleanable`     | `boolean`                                                                   |             |
| `placeholder`   | `string`                                                                    |             |
| `size`          | `FieldSize`                                                                 | `"md"`      |
| `variant`       | `FieldVariant`                                                              | `"default"` |
| `children`      | `JSX.Element`                                                               |             |
| `onOpenChange`  | `(open: boolean, details: ChangeDetails<ComboboxOpenChangeReason>) => void` |             |
| `onOpen`        | `() => void`                                                                |             |
| `onClose`       | `() => void`                                                                |             |
| `onCancel`      | `() => void`                                                                |             |
| `multiple`      | `true`                                                                      |             |
| `value`         | `string[] \| null`                                                          |             |
| `defaultValue`  | `string[]`                                                                  |             |
| `onValueChange` | `(value: string[], details: ChangeDetails<ComboboxChangeReason>) => void`   |             |

<!-- /api -->

Without `multiple` a choice replaces the last one and closes the list; with `multiple` each one
toggles and the list stays open, and the field shows the chosen titles as its prompt. `details.reason`
is `"itemPress"` for a row, `"clearPress"` for the clear button, `"removePress"` for a chip, and
`"none"` when the clear button and the last row toggle cannot be told apart; `details.source` is
`"keyboard"` or `"pointer"` where the change was raised here. `onOpenChange` uses `nsh/base`'s
`OpenChangeReason` names with the same source.

### ComboboxContent

<!-- api:ComboboxContent -->

| Prop           | Type                 | Default |
| -------------- | -------------------- | ------- |
| `presentation` | `MenuPresentation`   |         |
| `items`        | `ComboboxItemData[]` |         |
| `minWidth`     | `number`             |         |
| `size`         | `FieldSize`          |         |
| `variant`      | `FieldVariant`       |         |
| `filterable`   | `boolean`            |         |
| `loading`      | `boolean`            |         |
| `autoFocus`    | `boolean`            |         |
| `children`     | `JSX.Element`        |         |

<!-- /api -->

`items` replaces the `ComboboxItem` children. `presentation` follows Menu: `auto` opens a popup on desktops and regular-width tablets and a sheet on phones and compact windows, `popover` always opens at the field, and `sheet` always opens as a bottom sheet. `footer` sits in the popup's own box above a hairline,
with `footerClass` and `footerStyle` over it, and `ComboboxEmpty` registers itself, so it shows
wherever it is written under the root while the query matches nothing.

### ComboboxTrigger

<!-- api:ComboboxTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A string child is a `Button` and takes its props; anything else is drawn as given and takes none of
them, `testID` landing nowhere on an element child. `accessibilityLabel` names either one, the
default toggle being a chevron with no text of its own.

### ComboboxChips

<!-- api:ComboboxChips -->

| Prop       | Type                             | Default |
| ---------- | -------------------------------- | ------- |
| `children` | `(value: string) => JSX.Element` |         |

<!-- /api -->

The chips are that `prefix` and not a field of their own, so typing beside them still filters
through the combobox's input, and the field grows down as they wrap.

### ComboboxChip

<!-- api:ComboboxChip -->

| Prop         | Type          | Default |
| ------------ | ------------- | ------- |
| `value`      | `string`      |         |
| `children`   | `string`      |         |
| `leading`    | `JSX.Element` |         |
| `showRemove` | `boolean`     | `true`  |

<!-- /api -->

`ComboboxChip` and `ComboboxChips` render only under `<Combobox>`, as its field's prefix or anywhere
else beneath the root, and throw outside it: `Combobox parts must be used within <Combobox>`. A chip
drawn somewhere else — a summary beside the field — is the app's own: read `value` and update it
from the chip's press. A chip's label is its item's title and its remove button drops that value (`ui.combobox.remove`,
translated, names it for screen readers),
`leading` puts a mark at its start, `showRemove={false}` keeps the value against a stray press, and a
function child draws each chip instead of the default one. A chip is a flat badge inside the field —
20 points high with a pointer, 28 on touch, its ground, edge and corner the badge's, its label in the
badge's size and weight — and it draws as text in the field's row in a terminal.

### ComboboxItem

<!-- api:ComboboxItem -->

| Prop       | Type      | Default |
| ---------- | --------- | ------- |
| `value`    | `string`  |         |
| `disabled` | `boolean` |         |
| `group`    | `string`  |         |
| `children` | `string`  |         |

<!-- /api -->

### ComboboxEmpty

<!-- api:ComboboxEmpty -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `children` | `string` |         |

<!-- /api -->

### ComboboxOption

<!-- api:ComboboxOption -->

| Prop          | Type          | Default |
| ------------- | ------------- | ------- |
| `item`        | `SelectEntry` |         |
| `note`        | `string`      |         |
| `leading`     | `JSX.Element` |         |
| `description` | `string`      |         |

<!-- /api -->

### ComboboxGroupHeader

<!-- api:ComboboxGroupHeader -->

| Prop    | Type          | Default |
| ------- | ------------- | ------- |
| `group` | `SelectGroup` |         |

<!-- /api -->

### ComboboxGroup

<!-- api:ComboboxGroup -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### ComboboxGroupLabel

<!-- api:ComboboxGroupLabel -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `children` | `string` |         |

<!-- /api -->
