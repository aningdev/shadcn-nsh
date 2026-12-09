---
title: Combobox
description: A searchable field with a list of choices and chips for the values chosen, on the shared listbox look.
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

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](../icons) for adding it and picking a size and color.

```tsx
<Combobox value={value} onValueChange={(value) => setValue(value)}>
  <ComboboxTrigger />
  <ComboboxContent>
    <ComboboxItem value="react">React</ComboboxItem>
    <ComboboxItem value="vue">Vue</ComboboxItem>
  </ComboboxContent>
</Combobox>
```

Without `multiple`, `value` is the chosen item or `null` (`string | null`). With `multiple`, it is the chosen items (`string[]`).

Inside a `Field` the combobox follows the field's `invalid` (its edge in the danger tone) and
`disabled`, and the field's `FieldLabel` names the input for screen readers; a press on the label opens the
list.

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
    │   ├── ComboboxLabel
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

Leave `multiple` out. A choice replaces the last one and closes the list. `onValueChange` receives the value (`string | null`) and `details` (`reason: "none"`: `nsh/base` carries no reason for a choice).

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

The trigger opens and closes the list. The field's input takes typing, and typing opens the list
filtered as you type (`nsh/base` also toggles on the input's press — `references/nsh/crates/nsh-base/src/combobox.rs`,
its `on_press` — but a click on macOS lands in the field editor for the caret,
`references/nsh/crates/nsh-platform-macos/src/text_input.rs`, so with a pointer the arrow is the way
in). Clicking the field puts the caret there and does not open the list; tabbing into it does not
either.

### Several values

`multiple` toggles an item and keeps the list open; the field shows the chosen titles.

```tsx
<Combobox multiple value={tags} onValueChange={(value) => setTags(value)}>
  …
</Combobox>
```

### Chips in the field

`ComboboxChips` draws the chosen values as chips at the start of the field — where NSH puts a
multiple combobox's `prefix` — so the input keeps the query and the field grows down as the chips
wrap. A chip's label is its item's title, and its remove button drops that value. A chip is a flat
badge inside the field: the theme's `badge.field` gives its corner, ground and edge.

```tsx
<Combobox multiple value={tags} onValueChange={(value) => setTags(value)}>
  <ComboboxChips />
  <ComboboxContent>…</ComboboxContent>
</Combobox>
```

A chip can take a mark at its start (`lead`) or keep its value against a stray press
(`showRemove={false}`); a function child draws each value's chip instead of the default one:

```tsx
<ComboboxChips>
  {(value) => (
    <ComboboxChip
      value={value}
      lead={<Avatar name={name} style={{ width: 18, height: 18 }} />}
      showRemove={value !== "ada"}
    />
  )}
</ComboboxChips>
```

The chips are that `prefix`, not a field of their own: typing beside them still filters through the
combobox's input, and a text field of its own beside the chips is a second control.

`ComboboxChip` and `ComboboxChips` render only inside `<Combobox>` — as `ComboboxChips` (the field's
prefix) or anywhere else under that root, including as a sibling of `ComboboxContent`. Outside the
root they throw. A chip drawn somewhere else, a summary beside the field, is the app's own: read
`value` and update it from the chip's press.

### Groups and an empty list

```tsx
<ComboboxContent>
  <ComboboxGroup>
    <ComboboxLabel>Front end</ComboboxLabel>
    <ComboboxItem value="react">React</ComboboxItem>
  </ComboboxGroup>
  <ComboboxEmpty>No matches</ComboboxEmpty>
</ComboboxContent>
```

### A trigger of your own

A string child is a `Button`; anything else is drawn as given. `testID` reaches the
button or the default toggle, and `accessibilityLabel` names it (the default toggle is a
chevron with no text of its own).

```tsx
<ComboboxTrigger>
  <Icon icon={ChevronRight} size={14} tint={colors.mutedForeground} />
</ComboboxTrigger>
```

## API

The root owns the open flag and the chosen values; `ComboboxContent` mounts [`nsh/base` Combobox](https://nsh.dev/elements/combobox) and every base prop passes through except those, the query (`query`, `defaultQuery`, `onQueryChange`) among them: the field holds no query of its own beyond what the base keeps. The combobox look and `listboxProps` fill the field and the popup by default; `footer` sits in the popup's own box (a hairline above it, `footerClass` and `footerStyle` over that); `ComboboxOption`, `ComboboxGroupLabel` and `ComboboxEmpty` are the rows, the headers and the empty note an app draws itself in `renderItem`, `renderGroup` and `empty`.

| Part                 | Props                                                                                                                                                                                                                    | Description                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `Combobox`           | `value` / `defaultValue` (`string \| null`, or `string[]` with `multiple`), `multiple`, `open` / `defaultOpen`, `disabled`, `cleanable`, `placeholder`, `onValueChange`, `onOpenChange`, `onOpen`, `onClose`, `onCancel` | The root: one value, or several when `multiple` is set. `onValueChange` follows that: `string \| null`, or `string[]`. |
| `ComboboxTrigger`    | a `Button`'s props (`children`, `variant`, `size`, `icon`, `pending`, `disabled`, `class`, `classList`, `style`, `testID`, the accessibility ones)                                                                       | The disclosure at the field's end (a `ComboToggle` by default).                                                        |
| `ComboboxContent`    | `items` (instead of `ComboboxItem` children), `minWidth`, `children`                                                                                                                                                     | The field and the list anchored to it; it mounts `nsh/base` Combobox.                                                  |
| `ComboboxItem`       | `value`, `disabled`, `group`, `children` (a string is its title)                                                                                                                                                         | One choice in the list.                                                                                                |
| `ComboboxChips`      | `children`: a `(value) => JSX.Element` that draws each one, a `ComboboxChip` by default                                                                                                                                  | The chosen values as chips at the field's start (NSH's `prefix`).                                                      |
| `ComboboxChip`       | `value`, `children` (its text, the item's title by default), `lead`, `showRemove` (default `true`), and every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                | One value's chip. It has to sit inside `<Combobox>`.                                                                   |
| `ComboboxGroup`      | `children`, and every view prop                                                                                                                                                                                          | A section of the list.                                                                                                 |
| `ComboboxLabel`      | `children` (a string)                                                                                                                                                                                                    | A section's name.                                                                                                      |
| `ComboboxEmpty`      | `children` (the message)                                                                                                                                                                                                 | What the list shows while the query matches nothing.                                                                   |
| `ComboboxOption`     | `item`, `note`, `lead`, `detail`                                                                                                                                                                                         | A row, for `renderItem`.                                                                                               |
| `ComboboxGroupLabel` | `group`                                                                                                                                                                                                                  | A group's header, for `renderGroup`.                                                                                   |

### ComboboxSingle

<!-- api:ComboboxSingle -->

| Prop            | Type                                                      | Default |
| --------------- | --------------------------------------------------------- | ------- |
| `multiple`      | `false`                                                   |         |
| `value`         | `string \| null`                                          |         |
| `defaultValue`  | `string \| null`                                          |         |
| `onValueChange` | `(value: string \| null, details: ChangeDetails) => void` |         |

<!-- /api -->

### ComboboxMultiple

<!-- api:ComboboxMultiple -->

| Prop            | Type                                                | Default |
| --------------- | --------------------------------------------------- | ------- |
| `multiple`      | `true`                                              |         |
| `value`         | `string[] \| null`                                  |         |
| `defaultValue`  | `string[]`                                          |         |
| `onValueChange` | `(value: string[], details: ChangeDetails) => void` |         |

<!-- /api -->

### ComboboxContent

<!-- api:ComboboxContent -->

| Prop       | Type                   | Default |
| ---------- | ---------------------- | ------- |
| `items`    | `ComboboxSelectItem[]` |         |
| `minWidth` | `number`               |         |
| `children` | `JSX.Element`          |         |

<!-- /api -->

### ComboboxTrigger

<!-- api:ComboboxTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### ComboboxChips

<!-- api:ComboboxChips -->

| Prop       | Type                             | Default |
| ---------- | -------------------------------- | ------- |
| `children` | `(value: string) => JSX.Element` |         |

<!-- /api -->

### ComboboxChip

<!-- api:ComboboxChip -->

| Prop         | Type          | Default |
| ------------ | ------------- | ------- |
| `value`      | `string`      |         |
| `children`   | `string`      |         |
| `lead`       | `JSX.Element` |         |
| `showRemove` | `boolean`     | `true`  |

<!-- /api -->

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

| Prop     | Type          | Default |
| -------- | ------------- | ------- |
| `item`   | `SelectEntry` |         |
| `note`   | `string`      |         |
| `lead`   | `JSX.Element` |         |
| `detail` | `string`      |         |

<!-- /api -->

### ComboboxGroupLabel

<!-- api:ComboboxGroupLabel -->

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

### ComboboxLabel

<!-- api:ComboboxLabel -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `children` | `string` |         |

<!-- /api -->
