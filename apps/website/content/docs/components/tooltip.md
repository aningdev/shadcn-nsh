---
title: Tooltip
description: A popover-coloured hint bubble — a `Tooltip` around a trigger, or `tooltipBubble` on any element's `tooltip` prop.
related: [popover, hover-card]
component: true
demo: tooltip
---

## Installation

```npm
npx shadcn-nsh@latest add tooltip
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Tooltip } from "shadcn-nsh/tooltip";
```

## Usage

```tsx
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Icon } from "@/lib/ui/icons";
```

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](/docs/icons) for adding it and picking a size and color.

```tsx
<Tooltip>
  <TooltipTrigger>Add to favorites</TooltipTrigger>
  <TooltipContent>Add to favorites</TooltipContent>
</Tooltip>
```

A tooltip names or hints the element under the pointer or the keyboard's focus; anything the reader
must press belongs in a [Popover](/components/popover). Hover shows it on desktops; a touch
screen has no hover, so a control that only works with a hint must also carry it in its label.

## Composition

Use the following composition to build a `Tooltip`:

```text
Tooltip
├── TooltipTrigger
└── TooltipContent
    └── TooltipRow
```

## Examples

### Placement

```tsx
<Tooltip side="top">…</Tooltip>
<Tooltip side="bottom">…</Tooltip>
```

### Shortcut

```tsx
<TooltipContent shortcut="⌘⌫">Delete forever</TooltipContent>
```

### Rich

```tsx
<TooltipContent rich title="Approved by 3 reviewers">
  <TooltipRow
    leading={<Avatar name="Alex Avery" style={{ width: 20, height: 20 }} />}
    note="2h ago"
  >
    Alex Avery
  </TooltipRow>
  <TooltipRow
    leading={<Avatar name="Sam Rivera" style={{ width: 20, height: 20 }} />}
    note="1h ago"
  >
    Sam Rivera
  </TooltipRow>
</TooltipContent>
```

### On any element's `tooltip` prop

```tsx
<Button tooltip={tooltipBubble("Add to favorites")}>Star</Button>
```

`tooltipBubble` is the value a `tooltip` prop takes; it maps `side`, `sideOffset` and
`collisionPadding` onto the base's `placement`, `offset` and `margin`.

### A trigger of your own

```tsx
<TooltipTrigger variant="ghost">Star</TooltipTrigger>
<TooltipTrigger>
  <Icon icon={Star} size={16} tint={colors.mutedForeground} />
</TooltipTrigger>
```

### On a menu's trigger

```tsx
<Menu>
  <MenuTrigger>
    <View
      accessibilityLabel="More actions"
      tooltip={tooltipBubble("More actions")}
      style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}
    >
      <Icon icon={Ellipsis} size={16} tint={colors.mutedForeground} />
    </View>
  </MenuTrigger>
  <MenuContent>…</MenuContent>
</Menu>
```

A hint on an icon-only control repeats the control's `accessibilityLabel`: the bubble is drawn, not
read, so a screen reader gets the label and nothing else.

## API

`TooltipContent` mounts [`nsh/base` Tooltip](https://nsh.dev/elements/tooltip); every base prop passes through and `class` goes over the bubble's own. `side`, `align`, `sideOffset`, `collisionPadding` and `delay` sit on the root (`Tooltip`), and a `TooltipContent` may set them instead; `delay` is 600 ms with the pointer resting on the trigger, and keyboard focus shows it at once except on macOS and iOS. Hover is a desktop's: a touch screen shows nothing, so `disabled` is the switch for a control whose hint would be wrong on a phone.

| Part             | Props                                                                                                                                                                                       | Description                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Tooltip`        | `open` / `defaultOpen`, `side`, `align`, `sideOffset`, `collisionPadding`, `delay`, `disabled`, `style`, `onOpenChange`, `onOpen`, `onClose`                                                | The root: it owns whether the hint shows, and renders one host view around its trigger |
| `TooltipTrigger` | The host: a `Button`'s props for a string child, or the element itself                                                                                                                      | The element the hint hangs on                                                          |
| `TooltipContent` | The bubble: `rich`, `shortcut`, `title`, and base's `side`, `align`, `sideOffset`, `collisionPadding`, `delay`, `disabled`; inside `Tooltip` only, a host's `tooltip` takes `tooltipBubble` | The hint itself, on the inverse surface                                                |
| `TooltipRow`     | A `rich` bubble's row: `leading`, `note`, and every view prop                                                                                                                               | The label, its avatar or icon, and a muted note after it                               |

### Tooltip

<!-- api:Tooltip -->

| Prop               | Type                                                                       | Default    |
| ------------------ | -------------------------------------------------------------------------- | ---------- |
| `open`             | `boolean \| null`                                                          |            |
| `defaultOpen`      | `boolean`                                                                  |            |
| `side`             | `PopupSide`                                                                | `"top"`    |
| `align`            | `PopupAlign`                                                               | `"center"` |
| `sideOffset`       | `number`                                                                   | `4`        |
| `collisionPadding` | `number`                                                                   | `4`        |
| `delay`            | `number`                                                                   | `600`      |
| `disabled`         | `boolean`                                                                  |            |
| `style`            | `StyleProp<ViewStyle>`                                                     |            |
| `class`            | `string`                                                                   |            |
| `classList`        | `Record<string, boolean \| null \| undefined>`                             |            |
| `children`         | `JSX.Element`                                                              |            |
| `onOpenChange`     | `(open: boolean, details: ChangeDetails<TooltipOpenChangeReason>) => void` |            |
| `onOpen`           | `() => void`                                                               |            |
| `onClose`          | `() => void`                                                               |            |

<!-- /api -->

The root draws one host view around the trigger, laid out as the element would be; give `style` a
`flex`, an `alignSelf` or a width where the trigger must not follow it.

### TooltipTrigger

<!-- api:TooltipTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A string child is a `Button`; anything else is the element itself, with its own press, hover and
name. Give a menu's or popover's trigger element the `tooltip` prop rather than nesting
`TooltipTrigger` in the trigger, which draws nothing for the hint to hang on.

### TooltipContent

<!-- api:TooltipContent -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `rich`     | `boolean`               |         |
| `shortcut` | `string`                |         |
| `title`    | `string`                |         |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

Alone, it is a part and nothing else: outside a `Tooltip` it throws, so one part never means two things.
A host's `tooltip` prop takes the value `tooltipBubble(label, options)` instead: the same bubble, with
`shortcut`, `rich`, `title`, and `side` / `sideOffset` / `collisionPadding` mapped onto the base's
`placement` / `offset` / `margin` (the base drops those when a bubble is handed over as a plain prop).

```tsx
<Button tooltip={tooltipBubble("Delete forever", { shortcut: "⌘⌫", side: "bottom" })}>Trash</Button>
```

One line is a row 8 points apart with 8 by 4 points of padding; `rich` is a column with 10 points of
padding, its rows 8 apart and its title a step heavier. `shortcut` puts a muted key beside the
label, under it in a `rich` bubble. The text takes `detail`'s size and inherits the bubble's ink, so
an ink class on the bubble reaches it.

### TooltipRow

<!-- api:TooltipRow -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |
| `leading`  | `JSX.Element`           |         |
| `note`     | `string`                |         |

<!-- /api -->
