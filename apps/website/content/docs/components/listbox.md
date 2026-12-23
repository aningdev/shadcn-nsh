---
title: Listbox
description: A column of rows, one of them chosen, walked with the arrow keys while the list has the focus.
related: [select, combobox, menu, command]
component: true
demo: listbox
---

## Installation

```npm
npx shadcn-nsh@latest add listbox
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Listbox } from "shadcn-nsh/listbox";
```

## Usage

```tsx
import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox";
```

```tsx
<Listbox
  accessibilityLabel="Sort order"
  value={order()}
  onValueChange={(next) => {
    if (typeof next === "string") order.set(next);
  }}
>
  <ListboxItem value="recent" textValue="Recent">
    <ItemContent>
      <ItemTitle>Recent</ItemTitle>
      <ItemDescription>Newest first</ItemDescription>
    </ItemContent>
    <ListboxItemIndicator />
  </ListboxItem>
  <ListboxItem value="unread" textValue="Unread">
    <ItemContent>
      <ItemTitle>Unread</ItemTitle>
    </ItemContent>
    <ListboxItemIndicator />
  </ListboxItem>
</Listbox>
```

A listbox is a list of options, all visible, of which one is chosen — or, with `multiple`, several.
Press a row to choose it, or take the list's focus and walk the rows with the arrow keys, choosing
with Space or Enter: the list is a single Tab stop, and Page Up and Page Down move ten rows.

- Typing jumps to a row whose title starts with the typed text (case-insensitively; disabled rows
  are skipped, the buffer resets after a short pause).
- `activation="automatic"` on a single-select list chooses the row the arrow keys, Home, End or
  typeahead move to; the default `"manual"` moves only the highlight, and Space or Enter chooses.
- A list of actions is a [DropdownMenu](/components/menu), a few options side by side a
  [SegmentedControl](/components/segmented-control), and a long option set a
  [Select](/components/select).
- The list owns the chosen row (`value`, or `defaultValue` while `value` is left out) and reports
  changes through `onValueChange(value, details)`. `details.reason` is `"itemPress"` for a press or
  Space/Return (Shift included), and `"listNavigation"` for an automatic list's keys or typeahead,
  a Shift range walked with the keys, or Ctrl/Cmd+A selecting all; `details.source` is `"keyboard"`
  for the key paths and follows the input modality for a row press. `details.cancel()` keeps the old
  value.
- With `deselectable`, pressing the chosen row of a single-select list clears the value to `null`.
  With `readOnly`, the list keeps focus and the keys move its highlight, but presses and keys never
  change the value.
- The arrows wrap past the ends unless `loop={false}`; Shift ranges never wrap.
- Every row a screen reader reads is an `option` with its `selected` and `disabled` state; a disabled
  row is skipped by the keys and tells no press. A row added, removed or disabled later needs no
  bookkeeping: the list resolves where the keys are each time it is asked.
- A row is an [Item](/components/item), and a `ListboxItemIndicator` beside its content is the check
  on a chosen row.

## Composition

Use the following composition to build a `Listbox`:

```text
Listbox
├── ListboxGroup
│   ├── ListboxGroupLabel
│   └── ListboxItem
└── ListboxSeparator
```

## Examples

### Disabled

```tsx
<Listbox accessibilityLabel="Disabled sort order" defaultValue="recent" disabled>
  <ListboxItem value="recent" textValue="Recent">
    …
  </ListboxItem>
</Listbox>
```

### A row the user cannot pick

```tsx
<ListboxItem value="archive" textValue="Archive" disabled>
  <ItemContent>
    <ItemTitle>Archive</ItemTitle>
  </ItemContent>
</ListboxItem>
```

A disabled row is skipped by the arrow keys, tells no press and reads as `disabled`.

### Sections

```tsx
<Listbox accessibilityLabel="Filing" defaultValue="today">
  <ListboxGroup>
    <ListboxGroupLabel>Today</ListboxGroupLabel>
    <ListboxItem value="today" textValue="Today's mail">
      …
    </ListboxItem>
  </ListboxGroup>
  <ListboxSeparator />
  <ListboxGroup>
    <ListboxGroupLabel>Earlier</ListboxGroupLabel>
    <ListboxItem value="last-week" textValue="Last week">
      …
    </ListboxItem>
  </ListboxGroup>
</Listbox>
```

A group names its rows to screen readers; a separator divides one group from the next.

### In a row

```tsx
<Listbox accessibilityLabel="View" orientation="horizontal" defaultValue="list">
  <ListboxItem value="list" textValue="List">
    …
  </ListboxItem>
  <ListboxItem value="grid" textValue="Grid">
    …
  </ListboxItem>
</Listbox>
```

`orientation="horizontal"` lays the rows across and walks them with the left and right arrows.

### The check beside the chosen row

```tsx
<ListboxItem value="recent" textValue="Recent">
  <ItemContent>
    <ItemTitle>Recent</ItemTitle>
  </ItemContent>
  <ListboxItemIndicator />
</ListboxItem>
```

### Deselectable

```tsx
<Listbox accessibilityLabel="Filter" defaultValue="all" deselectable>
  <ListboxItem value="all" textValue="All">
    …
  </ListboxItem>
</Listbox>
```

### Read only

```tsx
<Listbox accessibilityLabel="Sort order" defaultValue="recent" readOnly>
  <ListboxItem value="recent" textValue="Recent">
    …
  </ListboxItem>
</Listbox>
```

### No loop

```tsx
<Listbox accessibilityLabel="Sort order" defaultValue="recent" loop={false}>
  <ListboxItem value="recent" textValue="Recent">
    …
  </ListboxItem>
</Listbox>
```

### Reordering

Give the list `onReorder` and the app moves its own rows. The list never stores the order: it
reports `{ from, to }`, where `to` is the index to insert the row at after taking it out at
`from`.

```tsx
const move = <T,>(list: readonly T[], from: number, to: number): T[] => {
  const next = [...list];
  const [row] = next.splice(from, 1);
  next.splice(to, 0, row);
  return next;
};

<Listbox
  accessibilityLabel="Sort order"
  value={order()}
  onValueChange={(next) => {
    if (typeof next === "string") order.set(next);
  }}
  onReorder={({ from, to }) => {
    rows.set(move(rows(), from, to));
  }}
>
  <ListboxItem value="recent" textValue="Recent">
    …
  </ListboxItem>
  <ListboxItem value="unread" textValue="Unread">
    …
  </ListboxItem>
</Listbox>;
```

- Drag a row by its body to move it; dropping it back where it came from reports nothing, and
  focus follows the row after a move or a drop.
- With a row focused, Alt+Up / Alt+Down (Option on macOS) moves it one place, and assistive
  technology offers “Move up” and “Move down”.
- Reordering skips disabled rows and moves a row only inside its own list; on a touch screen a long
  press starts the drag, and the list does not scroll itself when a row is dragged to its edge.

### Controlled

```tsx
<Listbox
  accessibilityLabel="Labels"
  multiple
  value={held()}
  onValueChange={(next) => held.set(Array.isArray(next) ? next : [])}
>
  <ListboxItem value="a" textValue="Work">
    …
  </ListboxItem>
  <ListboxItem value="b" textValue="Personal">
    …
  </ListboxItem>
</Listbox>
```

With `multiple` the value is a list of values: a press or a key toggles the row in it; hold Shift
to select a range from the anchor row, and Ctrl/Cmd+A selects every enabled row or clears them once
all are selected. A controlled list keeps the value the app sets, so the app can refuse a change
with `details.cancel()`.

## API

`Listbox` and its rows take [`nsh` View](https://nsh.dev/elements/view) props except `role` and
`onPress`. Give the list an `accessibilityLabel`, and a `textValue` to a row whose text does not say
its name.

| Part                   | Props                                                                                                                                                                                                                                                                                                                                                                                                   | Description                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `Listbox`              | `value`: `string \| string[] \| null`, `defaultValue`: `string \| string[] \| null`, `onValueChange(value, details)`, `multiple`: `boolean`, `deselectable`: `boolean`, `readOnly`: `boolean`, `loop`: `boolean`, `orientation`: `"vertical" \| "horizontal"`, `activation`: `"automatic" \| "manual"`, `disabled`: `boolean`, `onReorder`: `(event: { from: number; to: number }) => void`, `children` | The list that owns which row is chosen          |
| `ListboxItem`          | `value`: `string`, `textValue`: `string`, `disabled`: `boolean`, `onPress`, `children`                                                                                                                                                                                                                                                                                                                  | A row of the list, with the `Item` parts inside |
| `ListboxItemIndicator` | `class`, `style`                                                                                                                                                                                                                                                                                                                                                                                        | The check beside the chosen row                 |
| `ListboxGroup`         | `children`                                                                                                                                                                                                                                                                                                                                                                                              | A section of the list's rows                    |
| `ListboxGroupLabel`    | `children`: `string`                                                                                                                                                                                                                                                                                                                                                                                    | A section's name, drawn and announced           |
| `ListboxSeparator`     | `class`, `style`                                                                                                                                                                                                                                                                                                                                                                                        | A hairline between sections                     |

### Listbox

<!-- api:Listbox -->

| Prop            | Type                                                                                       | Default      |
| --------------- | ------------------------------------------------------------------------------------------ | ------------ |
| `value`         | `string \| string[] \| null`                                                               |              |
| `defaultValue`  | `string \| string[] \| null`                                                               |              |
| `onValueChange` | `(value: string \| string[] \| null, details: ChangeDetails<ListboxChangeReason>) => void` |              |
| `multiple`      | `boolean`                                                                                  | `false`      |
| `deselectable`  | `boolean`                                                                                  | `false`      |
| `readOnly`      | `boolean`                                                                                  | `false`      |
| `loop`          | `boolean`                                                                                  | `true`       |
| `orientation`   | `"vertical" \| "horizontal"`                                                               | `"vertical"` |
| `activation`    | `"automatic" \| "manual"`                                                                  | `"manual"`   |
| `onReorder`     | `(event: ReorderEvent) => void`                                                            |              |
| `children`      | `JSX.Element`                                                                              |              |

<!-- /api -->

### ListboxItem

<!-- api:ListboxItem -->

| Prop        | Type     | Default |
| ----------- | -------- | ------- |
| `value`     | `string` |         |
| `textValue` | `string` |         |

<!-- /api -->

### ListboxItemIndicator

### ListboxGroup

### ListboxGroupLabel

<!-- api:ListboxGroupLabel -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `children` | `string` |         |

<!-- /api -->

### ListboxSeparator
