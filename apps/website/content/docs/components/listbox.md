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

A listbox is a list of options, all of them visible, of which one is chosen — or, with
`multiple`, several. Press a row to choose it, or take the list's focus and walk the rows with the
arrow keys, choosing with Space or Enter: the list is a single stop for the Tab key, as a
passenger of `nsh/base`'s list is. Page Up and Page Down move ten rows and stop at the ends, and
typing jumps to a row whose title starts with the typed text (case-insensitively; disabled rows
are skipped, and the buffer resets after a short pause). With `activation="automatic"` on a
single-select list (a source list or sidebar), the arrow keys, Home, End and typeahead choose the
row they move to; the default `"manual"` moves only the highlight and Space or Enter chooses. A
list of actions is a [DropdownMenu](/components/menu), a few options side by side a
[SegmentedControl](/components/segmented-control), and an option set too long to show a
[Select](/components/select).

The list owns which row is chosen: each row carries its `value`, and the list reports the chosen
one through `onValueChange(value, details)`. Leave `value` out and the list keeps it, starting
from `defaultValue`. `details.reason` is `"itemPress"` for a press or Space/Return choosing a row
(Shift included), and `"listNavigation"` for a row chosen as an automatic list's keys or
typeahead move to it, a Shift range walked with the keys, or Ctrl/Cmd+A selecting all;
`details.source` is `"keyboard"` for the key paths and follows the input modality for a
row press; `details.cancel()` in `onValueChange` keeps the old value.

With `deselectable`, pressing the chosen row of a single-select list clears the value to `null`.
With `readOnly`, the list keeps focus and the keys move its highlight, but presses and keys never
change the value. The arrows wrap past the ends unless `loop={false}`; Shift ranges never wrap.

A chosen row wears the theme's persistent selected fill while its text keeps the foreground ink;
while the list has the focus the row under the keys wears the transient highlight fill and edge.
Every row a screen reader reads is an `option` with its `selected` and `disabled` state. A
disabled row is skipped by the keys and tells no press. A row added, removed or disabled later
needs no bookkeeping: the list resolves where the keys are each time it is asked.

A row is an [Item](/components/item): its `ItemMedia`, `ItemContent` and `ItemActions` wear
the row's look, and its `ItemTitle` and `ItemDescription` the selection's ink. A
`ListboxItemIndicator` beside them is the check on a chosen row; it is the only mark a chosen row
adds beyond the selected fill. Rows enter on mount with a shared fade and short rise over
`motion.base` at most (no stagger); with reduced motion they appear at once.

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

A disabled row is skipped by the arrow keys, tells no press and reads as `disabled`; its title
stays muted, never the chosen row's ink.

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

A group names its rows to a screen reader as well as to the eye; a separator divides one group
from the next.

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

Pressing the chosen row again clears the value to `null` in a single-select list.

### Read only

```tsx
<Listbox accessibilityLabel="Sort order" defaultValue="recent" readOnly>
  <ListboxItem value="recent" textValue="Recent">
    …
  </ListboxItem>
</Listbox>
```

The list takes the focus and the keys move the highlight, but no press or key changes its value.

### No loop

```tsx
<Listbox accessibilityLabel="Sort order" defaultValue="recent" loop={false}>
  <ListboxItem value="recent" textValue="Recent">
    …
  </ListboxItem>
</Listbox>
```

By default the arrows wrap past the ends; `loop={false}` stops them there.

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

Drag a row by its body and drop it before or after another: a line in the theme's primary colour
marks where it will land, and dropping it back where it came from reports nothing. With a row
focused, Alt+Up / Alt+Down (Option on macOS) moves it one place; assistive technology hears
“Move up” and “Move down” actions for the same moves. The focus follows the row after a move or
a drop, and reordering skips disabled rows. On touch screens a long press starts the drag; the
list does not scroll itself when a row is dragged to its edge. A row is moved only inside its
own list.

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

With `multiple` the value is a list of values: a press or a key toggles the row in it rather than
choosing it alone, and `defaultValue` starts it. Hold Shift while pressing a row or walking the
keys to select a range from the anchor row — the last row pressed or chosen without Shift — and
Ctrl/Cmd+A selects every enabled row or clears them once all are selected. A controlled list
reports what the user picked and keeps the value the app sets, so the app can refuse a change with
`details.cancel()`.

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on both the list and its
rows (`accessibilityLabel`, `testID`, …), except `role` and `onPress`; style props go over the
look's. Give the
list an `accessibilityLabel`: a column of rows has no visible name to take one from, while a
`textValue` gives a row its name where its text does not say it.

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

The list is a column of rows at the page's density (`density.gap` between them), the same in a
section as a whole; a section's name is quiet and inset as the rows are, and a separator the
theme's hairline. A separator starts at the leftmost row text: past the row's start padding and
any leading media or indicator, with the row's gap between them; rows with the same leading
align, while mixed rows fall back to the smallest inset. A row is the theme's list row (`control("list")`): the page's wash under a
pointer, the wash under a press, the row's fill and edge while the keys are on it — drawn directly,
since the row under the keys is not the focused one — and the chosen row's fill with its title and
description in the ink that fill takes, so a chosen row never wears the wash meant for a pointer.
