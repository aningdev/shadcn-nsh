---
title: Icons
description: "Built-in UI icons, plus any lucide IconNode or icon set's image an app passes in."
---

The components draw their own basic UI icons. `lib/ui/icons.tsx` ships those nodes, so a component does not need the `lucide` package at run time. `Icon` strokes a node on a canvas in its 24-unit box.

An icon value from [`lucide`](https://lucide.dev/icons) has the same shape (`[tag, attrs][]`) and assigns to `IconNode`.

Everything that takes an icon takes an `IconSource`: an `IconNode`, or a string image source, such as an [`nsh-icon`](#icons-from-other-sets) set's SVG `data:` URI. A node is drawn on a canvas; a string is drawn as an image tinted through its alpha, so it follows the same size and color as a node does.

## Installation

```npm
npx shadcn-nsh@latest add icons
```

This copies `lib/ui/icons.tsx` and does not install an npm package. A component that draws icons of its own (`select`, `menu`, `tabs`…) brings `icons` when it is added. With the TSX `nshm` install the same module is `shadcn-nsh`'s `Icon` export; nothing else is installed.

## Usage

```tsx
import { Icon, Plus } from "@/lib/ui/icons";
import { colors } from "@/lib/ui/theme";
```

```tsx
<Icon icon={Plus} size={16} tint={colors.foreground} />
```

The built-in names are the ones the components draw (`ChevronDown`, `Plus`, `Search`, `X`, and the rest of that set). An icon the set does not include still comes from `lucide`:

```tsx
import { Sparkles } from "lucide";

import { Button } from "@/components/ui/button";

<Button icon={Sparkles}>New</Button>;
```

The color is one of the theme's roles, never a literal.

## Size and color

Inside a component, the component says how large an icon is and what color it takes, so it matches the label beside it in every variant and state. Spread its glyph helper, or use its size constant:

```tsx
import { RotateCw, Trash } from "lucide";

import { Button, buttonGlyph, IconButton, iconButtonGlyph } from "@/components/ui/button";
import { Icon } from "@/lib/ui/icons";

<Button accessibilityLabel="Retry the upload" onPress={retry}>
  <Icon icon={RotateCw} {...buttonGlyph("secondary")} />
</Button>

<IconButton variant="destructive" accessibilityLabel="Delete" onPress={remove}>
  <Icon icon={Trash} {...iconButtonGlyph({ variant: "destructive" })} />
</IconButton>
```

| Component    | Helper                                                                  |
| ------------ | ----------------------------------------------------------------------- |
| `button`     | `buttonGlyph`, `iconButtonGlyph`, `roundButtonGlyph`                    |
| `toggle`     | `toggleGlyph`                                                           |
| `menu`       | `menuItemGlyph`                                                         |
| `attachment` | `attachmentGlyph`                                                       |
| `alert`      | `ALERT_ICON` (the size; the color is `colors.foreground` or the tone's) |
| `empty`      | `EMPTY_ICON`                                                            |

A part that takes an icon as a prop, such as `SelectTrigger`'s `icon` or `MarkerIcon`'s, takes the icon itself (`icon={Calendar}`) and draws it in its own size and color.

## Icons from other sets

`nsh-icon` draws the popular sets as vectors in the text color. Add the set an app uses and pass its icons anywhere a component takes one: they are SVG `data:` URIs, which is what an `IconSource`'s string is.

```sh
nsh add nsh-icon
nsh add nsh-icon-lucide
```

```tsx
import { Search } from "nsh-icon-lucide";

import { Button, IconButton } from "@/components/ui/button";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";

<Button icon={Search} variant="outline">
  Search
</Button>;

<IconButton icon={Search} accessibilityLabel="Search" onPress={search} />;

<Marker>
  <MarkerIcon icon={Search} />
  <MarkerContent>4 results</MarkerContent>
</Marker>;
```

The icon takes the control's own size and tint, so it reads like the built-in ones. What a string cannot do is what only nodes know: `weight` and `fill` are a node's, and mirroring a directional icon in a right-to-left layout is a node's — a set's icon is drawn as the set drew it.

## In a native menu

A native menu draws its own items, so it takes an image rather than a view: an item's `icon` is what `<Image>`'s `src` takes, fitted to the menu's icon size. `iconImage` writes a lucide node as that image, stroked in `currentColor`, so the menu draws it in its own text color:

```tsx
import { Copy, Mail, Share2 } from "lucide";
import { Menu } from "nsh/desktop";

import { iconImage } from "@/lib/ui/icons";

const shareMenu = () =>
  Menu.popup([
    { label: "Copy", icon: iconImage(Copy), onSelect: copy },
    {
      label: "Share",
      icon: iconImage(Share2),
      submenu: [{ label: "Mail", icon: iconImage(Mail), onSelect: mail }],
    },
  ]);
```

The application menu's items take it the same way (`Menu.setApplicationMenu`). `iconImage(icon, options?)`:

| Argument         | Type       | Default          | Description                                                                                                                       |
| ---------------- | ---------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `icon`           | `IconNode` |                  | The icon, as `lucide` exports it: a node, since `iconImage` draws no image source.                                                |
| `options.weight` | `number`   | `2`              | The stroke in the 24-unit box (lucide's own is 2).                                                                                |
| `options.ink`    | `string`   | `"currentColor"` | The stroke's color. A fixed ink makes the image a template image, which `tintColor` recolors instead (`CheckMark` passes `#000`). |

## Props

| Prop     | Type         | Default | Description                                                          |
| -------- | ------------ | ------- | -------------------------------------------------------------------- |
| `icon`   | `IconSource` |         | A lucide `IconNode`, or an image source (a set's SVG).               |
| `size`   | `number`     | `20`    | The side of its square, in points.                                   |
| `tint`   | `string`     |         | The stroke, and the fill with `fill`; an image's, through its alpha. |
| `weight` | `number`     | `2`     | The stroke in the 24-unit box (lucide's own is 2).                   |
| `fill`   | `boolean`    | `false` | Fill the shape instead of stroking it (a solid `Play`).              |

The arrows and chevrons that point along the line (`ChevronLeft`, `ChevronRight`, `ArrowLeft`, `ArrowRight`) are mirrored in a right-to-left layout.

## In the terminal

The terminal draws no icons: `Icon` shows nothing there, whether it was given a node or an image source, except `Check`, which is the mark `✓`. An icon-only control uses `IconLabel` instead, which shows a short word in the icon's place:

```tsx
import { IconLabel } from "@/lib/ui/icons";

<IconButton accessibilityLabel="Close" onPress={close}>
  <IconLabel icon={X} label="close" {...iconButtonGlyph()} />
</IconButton>;
```

## Changing them

`lib/ui/icons.tsx` is the app's own after `add`. To use another set, pass its icons as they are (an image source, as [above](#icons-from-other-sets)); to redraw one, keep `Icon`'s props and change what it draws: the components only ever pass an icon, a size, a tint and a weight.
