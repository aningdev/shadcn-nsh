---
title: Item
description: "A row of a list: what sits before its content, a title with a note, and controls after it."
related: [listbox, pressable]
component: true
demo: item
---

## Installation

```npm
npx shadcn-nsh@latest add item
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Item } from "shadcn-nsh/item";
```

## Usage

```tsx
import { Bell, Image as ImageIcon } from "lucide";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { Icon } from "@/lib/ui/icons";
import { colors } from "@/lib/ui/theme";
```

`Item` is layout only: media, content, actions, header and footer, with `variant` and `size`; it has no chosen state, no role and no press. For a chosen row use a [`Listbox`](/components/listbox) with `ListboxItem`, for a pressable row wrap an `Item` in [`Pressable`](/components/pressable), and icons come from [`Icon`](/docs/icons).

```tsx
<ItemGroup>
  <Item>
    <ItemMedia variant="icon">
      <Icon icon={Bell} tint={colors.mutedForeground} />
    </ItemMedia>
    <ItemContent>
      <ItemTitle>New comment</ItemTitle>
      <ItemDescription>Mira replied to your post in #design.</ItemDescription>
    </ItemContent>
    <ItemActions>
      <Button size="sm" variant="ghost">
        Open
      </Button>
    </ItemActions>
  </Item>
  <ItemSeparator />
</ItemGroup>
```

## Composition

Use the following composition to build an `Item`:

```text
ItemGroup
├── Item
│   ├── ItemHeader
│   ├── ItemMedia
│   ├── ItemContent
│   │   ├── ItemTitle
│   │   └── ItemDescription
│   ├── ItemActions
│   └── ItemFooter
└── ItemSeparator
```

## Examples

### Variant

```tsx
<Item variant="outline">
  <ItemHeader>
    <ItemTitle>Outline</ItemTitle>
    <Badge variant="outline">variant</Badge>
  </ItemHeader>
  <ItemContent>
    <ItemDescription>A hairline edge, for a row that stands alone.</ItemDescription>
  </ItemContent>
  <ItemFooter>
    <ItemDescription>Updated 2 hours ago</ItemDescription>
    <Button size="sm" variant="ghost">
      Details
    </Button>
  </ItemFooter>
</Item>

<Item variant="muted">
  <ItemHeader>
    <ItemTitle>Muted</ItemTitle>
    <Badge variant="outline">variant</Badge>
  </ItemHeader>
  <ItemContent>
    <ItemDescription>The well a section's content sits in.</ItemDescription>
  </ItemContent>
</Item>
```

### Size

```tsx
<Item size="sm">
  <ItemContent>
    <ItemTitle>Small</ItemTitle>
    <ItemDescription>One line tighter: a title and a note.</ItemDescription>
  </ItemContent>
  <ItemActions>
    <Badge variant="outline">size</Badge>
  </ItemActions>
</Item>
<Item size="lg">
  <ItemContent>
    <ItemTitle>Large</ItemTitle>
    <ItemDescription>Roomier, with the next title and body roles.</ItemDescription>
  </ItemContent>
</Item>
```

### Media

```tsx
<ItemMedia>
  <Avatar name="Mira Okonkwo" style={{ width: 36, height: 36 }} />
</ItemMedia>
<ItemMedia variant="icon">
  <Icon icon={Bell} tint={colors.mutedForeground} />
</ItemMedia>
<ItemMedia variant="image">
  <Icon icon={ImageIcon} tint={colors.mutedForeground} />
</ItemMedia>
```

### Selected

```tsx
<Listbox accessibilityLabel="Folders" defaultValue="inbox">
  <ListboxItem value="inbox" textValue="Inbox">
    <ItemContent>
      <ItemTitle>Inbox</ItemTitle>
      <ItemDescription>Three unread</ItemDescription>
    </ItemContent>
    <ListboxItemIndicator />
  </ListboxItem>
  <ListboxItem value="drafts" textValue="Drafts">
    <ItemContent>
      <ItemTitle>Drafts</ItemTitle>
      <ItemDescription>Nothing waiting</ItemDescription>
    </ItemContent>
    <ListboxItemIndicator />
  </ListboxItem>
</Listbox>
```

`Listbox` handles the value, the keyboard and the `option` role.

### A row that takes presses

Wrap an `Item` in a [`Pressable`](/components/pressable).

```tsx
<Pressable accessibilityLabel={item.title} onPress={() => open(item)}>
  <Item>
    <ItemMedia variant="icon">
      <Icon icon={Bell} tint={colors.mutedForeground} />
    </ItemMedia>
    <ItemContent>
      <ItemTitle>{item.title}</ItemTitle>
      <ItemDescription>{item.note}</ItemDescription>
    </ItemContent>
  </Item>
</Pressable>
```

### Reordering

Give an `ItemGroup` `onReorder` to move its rows with a drag, Alt+Up / Alt+Down (Option on macOS),
or the “Move up” / “Move down” accessibility actions. The app owns the order: `to` is the index
to insert the row at after taking it out at `from`.

```tsx
const move = <T,>(list: readonly T[], from: number, to: number): T[] => {
  const next = [...list];
  const [row] = next.splice(from, 1);
  next.splice(to, 0, row);
  return next;
};

<ItemGroup
  onReorder={({ from, to }) => {
    rows.set(move(rows(), from, to));
  }}
>
  <Each of={rows()} key={(id) => id}>
    {(id) => (
      <Item>
        <ItemContent>
          <ItemTitle>{title(id())}</ItemTitle>
        </ItemContent>
      </Item>
    )}
  </Each>
</ItemGroup>;
```

Dropping a row where it started reports nothing; reordering works only within one group and does not auto-scroll at its edge. On touch screens a long press starts the drag.

### A long list

```tsx
<ItemGroup style={{ flex: 1 }}>
  <List each={contacts} stickyHeaderIndices={headings} estimatedItemSize={60} style={{ flex: 1 }}>
    {(row) => <ContactItem contact={row() as Contact} />}
  </List>
</ItemGroup>
```

## API

| Part              | Props                                                                                             | Description                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `ItemGroup`       | `onReorder({ from, to })`                                                                         | `role="list"`; a `ul` on the web                                                           |
| `ItemSeparator`   | —                                                                                                 | A hairline aligned to the group's leftmost item text; a `li` with `role="none"` on the web |
| `Item`            | `variant`: `"default"`, `"outline"` or `"muted"`; `size`: `"sm"`, `"md"`, or `"lg"`; `selectable` | The row; a `li` on the web                                                                 |
| `ItemMedia`       | `variant`: `"default"`, `"icon"` or `"image"`                                                     | What sits before the content                                                               |
| `ItemContent`     | —                                                                                                 | A column that takes the room the row leaves                                                |
| `ItemTitle`       | —                                                                                                 | The row's title                                                                            |
| `ItemDescription` | —                                                                                                 | The description, two lines (`numberOfLines: 2`); a reader hears the text it shows          |
| `ItemActions`     | —                                                                                                 | The row's actions                                                                          |
| `ItemHeader`      | —                                                                                                 | The row's header                                                                           |
| `ItemFooter`      | —                                                                                                 | The row's footer                                                                           |

### ItemGroup

<!-- api:ItemGroup -->

| Prop        | Type                            | Default |
| ----------- | ------------------------------- | ------- |
| `onReorder` | `(event: ReorderEvent) => void` |         |

<!-- /api -->

### Item

<!-- api:Item -->

| Prop         | Type                                | Default     |
| ------------ | ----------------------------------- | ----------- |
| `variant`    | `"default" \| "outline" \| "muted"` | `"default"` |
| `size`       | `"sm" \| "md" \| "lg"`              | `"md"`      |
| `selectable` | `boolean`                           | `true`      |

<!-- /api -->

An item's title and description select on their own; its media and actions stay out of a selection. A pressable row takes `selectable={false}`.

A row is one of its group's items only as a direct child: wrapped in something else, the web sees a `ul` of that other thing whose rows are not its `li`s. A title is a row's label, not a heading; a list of rows would give a reader one heading each. Give the title `role="header"` when the row is a section of its own.

### ItemMedia

<!-- api:ItemMedia -->

| Prop      | Type                             | Default     |
| --------- | -------------------------------- | ----------- |
| `variant` | `"default" \| "icon" \| "image"` | `"default"` |

<!-- /api -->

An icon says nothing to a reader; the row's title carries what it means.
