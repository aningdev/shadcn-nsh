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

The examples use `Icon` from `lib/ui/icons`; see [Icons](/docs/icons).

```tsx
<Tooltip>
  <TooltipTrigger>Add to favorites</TooltipTrigger>
  <TooltipContent>Add to favorites</TooltipContent>
</Tooltip>
```

A tooltip names or hints the element under the pointer or keyboard focus; anything the reader must press belongs in a [Popover](/components/popover). A touch screen has no hover, so a hint-only control must also carry its label.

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

`tooltipBubble` is the value a `tooltip` prop takes and maps `side`, `sideOffset` and `collisionPadding` onto the base's `placement`, `offset` and `margin`.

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

A hint on an icon-only control repeats its `accessibilityLabel`; the bubble is not read, so a screen reader gets only the label.

## API

`side`, `align`, `sideOffset`, `collisionPadding` and `delay` sit on the root (`Tooltip`), and a `TooltipContent` may set them instead; `delay` is 600 ms with the pointer resting, and keyboard focus shows it at once except on macOS and iOS. A touch screen shows nothing; set `disabled` when the hint would be wrong on a phone.

| Part             | Props                                                                                                                                        | Description                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Tooltip`        | `open` / `defaultOpen`, `side`, `align`, `sideOffset`, `collisionPadding`, `delay`, `disabled`, `style`, `onOpenChange`, `onOpen`, `onClose` | The root: it owns whether the hint shows, and renders one host view around its trigger |
| `TooltipTrigger` | The host: a `Button`'s props for a string child, or the element itself                                                                       | The element the hint hangs on                                                          |
| `TooltipContent` | `rich`, `shortcut`, `title`, plus base popup props                                                                                           | The hint itself                                                                        |
| `TooltipRow`     | `leading`, `note`                                                                                                                            | A row of a `rich` bubble                                                               |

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

The root wraps the trigger in a host view laid out as the element would be; set `style` (`flex`, `alignSelf`, width) to keep the trigger from following it.

### TooltipTrigger

<!-- api:TooltipTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A string child is a `Button`; anything else is the element itself, with its own press, hover and name. On a menu or popover trigger use its `tooltip` prop; a `TooltipTrigger` nested inside it draws nothing to hang the hint on.

### TooltipContent

<!-- api:TooltipContent -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `rich`     | `boolean`               |         |
| `shortcut` | `string`                |         |
| `title`    | `string`                |         |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

Outside a `Tooltip` it throws. A host's `tooltip` prop takes `tooltipBubble(label, options)` instead — the same bubble, with `shortcut`, `rich`, `title`, and `side`/`sideOffset`/`collisionPadding` mapped onto the base's `placement`/`offset`/`margin`.

```tsx
<Button tooltip={tooltipBubble("Delete forever", { shortcut: "⌘⌫", side: "bottom" })}>Trash</Button>
```

### TooltipRow

<!-- api:TooltipRow -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |
| `leading`  | `JSX.Element`           |         |
| `note`     | `string`                |         |

<!-- /api -->
