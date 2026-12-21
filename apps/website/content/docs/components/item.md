---
title: Item
description: "A row of a list: what sits before its content, a title with a note, and controls after it."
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

`Item` is layout only: media, content, actions, header and footer, with `variant` and `size`. It has
no chosen state, no role and no press. For a chosen row use a [`Listbox`](/docs/components/listbox) with
`ListboxItem`; for a pressable row wrap an `Item` in [`Pressable`](/docs/components/pressable).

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

An `Item` draws a row; it has no chosen state and takes no presses. A row that picks a value is
a `ListboxItem` in a [`Listbox`](/docs/components/listbox); a row that runs an action is a
[`Pressable`](/docs/components/pressable) holding the row's parts. Icons come from [`Icon`](/docs/icons).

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

Chosen rows belong to a [`Listbox`](/docs/components/listbox): the list owns the value and gives each
`ListboxItem` its selected fill and ink.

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

`Listbox` handles the value, the keyboard and the `option` role; `Item` stays the row's
composition and never carries a chosen state.

### A row that takes presses

Wrap an `Item` in a [`Pressable`](/docs/components/pressable). The pressable adds the hover, the sink and the
keyboard's ring; the item draws the row's parts.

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

Rows register by their position in the group; the drag preview keeps the row's own look, the
insertion line uses the theme's primary colour, and dropping a row where it started reports
nothing. Reordering works only within one group and does not auto-scroll at its edge; on touch
screens a long press starts the drag.

### A long list

```tsx
<ItemGroup style={{ flex: 1 }}>
  <List each={contacts} stickyHeaderIndices={headings} estimatedItemSize={60} style={{ flex: 1 }}>
    {(row) => <ContactItem contact={row() as Contact} />}
  </List>
</ItemGroup>
```

## API

| Part              | Props                                                                                             | Description                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `ItemGroup`       | every view prop, `onReorder({ from, to })`                                                        | `role="list"`, a column `density.gap` apart; a `ul` on the web                                                        |
| `ItemSeparator`   | every view prop                                                                                   | A hairline starting at the group's leftmost item text, 4 points above and below; a `li` with `role="none"` on the web |
| `Item`            | `variant`: `"default"`, `"outline"` or `"muted"`; `size`: `"sm"`, `"md"`, or `"lg"`; `selectable` | The row — no surface, a hairline edge, or the muted fill; a `li` on the web                                           |
| `ItemMedia`       | `variant`: `"default"`, `"icon"` or `"image"`                                                     | What sits before the content                                                                                          |
| `ItemContent`     | every view prop                                                                                   | A column that takes the room the row leaves                                                                           |
| `ItemTitle`       | every text prop                                                                                   | The label's size, medium, in the text colour                                                                          |
| `ItemDescription` | every text prop                                                                                   | A step quieter, muted, two lines (`numberOfLines: 2`); a reader hears the text it shows                               |
| `ItemActions`     | every view prop                                                                                   | A row, 8 points apart                                                                                                 |
| `ItemHeader`      | every view prop                                                                                   | A line across the row, above the content                                                                              |
| `ItemFooter`      | every view prop                                                                                   | A line across the row, under the content                                                                              |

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

An item's title and description are content and select on their own; its media (the icon's tile,
the image's frame) and its actions stay out of a selection, so a copied row is its words. An
`ItemSeparator` starts at the group's leftmost item text: past the item's start padding and
leading media (when present, with the gap that follows it); rows with the same leading share that
start, while mixed rows fall back to the smallest inset. A row
that is itself pressable takes `selectable={false}`, since its drag is the press. A row's ground,
edge and corners are classes, so an app's `class` restyles them (`<Item class="bg-destructive" />`)
and `style` wins over both.

A row is one of its group's items only as its direct child: wrapped in something else, the web
sees a `ul` of that other thing whose rows are not its `li`s. A title is a row's label, not a
heading, since a list of rows would give a reader one heading each; give the title `role="header"`
when the row is a section of its own.

### ItemMedia

<!-- api:ItemMedia -->

| Prop      | Type                             | Default     |
| --------- | -------------------------------- | ----------- |
| `variant` | `"default" \| "icon" \| "image"` | `"default"` |

<!-- /api -->

Every view prop passes through the parts drawn as views, and every text prop the parts drawn as
texts. `style` goes over the look's.

An icon says nothing to a reader, so the row's title has to carry what it means.

An icon's tile is a control's box plus 12 points square and an image's frame a row's least
height less 8, both on the theme's control corners, so both grow on a touch screen.
