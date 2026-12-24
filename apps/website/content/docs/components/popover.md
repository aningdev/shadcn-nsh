---
title: Popover
description: A popup panel that grows from its trigger, on the shared menu surface.
related: [hover-card, tooltip, dialog, menu]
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

A panel of its own that opens from a control and stays anchored to it. A list of what to do is a
[`Menu`](/components/menu); a panel that holds the flow is [`Dialog`](/components/dialog).

```tsx
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
```

```tsx
<Popover>
  <PopoverTrigger>Order 1024</PopoverTrigger>
  <PopoverContent width={260}>Shipped yesterday</PopoverContent>
</Popover>
```

When the panel is anchored to a caret, a selection or a rect inside your own `Overlay` or editor
bubble, draw it with `PopoverPanel`. It takes the popover layer's material, edge, corner, shadow and
terminal line — the same panel `PopoverContent` draws — without owning a trigger or placement:

```tsx
<Overlay anchor={anchor()} placement="bottom" align="start" offset={8} margin={8}>
  <PopoverPanel style={{ width: 240 }}>
    <PopoverHeader style={{ gap: 2 }}>
      <PopoverTitle>Anchored to your view</PopoverTitle>
      <PopoverDescription>Same surface as PopoverContent.</PopoverDescription>
    </PopoverHeader>
  </PopoverPanel>
</Overlay>
```

## Composition

Use the following composition to build a `Popover`:

```text
Popover
├── PopoverTrigger
├── PopoverContent
│   └── PopoverHeader
│       ├── PopoverTitle
│       └── PopoverDescription
└── PopoverPanel
    └── PopoverHeader
        ├── PopoverTitle
        └── PopoverDescription
```

## Examples

### With a header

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

```tsx
<PopoverContent compact>Saved</PopoverContent>
```

### Content with its own frame

```tsx
<PopoverContent style={{ padding: 0, overflow: "hidden" }}>
  <EmojiPanel onSelect={choose} />
</PopoverContent>
```

### Placement

```tsx
<PopoverContent side="top" sideOffset={8}>
  …
</PopoverContent>
```

### Anchored to another view

`anchor` takes a `ViewRef` (from the view's `ref`) and places the panel against that view instead
of the trigger:

```tsx
const anchor = signal<ViewRef | null>(null);

<View ref={(view) => anchor.set(view)}>Anchor target</View>
<Popover>
  <PopoverTrigger>More</PopoverTrigger>
  <PopoverContent anchor={anchor()} side="bottom" align="start" sideOffset={8}>
    …
  </PopoverContent>
</Popover>;
```

### A trigger of your own

```tsx
<PopoverTrigger variant="outline">Filters</PopoverTrigger>
<PopoverTrigger variant="ghost" icon={SlidersHorizontal} accessibilityLabel="Filters" />
<PopoverTrigger>
  <Badge>New</Badge>
</PopoverTrigger>
<PopoverTrigger>
  <View accessibilityLabel="Filters" expandedStyle={{ backgroundColor: colors.primary }}>
    <Icon icon={SlidersHorizontal} size={14} />
    <Text>Filters</Text>
  </View>
</PopoverTrigger>
<PopoverTrigger disabled>@nsh</PopoverTrigger>
<PopoverTrigger>
  <Text class="underline">@nsh</Text>
</PopoverTrigger>
```

## API

`PopoverContent` mounts [`nsh/base` Popover](https://nsh.dev/elements/popover), and every base prop passes through except those listed. A panel the pointer opens on its own is a [`HoverCard`](/components/hover-card).

| Part                 | Props                                                                                                                           | Description                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Popover`            | `open`, `defaultOpen`, `onOpenChange`, `onOpen`, `onClose`, `onCancel`                                                          | The root owns the open flag                                                                                          |
| `PopoverTrigger`     | every `Button` prop but `children`                                                                                              | Registers the trigger; a string child is a `Button`, `icon` with no children a square one, an element is the trigger |
| `PopoverContent`     | `compact`, `width`, `class`, `style`, `side`, `align`, `sideOffset`, `collisionPadding`, `closeOnEscape`, `closeOnPressOutside` | The panel; `side` through `closeOnPressOutside` are base's                                                           |
| `PopoverPanel`       | every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                               | The panel for your own `Overlay` or editor bubble; no trigger or placement                                           |
| `PopoverHeader`      | every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                               | A `View` around a title and its description                                                                          |
| `PopoverTitle`       | every text prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                               | A string is `Text`                                                                                                   |
| `PopoverDescription` | As `PopoverTitle`                                                                                                               | As `PopoverTitle`                                                                                                    |

### Popover

<!-- api:Popover -->

| Prop           | Type                                                                       | Default |
| -------------- | -------------------------------------------------------------------------- | ------- |
| `open`         | `boolean \| null`                                                          |         |
| `defaultOpen`  | `boolean`                                                                  |         |
| `children`     | `JSX.Element`                                                              |         |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<PopoverOpenChangeReason>) => void` |         |
| `onOpen`       | `() => void`                                                               |         |
| `onClose`      | `() => void`                                                               |         |
| `onCancel`     | `() => void`                                                               |         |

<!-- /api -->

`open` and `defaultOpen` are the flag, `onOpenChange` follows it, and a `disabled` trigger keeps the panel shut even when the app owns `open`. Escape, a press outside and a press on the trigger close it; `closeOnEscape` and `closeOnPressOutside` turn the first two off, and `onCancel` hears the press outside.

### PopoverContent

<!-- api:PopoverContent -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `anchor`    | `ViewRef \| null`                              |         |
| `compact`   | `boolean`                                      |         |
| `width`     | `number`                                       |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |
| `children`  | `JSX.Element`                                  |         |

<!-- /api -->

`compact` is a line or two.

### PopoverTrigger

<!-- api:PopoverTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `size`     | `"sm" \| "md" \| "lg"`  | `"md"`  |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

- A string child is a `Button` (`secondary` by default) reporting `aria-expanded` while the popover is open.
- An `icon` with no children draws a square one at `size`, named by `accessibilityLabel`.
- Any other single element is the trigger itself, with no view between: its name and press stay, button props do not reach it, and the open state lands on it for `expandedStyle` and `expanded:` classes.

### PopoverPanel

Every view prop passes through; `class` and `style` go over the panel's look. It has no layer or
material prop: the theme decides both, and the panel uses the popup host on desktops and a view on
touch.

### PopoverHeader

<!-- api:PopoverHeader -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### PopoverTitle

<!-- api:PopoverTitle -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A string is `Text` with no type of its own, so the app's size and weight come from `style`.
