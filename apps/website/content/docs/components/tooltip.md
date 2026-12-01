---
title: Tooltip
description: A popover-coloured hint bubble on any element's `tooltip` prop.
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

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](../icons) for adding it and picking a size and color.

```tsx
<Tooltip>
  <TooltipTrigger>Add to favorites</TooltipTrigger>
  <TooltipContent>Add to favorites</TooltipContent>
</Tooltip>
```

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
<Tooltip placement="top">…</Tooltip>
<Tooltip placement="bottom">…</Tooltip>
```

### Shortcut

A key, muted beside the label.

```tsx
<TooltipContent shortcut="⌘⌫">Delete forever</TooltipContent>
```

### Rich

A title, then a row per item, each with a note at its end; 10 points of padding, the rows 8 apart.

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

`nsh/base` takes a hint as a host's `tooltip`; `TooltipContent` alone is that hint.

```tsx
<Button tooltip={<TooltipContent>Add to favorites</TooltipContent>}>Star</Button>
```

### A trigger of your own

A string child is a `Button`; anything else is the element itself, and its own press, hover
and name stay.

```tsx
<TooltipTrigger variant="ghost">Star</TooltipTrigger>
<TooltipTrigger>
  <Icon icon={Star} size={16} tint={colors.mutedForeground} />
</TooltipTrigger>
```

### On a menu's trigger

A tooltip hangs on the element the trigger is. Give that element the `tooltip` prop and
hand it to the trigger that wants the press; do not nest `TooltipTrigger` around a trigger
part, which draws nothing for the hint's host to wrap.

```tsx
<Menu>
  <MenuTrigger>
    <View
      accessibilityLabel="More actions"
      tooltip={<TooltipContent>More actions</TooltipContent>}
      style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}
    >
      <Icon icon={Ellipsis} size={16} tint={colors.mutedForeground} />
    </View>
  </MenuTrigger>
  <MenuContent>…</MenuContent>
</Menu>
```

## API

`nsh/base`'s Tooltip is the bubble itself, shown through a host's `tooltip` prop, so the root renders one host view around its trigger. `TooltipContent` mounts [`nsh/base` Tooltip](https://nsh.dev/elements/tooltip); every base prop passes through and `class` goes over the bubble's own. A string child is the label, `shortcut` puts a muted key beside it, and `rich` turns the bubble into a column with a `title` and `TooltipRow`s. What the bubble paints is its own: the theme's inverse surface and ink, `detail`'s type. An app that needs another look builds it from the theme's values. Placement, alignment, offset and `delay` sit on the root (`Tooltip`), and a `TooltipContent` may override them, where a `Popover`'s placement and offset sit on its `PopoverContent` and its hover delay is `openDelay` on the root. `delay` is `nsh/base`'s name and stays: 500 ms with the pointer resting on the trigger, at once with the keyboard's focus.

| Part             | Props                                                                                                                                              | Description                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Tooltip`        | `open` / `defaultOpen`, `placement`, `align`, `offset`, `margin`, `delay`, `disabled`, `style`, `onOpenChange`, `onOpen`, `onClose`                | The root: it owns whether the hint shows, and renders one host view around its trigger |
| `TooltipTrigger` | The host: `variant` (a string child's `Button`), `disabled`, `style`                                                                               | The element the hint hangs on                                                          |
| `TooltipContent` | The bubble: `rich`, `shortcut`, `title`, and base's `placement`, `align`, `offset`, `margin`, `delay`, `disabled`; alone, it is a host's `tooltip` | The hint itself, on the inverse surface                                                |
| `TooltipRow`     | A `rich` bubble's row: `leading`, `note`, `class`, `classList`, `style`                                                                            | The label, its avatar or icon, and a muted note after it                               |

### Tooltip

<!-- api:Tooltip -->

| Prop           | Type                                                                  | Default    |
| -------------- | --------------------------------------------------------------------- | ---------- |
| `open`         | `boolean \| null`                                                     |            |
| `defaultOpen`  | `boolean`                                                             |            |
| `placement`    | `BaseTooltipProps["placement"]`                                       | `"top"`    |
| `align`        | `BaseTooltipProps["align"]`                                           | `"center"` |
| `offset`       | `number`                                                              | `4`        |
| `margin`       | `number`                                                              | `4`        |
| `delay`        | `number`                                                              | `500`      |
| `disabled`     | `boolean`                                                             |            |
| `style`        | `StyleProp<ViewStyle>`                                                |            |
| `class`        | `string`                                                              |            |
| `classList`    | `Record<string, boolean \| null \| undefined>`                        |            |
| `children`     | `JSX.Element`                                                         |            |
| `onOpenChange` | `(event: { open: boolean; reason: TooltipOpenChangeReason }) => void` |            |
| `onOpen`       | `() => void`                                                          |            |
| `onClose`      | `() => void`                                                          |            |

<!-- /api -->

### TooltipTrigger

<!-- api:TooltipTrigger -->

| Prop       | Type                                                                | Default       |
| ---------- | ------------------------------------------------------------------- | ------------- |
| `children` | `string \| JSX.Element`                                             |               |
| `variant`  | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"secondary"` |
| `disabled` | `boolean`                                                           |               |
| `style`    | `StyleProp<ViewStyle>`                                              |               |

<!-- /api -->

### TooltipContent

<!-- api:TooltipContent -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `rich`     | `boolean`               |         |
| `shortcut` | `string`                |         |
| `title`    | `string`                |         |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### TooltipRow

<!-- api:TooltipRow -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `children`  | `string \| JSX.Element`                        |         |
| `leading`   | `JSX.Element`                                  |         |
| `note`      | `string`                                       |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->
