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

An `Item` draws a row and takes no presses; a row that is a control puts the same content on
`listRow` (`lib/ui/rows`), or on a view with `onPress` and `role="button"`. Icons come from
[`Icon`](../icons).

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
<ItemGroup>
  <Item selected>
    <ItemContent>
      <ItemTitle>Inbox</ItemTitle>
      <ItemDescription>Three unread</ItemDescription>
    </ItemContent>
  </Item>
  <Item>
    <ItemContent>
      <ItemTitle>Drafts</ItemTitle>
      <ItemDescription>Nothing waiting</ItemDescription>
    </ItemContent>
  </Item>
</ItemGroup>
```

A selected row takes the list's highlight fill and its title that fill's ink, the same state a
table row's `selected` or a tree row's choice wears; mix it with `onPress` and `role="button"` for
a row that also changes what is shown.

### A row that takes presses

```tsx
<View role="button" onPress={() => open(item)} accessibilityLabel={item.title} {...listRow()}>
  <ItemMedia variant="icon">
    <Icon icon={Bell} tint={colors.mutedForeground} />
  </ItemMedia>
  <ItemContent>
    <ItemTitle>{item.title}</ItemTitle>
    <ItemDescription>{item.note}</ItemDescription>
  </ItemContent>
</View>
```

### A long list

```tsx
<ItemGroup style={{ flex: 1 }}>
  <List each={contacts} stickyHeaderIndices={headings} estimatedItemSize={60} style={{ flex: 1 }}>
    {(row) => <ContactItem contact={row() as Contact} />}
  </List>
</ItemGroup>
```

## API

| Part              | Props                                                                                                     | Description                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `ItemGroup`       | every view prop                                                                                           | `role="list"`, a column `density.gap` apart; a `ul` on the web                                                   |
| `ItemSeparator`   | every view prop                                                                                           | A hairline, 4 points above and below; a `li` with `role="none"` on the web                                       |
| `Item`            | `variant`: `"default"`, `"outline"` or `"muted"`; `size`: `"default"` or `"sm"`; `selectable`; `selected` | The row — no surface, a hairline edge, the muted fill, or the list's highlight while selected; a `li` on the web |
| `ItemMedia`       | `variant`: `"default"`, `"icon"` or `"image"`                                                             | What sits before the content                                                                                     |
| `ItemContent`     | every view prop                                                                                           | A column that takes the room the row leaves                                                                      |
| `ItemTitle`       | every text prop                                                                                           | The label's size, medium, in the text colour                                                                     |
| `ItemDescription` | every text prop                                                                                           | A step quieter, muted, two lines (`numberOfLines: 2`); a reader hears the text it shows                          |
| `ItemActions`     | every view prop                                                                                           | A row, 8 points apart                                                                                            |
| `ItemHeader`      | every view prop                                                                                           | A line across the row, above the content                                                                         |
| `ItemFooter`      | every view prop                                                                                           | A line across the row, under the content                                                                         |

### Item

<!-- api:Item -->

| Prop         | Type                                | Default     |
| ------------ | ----------------------------------- | ----------- |
| `variant`    | `"default" \| "outline" \| "muted"` | `"default"` |
| `size`       | `"default" \| "sm"`                 | `"default"` |
| `selectable` | `boolean`                           | `true`      |
| `selected`   | `boolean`                           | `false`     |

<!-- /api -->

An item's title and description are content and select on their own; its media (the icon's tile,
the image's frame) and its actions stay out of a selection, so a copied row is its words. A row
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
