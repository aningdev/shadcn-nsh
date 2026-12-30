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

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](/docs/icons) for adding it.

```tsx
<Combobox value={value} onValueChange={(value) => setValue(value)}>
  <ComboboxTrigger />
  <ComboboxContent>
    <ComboboxItem value="react">React</ComboboxItem>
    <ComboboxItem value="vue">Vue</ComboboxItem>
  </ComboboxContent>
</Combobox>
```

Inside a `Field` the combobox follows the field's `invalid` and `disabled`, and `FieldLabel` names the input while a press on the label opens the list. The trigger opens and closes the list, typing filters and opens it, and tabbing in does not open it; with a pointer, a press on the field puts the caret there.

## Composition

Use the following composition to build a `Combobox`:

```text
Combobox
├── ComboboxTrigger
├── ComboboxChips
│   └── ComboboxChip
│       └── ComboboxChipRemove
└── ComboboxContent
    ├── ComboboxHeader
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
    />
  )}
</ComboboxChips>
```

A chip's children take the place of its title and its remove button. Leave out `ComboboxChipRemove` and the value stays:

```tsx
<ComboboxChips>
  {(value) =>
    value === "ada" ? (
      <ComboboxChip value={value}>You</ComboboxChip>
    ) : (
      <ComboboxChip value={value}>
        {nameOf(value)}
        <ComboboxChipRemove />
      </ComboboxChip>
    )
  }
</ComboboxChips>
```

### Remote search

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

`filterable={false}` leaves filtering to the app: `onQueryChange` reports each query and `items` holds the rows that answer it. `loading` keeps the empty row off while a request is out, and `autoFocus` focuses the field once the list shows.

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

### A title above the choices

```tsx
<ComboboxContent>
  <ComboboxHeader>Suggested reviewers</ComboboxHeader>
  <ComboboxItem value="ada">Ada Lovelace</ComboboxItem>
</ComboboxContent>
```

### Keywords

```tsx
<ComboboxContent>
  <ComboboxItem value="react" keywords={["frontend", "ui"]}>
    React
  </ComboboxItem>
</ComboboxContent>
```

### A trigger of your own

```tsx
<ComboboxTrigger>
  <Icon icon={ChevronRight} size={14} tint={colors.mutedForeground} />
</ComboboxTrigger>
```

## API

`ComboboxContent` mounts [`nsh/base` Combobox](https://nsh.dev/elements/combobox); every base prop passes through except open state, the value and its callbacks, `placeholder`, `cleanable`, `disabled`, `triggerButton`, `items`, `children`, `placement`, `offset` and `margin`, which `side`, `sideOffset` and `collisionPadding` replace. `listboxProps` fills the popup, the backdrop and the rows.

| Part                  | Props                                                                                                                                                                                                                    | Description                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `Combobox`            | `value` / `defaultValue` (`string \| null`, or `string[]` with `multiple`), `multiple`, `open` / `defaultOpen`, `disabled`, `cleanable`, `placeholder`, `onValueChange`, `onOpenChange`, `onOpen`, `onClose`, `onCancel` | The root: one value, or several when `multiple` is set. `onValueChange` follows that: `string \| null`, or `string[]`. |
| `ComboboxTrigger`     | a `Button`'s props (`children`, `variant`, `size`, `icon`, `pending`, `disabled`, `class`, `classList`, `style`, `testID`, the accessibility ones)                                                                       | The disclosure at the field's end (a `ComboboxToggle` by default).                                                     |
| `ComboboxContent`     | `items` (instead of `ComboboxItem` children), `minWidth`, `presentation` (`"auto" \| "popover" \| "sheet"`), `children`                                                                                                  | The field and the list anchored to it; it mounts `nsh/base` Combobox; `presentation` picks a popup or a bottom sheet.  |
| `ComboboxHeader`      | `children`; every view prop                                                                                                                                                                                              | What stays above the rows: a title, or an element of the app's own                                                     |
| `ComboboxItem`        | `value`, `disabled`, `group`, `keywords`, `children` (a string is its title)                                                                                                                                             | One choice in the list.                                                                                                |
| `ComboboxChips`       | `children`: a `(value) => JSX.Element` that draws each one, a `ComboboxChip` by default                                                                                                                                  | The chosen values as chips at the field's start (NSH's `prefix`).                                                      |
| `ComboboxChip`        | `value`, `children` (the item's title and a `ComboboxChipRemove` by default), `leading`, and every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                           | One value's chip. It has to sit inside `<Combobox>`.                                                                   |
| `ComboboxChipRemove`  | `nsh/base` Button's props except `children`                                                                                                                                                                              | Takes its chip's value away; it has to sit inside a `ComboboxChip`.                                                    |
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

Without `multiple` a choice replaces the last one and closes the list; with `multiple` each choice toggles and the list stays open. `details.reason` is `"itemPress"` for a row, `"clearPress"` for the clear button, `"removePress"` for a chip, or `"none"` when the clear button and the last row toggle cannot be told apart; `details.source` is `"keyboard"` or `"pointer"` where the change was raised here. `onOpenChange` uses `nsh/base`'s `OpenChangeReason` names with the same source.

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

`items` replaces the `ComboboxItem` children, and `footer` sits in the popup with `footerClass` and `footerStyle` over it. `presentation` follows Menu: `auto` opens a popup on desktops and regular-width tablets and a sheet on phones and compact windows, `popover` always opens at the field, and `sheet` always opens as a bottom sheet. `ComboboxEmpty` shows wherever it is written under the root while the query matches nothing.

### ComboboxHeader

It stays above the rows while they scroll, in the popup and in the sheet. A string is the title; an element of the app's own is drawn as given. It takes every view prop.

### ComboboxTrigger

<!-- api:ComboboxTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A string child is a `Button` and takes its props; any other child is drawn as given and takes none of them, so `testID` does not land on it. `accessibilityLabel` names either one; the default toggle has no text of its own.

### ComboboxChips

<!-- api:ComboboxChips -->

| Prop       | Type                             | Default |
| ---------- | -------------------------------- | ------- |
| `children` | `(value: string) => JSX.Element` |         |

<!-- /api -->

Typing beside the chips still filters through the combobox's input.

### ComboboxChip

<!-- api:ComboboxChip -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `value`    | `string`      |         |
| `children` | `JSX.Element` |         |
| `leading`  | `JSX.Element` |         |

<!-- /api -->

`ComboboxChip` and `ComboboxChips` render only under `<Combobox>` and throw outside it: `Combobox parts must be used within <Combobox>`. A chip's label is its item's title and its remove button drops that value; `leading` puts a mark at its start, and children replace the title and the button. A function child of `ComboboxChips` draws each chip instead of the default one. A chip drawn elsewhere, such as a summary beside the field, is the app's own: read `value` and update it on the chip's press.

### ComboboxChipRemove

Put it last in a `ComboboxChip`; outside one it throws. It is named after the item (`Remove Ada`) unless `accessibilityLabel` says otherwise, calls `onPress`, then takes the chip's value away with the reason `removePress`. It takes no press while the combobox is disabled.

### ComboboxItem

<!-- api:ComboboxItem -->

| Prop       | Type       | Default |
| ---------- | ---------- | ------- |
| `value`    | `string`   |         |
| `keywords` | `string[]` |         |
| `disabled` | `boolean`  |         |
| `group`    | `string`   |         |
| `children` | `string`   |         |

<!-- /api -->

`keywords` are extra words the search matches besides the title.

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
