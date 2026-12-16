---
title: SwipeActions
description: A row that slides aside to reveal actions on its leading or trailing edge.
component: true
demo: swipe-actions
---

## Installation

```sh
npx shadcn-nsh@latest add swipe-actions
```

## Usage

```tsx
import {
  SwipeAction,
  SwipeActions,
  SwipeActionsLeading,
  SwipeActionsTrailing,
} from "@/components/ui/swipe-actions";
```

```tsx
<SwipeActions onValueChange={(side, details) => log(`${side} ${details.reason}`)}>
  <SwipeActionsLeading>
    <SwipeAction tone="primary" onPress={() => star(id)}>
      Star
    </SwipeAction>
  </SwipeActionsLeading>
  <SwipeActionsTrailing>
    <SwipeAction onPress={() => archive(id)}>Archive</SwipeAction>
    <SwipeAction tone="destructive" onPress={() => remove(id)}>
      Delete
    </SwipeAction>
  </SwipeActionsTrailing>
  <Item>
    <ItemContent>
      <ItemTitle>Design review on Thursday</ItemTitle>
      <ItemDescription>Sam</ItemDescription>
    </ItemContent>
  </Item>
</SwipeActions>
```

A `SwipeActions` wraps an `Item` or a `ListboxItem`. Swiping right pulls the leading rail into
view and swiping left pulls the trailing rail; dragging past half of a rail's width (or a quick
flick) snaps it open, and dragging past 60% of the row runs the first action on that side. Past
the end of a rail the row rubber-bands rather than following the finger without limit. Only one
row of a `Listbox` is open at a time: opening another closes the open one with reason `"group"`.
The motion respects the system's reduced-motion setting.

The row is controlled or uncontrolled with `value` / `defaultValue` / `onValueChange(value,
details)`, where `value` is `"leading"`, `"trailing"` or `null`. `details.reason` is `"swipe"`,
`"fullSwipe"`, `"action"`, `"hover"`, `"keyboard"` or `"group"`; `details.cancel()` in
`onValueChange` keeps the old side. `details.source` says what moved it.

`SwipeAction` is a theme-filled button: `tone` picks the fill — `neutral` is the theme's muted
foreground, `primary` the primary fill, and `destructive`, `info`, `success` and `warning` their
own fills — and its label is its text or an `accessibilityLabel`. The row slides over its rails on
its own face, and only the side being revealed shows, so a closed row looks like the bare row it
wraps. The actions are also offered as
accessibility actions on the row (`swipe-leading-0`, `swipe-trailing-0`, …), so a screen reader
can reach them without a swipe. On a desktop the actions show on hover, on focus, and with the
left and right arrow keys; Escape closes the row. A disabled row takes no swipes and its actions
take no presses.

## Composition

Use the following composition to build a `SwipeActions`:

```text
SwipeActions
├── SwipeActionsLeading
│   └── SwipeAction
└── SwipeActionsTrailing
    └── SwipeAction
```

## Examples

### Action tones

```tsx
<SwipeActions>
  <SwipeActionsLeading>
    <SwipeAction tone="primary">Primary</SwipeAction>
  </SwipeActionsLeading>
  <SwipeActionsTrailing>
    <SwipeAction tone="neutral">Neutral</SwipeAction>
    <SwipeAction tone="destructive">Destructive</SwipeAction>
  </SwipeActionsTrailing>
  <Item>
    <ItemContent>
      <ItemTitle>Every action tone</ItemTitle>
    </ItemContent>
  </Item>
</SwipeActions>
```

### In a list

```tsx
<Listbox accessibilityLabel="Inbox">
  <Each of={messages()} key={(message) => message.id}>
    {(message) => (
      <SwipeActions>
        <SwipeActionsTrailing>
          <SwipeAction onPress={() => archive(message().id)}>Archive</SwipeAction>
          <SwipeAction tone="destructive" onPress={() => remove(message().id)}>
            Delete
          </SwipeAction>
        </SwipeActionsTrailing>
        <ListboxItem value={String(message().id)} textValue={message().subject}>
          <ItemContent>
            <ItemTitle>{message().subject}</ItemTitle>
          </ItemContent>
        </ListboxItem>
      </SwipeActions>
    )}
  </Each>
</Listbox>
```

Opening a row closes the row open before it, because the list shares one open-row group.

### Controlled

```tsx
<SwipeActions
  value={open()}
  onValueChange={(next, details) => {
    if (details.reason !== "group") setOpen(next);
  }}
>
  <SwipeActionsTrailing>
    <SwipeAction tone="destructive" onPress={() => remove(id)}>
      Delete
    </SwipeAction>
  </SwipeActionsTrailing>
  <Item>
    <ItemContent>
      <ItemTitle>Message</ItemTitle>
    </ItemContent>
  </Item>
</SwipeActions>
```

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on the row and its
actions, and style props go over the look's.

| Part                   | Props                                                                                                                          | Description                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `SwipeActions`         | `value`: `"leading" \| "trailing" \| null`, `defaultValue`, `onValueChange(value, details)`, `disabled`: `boolean`, `children` | The row that owns which side is open; a drag crossing the opening threshold plays a light impact where haptics are available |
| `SwipeActionsLeading`  | `children`: `SwipeAction`                                                                                                      | The actions revealed by a swipe to the right                                                                                 |
| `SwipeActionsTrailing` | `children`: `SwipeAction`                                                                                                      | The actions revealed by a swipe to the left                                                                                  |
| `SwipeAction`          | `tone`: `Tone` (`neutral`, `primary`, `destructive`, `info`, `success`, `warning`), `icon`, `onPress`, `disabled`, `children`  | One action on a rail                                                                                                         |

### SwipeActionsSide

<!-- api:SwipeActionsSide -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### SwipeActions

<!-- api:SwipeActions -->

| Prop            | Type                                                                                          | Default |
| --------------- | --------------------------------------------------------------------------------------------- | ------- |
| `value`         | `"leading" \| "trailing" \| null`                                                             |         |
| `defaultValue`  | `"leading" \| "trailing" \| null`                                                             |         |
| `onValueChange` | `(value: SwipeActionsSide \| null, details: ChangeDetails<SwipeActionsChangeReason>) => void` |         |
| `disabled`      | `boolean`                                                                                     |         |
| `children`      | `JSX.Element`                                                                                 |         |

<!-- /api -->

### SwipeActionsLeading

### SwipeActionsTrailing

### SwipeAction

<!-- api:SwipeAction -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |
| `icon`     | `IconSource`            |         |
| `tone`     | `Live<Tone>`            |         |
| `onPress`  | `() => void`            |         |

<!-- /api -->
