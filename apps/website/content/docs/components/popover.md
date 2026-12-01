---
title: Popover
description: A popup panel that grows from its trigger, on the shared menu surface.
component: true
demo: popover
---

## Installation

```npm
npx shadcn-nsh@latest add popover
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Popover } from "shadcn-nsh/popover";
```

## Usage

```tsx
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
```

```tsx
<Popover>
  <PopoverTrigger>Order 1024</PopoverTrigger>
  <PopoverContent width={260}>Shipped yesterday</PopoverContent>
</Popover>
```

## Composition

Use the following composition to build a `Popover`:

```text
Popover
├── PopoverTrigger
└── PopoverContent
    └── PopoverHeader
        ├── PopoverTitle
        └── PopoverDescription
```

## Examples

### With a header

`PopoverHeader`, `PopoverTitle` and `PopoverDescription` are layout and text: upstream writes a
popover's content inline, so give them the app's type with `style`.

```tsx
<PopoverContent width={260}>
  <PopoverHeader style={{ gap: 2 }}>
    <PopoverTitle style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>
      Shipped yesterday
    </PopoverTitle>
    <PopoverDescription style={{ fontSize: 12, color: colors.mutedForeground }}>
      Arriving Friday.
    </PopoverDescription>
  </PopoverHeader>
</PopoverContent>
```

### Compact

A line or two: 12 points of padding and 4 between rows.

```tsx
<PopoverContent compact>Saved</PopoverContent>
```

### Content with its own frame

`style` goes over the surface: a panel that brings its own padding, such as an emoji panel, drops the
popover's.

```tsx
<PopoverContent style={{ padding: 0, overflow: "hidden" }}>
  <EmojiPanel onSelect={choose} />
</PopoverContent>
```

### Placement

```tsx
<PopoverContent placement="top" offset={8}>
  …
</PopoverContent>
```

### A trigger of your own

A string child is a `Button` (`variant`, `secondary` by default) that reports `aria-expanded`
while the popover is open: `secondary`, `outline` and `ghost` keep their hover fill until it
closes, while `default` and `destructive` keep their rest look, as in shadcn. A single element
child is the trigger itself, with no wrapper: its look, `testID`, name, own press, hover,
active and focus styles all stay, and `nsh/base` adds the open state to it, so `expandedStyle`
and `expanded:` classes answer the popup. `variant`, `size`, `disabled` and `style` shape the
button the trigger draws; `size="icon"` draws a square `Button`, its width the default button's
height, from `icon` (or an element child), named by `accessibilityLabel` (or a string child) and
filled while the popover is open. An element child brings its own look and `disabled`.

```tsx
<PopoverTrigger variant="outline">Filters</PopoverTrigger>
<PopoverTrigger variant="ghost" size="icon" icon={SlidersHorizontal} accessibilityLabel="Filters" />
<PopoverTrigger>
  <Badge>New</Badge>
</PopoverTrigger>
<PopoverTrigger>
  <View accessibilityLabel="Filters" expandedStyle={{ backgroundColor: colors.brand }}>
    <Icon icon={SlidersHorizontal} size={14} />
    <Text>Filters</Text>
  </View>
</PopoverTrigger>
```

### Open on hover

`openOnHover` makes the pointer resting on the trigger (or keyboard focus staying on it) open
the popover, and moving away close it; on a touch screen a press opens it. The base defaults are
600 ms before it opens and 300 ms before it closes. `Infinity` in either delay makes the popover
wait for the app to open or close it.

```tsx
<Popover openOnHover openDelay={200} closeDelay={500}>
  <PopoverTrigger variant="ghost">@nsh</PopoverTrigger>
  <PopoverContent placement="top" offset={8}>
    …
  </PopoverContent>
</Popover>
```

The trigger's `disabled` works here too; the popover stays closed even if the app owns `open`.
The delays are read from the root, so changing them needs no new popover. `closeOnEscape`,
`closeOnPressOutside` and `onCancel` are press-mode props: in hover mode they are not passed to
the base hover control.

```tsx
<PopoverTrigger disabled>@nsh</PopoverTrigger>
<PopoverTrigger>
  <Text class="underline">@nsh</Text>
</PopoverTrigger>
```

## API

The root owns the open flag; `PopoverContent` mounts [`nsh/base` Popover](https://nsh.dev/elements/popover), or the base hover control in `openOnHover` mode, and every base prop passes through except those. Its children come in on one `PopIn` with the popup surface (14 points of padding with a pointer and 16 on a touch screen); `class` and `style` go over that surface.

| Part                 | Props                                                                                                                  | Description                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Popover`            | `open`, `defaultOpen`, `openOnHover`, `openDelay`, `closeDelay`, `onOpenChange`, `onOpen`, `onClose`, `onCancel`       | The root owns the open flag and the hover mode                                         |
| `PopoverTrigger`     | every `Button` prop but `children`; `size` adds `"icon"`                                                               | A string child's `Button`, `size="icon"` a square one; an element child is the trigger |
| `PopoverContent`     | `compact`, `width`, `class`, `style`, `placement`, `align`, `offset`, `margin`, `closeOnEscape`, `closeOnPressOutside` | The panel; `placement` through `closeOnPressOutside` are base's                        |
| `PopoverHeader`      | `style`, `class`                                                                                                       | A `View` around a title and its description                                            |
| `PopoverTitle`       | `style`, `class`                                                                                                       | A string is `Text`                                                                     |
| `PopoverDescription` | `style`, `class`                                                                                                       | As `PopoverTitle`                                                                      |

### Popover

<!-- api:Popover -->

| Prop           | Type                                                                  | Default |
| -------------- | --------------------------------------------------------------------- | ------- |
| `open`         | `boolean \| null`                                                     |         |
| `defaultOpen`  | `boolean`                                                             |         |
| `children`     | `JSX.Element`                                                         |         |
| `onOpenChange` | `(event: { open: boolean; reason: PopoverOpenChangeReason }) => void` |         |
| `openOnHover`  | `boolean`                                                             | `false` |
| `openDelay`    | `number`                                                              | `600`   |
| `closeDelay`   | `number`                                                              | `300`   |
| `onOpen`       | `() => void`                                                          |         |
| `onClose`      | `() => void`                                                          |         |
| `onCancel`     | `() => void`                                                          |         |

<!-- /api -->

### PopoverContent

<!-- api:PopoverContent -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `compact`   | `boolean`                                      |         |
| `width`     | `number`                                       |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |
| `children`  | `JSX.Element`                                  |         |

<!-- /api -->

### PopoverTrigger

<!-- api:PopoverTrigger -->

| Prop       | Type                                  | Default     |
| ---------- | ------------------------------------- | ----------- |
| `size`     | `"sm" \| "default" \| "lg" \| "icon"` | `"default"` |
| `children` | `string \| JSX.Element`               |             |

<!-- /api -->

### PopoverHeader

<!-- api:PopoverHeader -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `children`  | `JSX.Element`                                  |         |
| `class`     | `string \| null`                               |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

### PopoverTitle

<!-- api:PopoverTitle -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `children`  | `string \| JSX.Element`                        |         |
| `class`     | `string \| null`                               |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<TextStyle>`                         |         |

<!-- /api -->
