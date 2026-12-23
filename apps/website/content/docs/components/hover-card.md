---
title: HoverCard
description: A preview panel that opens while the pointer rests on its trigger.
related: [popover, tooltip]
component: true
demo: hover-card
---

## Installation

```npm
npx shadcn-nsh@latest add hover-card
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { HoverCard } from "shadcn-nsh/hover-card";
```

## Usage

A preview of where its trigger goes — a person, a page — that leaves the trigger working. A tip on
a control is a [`Tooltip`](/components/tooltip); a panel that stays until it is dismissed is a
[`Popover`](/components/popover).

```tsx
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
```

```tsx
<HoverCard>
  <HoverCardTrigger>@ada</HoverCardTrigger>
  <HoverCardContent width={240}>
    Writes the first programs for the Analytical Engine.
  </HoverCardContent>
</HoverCard>
```

## Composition

Use the following composition to build a `HoverCard`:

```text
HoverCard
├── HoverCardTrigger
└── HoverCardContent
```

## Examples

### Disabled

```tsx
<HoverCardTrigger disabled>@nsh</HoverCardTrigger>
```

### Delays

```tsx
<HoverCard openDelay={200} closeDelay={500}>
  <HoverCardTrigger variant="ghost">@nsh</HoverCardTrigger>
  <HoverCardContent>…</HoverCardContent>
</HoverCard>
```

### Placement

```tsx
<HoverCardContent side="top" sideOffset={8} width={240}>
  …
</HoverCardContent>
```

### A trigger of your own

```tsx
<HoverCardTrigger variant="ghost">Taffy</HoverCardTrigger>
<HoverCardTrigger>
  <View
    role="button"
    accessibilityLabel="Taffy HQ"
    style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}
  >
    <Icon icon={MapPin} size={14} />
  </View>
</HoverCardTrigger>
<HoverCardTrigger>
  <Text class="underline">@nsh</Text>
</HoverCardTrigger>
```

### Controlled

```tsx
<HoverCard open={open()} onOpenChange={(next) => setOpen(next)}>
  <HoverCardTrigger>@ada</HoverCardTrigger>
  <HoverCardContent>…</HoverCardContent>
</HoverCard>
```

## API

The root owns the open flag and the delays; `HoverCardContent` mounts [`nsh/base` HoverCard](https://nsh.dev/elements/hover-card) with the trigger the trigger part built, and every base prop passes through except those listed.

| Part               | Props                                                                                   | Description                                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `HoverCard`        | `open`, `defaultOpen`, `openDelay`, `closeDelay`, `onOpenChange`, `onOpen`, `onClose`   | The root owns the open flag and the delays                                                                           |
| `HoverCardTrigger` | every `Button` prop but `children`                                                      | Registers the trigger; a string child is a `Button`, `icon` with no children a square one, an element is the trigger |
| `HoverCardContent` | `compact`, `width`, `class`, `style`, `side`, `align`, `sideOffset`, `collisionPadding` | The card; `side` through `collisionPadding` are its placement                                                        |

### HoverCard

<!-- api:HoverCard -->

| Prop           | Type                                                                         | Default |
| -------------- | ---------------------------------------------------------------------------- | ------- |
| `open`         | `boolean \| null`                                                            |         |
| `defaultOpen`  | `boolean`                                                                    |         |
| `openDelay`    | `number`                                                                     |         |
| `closeDelay`   | `number`                                                                     |         |
| `children`     | `JSX.Element`                                                                |         |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<HoverCardOpenChangeReason>) => void` |         |
| `onOpen`       | `() => void`                                                                 |         |
| `onClose`      | `() => void`                                                                 |         |

<!-- /api -->

- The pointer resting on the trigger or on the card keeps it open: `openDelay` is how long it rests before opening (600 by default) and `closeDelay` how long it stays once the pointer left both (300 by default); `Infinity` in either delay waits for the app.
- Keyboard focus opens and holds nothing; Escape and a press outside close at once, and on a touch screen pressing the trigger opens and closes it.
- `onOpenChange` says why — `"hover"`, `"triggerPress"`, `"pressOutside"` or `"cancel"` — and its `cancel()` does nothing, because `nsh/base` has shown or hidden the card before it reports.

### HoverCardTrigger

<!-- api:HoverCardTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `size`     | `"sm" \| "md" \| "lg"`  |         |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

- A string child is a `Button` (`secondary` by default) reporting `aria-expanded` while the card is open.
- An `icon` with no children draws a square one at `size`, named by `accessibilityLabel`.
- Any other single element is the trigger itself, with no view between: its name and press stay, button props do not reach it, and the open state lands on it for `expandedStyle` and `expanded:` classes.
- A `disabled` trigger keeps the card shut, even when the app owns `open`.

### HoverCardContent

<!-- api:HoverCardContent -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `compact`   | `boolean`                                      |         |
| `width`     | `number`                                       |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |
| `children`  | `JSX.Element`                                  |         |

<!-- /api -->
