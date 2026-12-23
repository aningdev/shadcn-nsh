---
title: Dialog
description: A dialog card with a trigger, a header, a body and a footer — or a page the system presents.
related: [sheet, alert-dialog, image-viewer, popover]
component: true
demo: dialog
demoHeight: 480
---

## Installation

```npm
npx shadcn-nsh@latest add dialog
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Dialog } from "shadcn-nsh/dialog";
```

## Usage

```tsx
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
```

```tsx
<Dialog>
  <DialogTrigger variant="default">Delete item…</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Delete this item?</DialogTitle>
      <DialogDescription>A press on the dimmed backdrop closes it.</DialogDescription>
    </DialogHeader>
    <Text style={{ fontSize: 15, lineHeight: 21 }}>{note}</Text>
    <DialogFooter>
      <DialogClose>Keep</DialogClose>
      <DialogClose variant="destructive" onPress={remove}>
        Delete
      </DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

For a panel that slides in from an edge of the screen, use [Sheet](/components/sheet).

## Composition

Use the following composition to build a `Dialog`:

```text
Dialog
├── DialogTrigger
└── DialogContent
    ├── DialogHeader
    │   ├── DialogTitle
    │   └── DialogDescription
    └── DialogFooter
        └── DialogClose
```

## Examples

### Width

```tsx
<DialogContent width={480}>…</DialogContent>
```

### Motion

```tsx
<DialogContent animation="none">…</DialogContent>
```

### Presentation

```tsx
<DialogContent systemPresentation="fullScreen">…</DialogContent>
```

`systemPresentation="fullScreen"` hands the dialog to the system on iOS and Android, which draws it
as a page while desktops and the web draw the card; `class`, `style` and `boxStyle` still apply. A
sheet that rests at heights of its own is [Sheet](/components/sheet), not a dialog.

### Scrolling

```tsx
<DialogContent>
  <DialogTitle>Order ticket</DialogTitle>
  <View style={{ gap: 12 }}>{fields}</View>
  <DialogFooter>
    <DialogClose>Cancel</DialogClose>
    <DialogClose variant="default">Place order</DialogClose>
  </DialogFooter>
</DialogContent>
```

```tsx
<DialogContent scroll={false}>…</DialogContent>
```

`fadingEdgeLength` fades the scrolling body where it has more content: a number for both ends,
`{ start, end }` for each side, or `0` (the default) for no fade.

### Focus

```tsx
<DialogContent autoFocus={false}>…</DialogContent>
```

### Closing

```tsx
<DialogContent closeOnEscape={false} closeOnBackdropPress={false}>
  …
</DialogContent>
```

A dialog does not follow a swipe; a panel that a drag closes is [Sheet](/components/sheet).

### Card and backdrop

```tsx
<DialogContent
  boxStyle={{ maxWidth: 480 }}
  style={{ padding: 32 }}
  backdropStyle={{ backgroundColor: alpha(colors.foreground, 0.4) }}
>
  …
</DialogContent>
```

### Controlled

```tsx
<Dialog open={open()} onOpenChange={(next) => setOpen(next)}>
  …
</Dialog>
```

## API

`Dialog` owns the open state. `DialogContent` mounts [`nsh/base` Dialog](https://nsh.dev/elements/dialog);
every base prop passes through except the sheet's (`detents`, `detent`, `defaultDetent`,
`onDetentChange`, `largestUndimmedDetent`, `grabber`, `closeOnSwipe`), and base owns the backdrop,
the popup host and Escape and back. `width` is 360 points with a pointer and 320 on a touch screen,
never past 90% of the window.

| Part                | Props                                                                                                                                                                        | Description                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Dialog`            | `open`, `defaultOpen`, `onOpenChange(open, details)`, `onOpen`, `onClose`, `onCancel`                                                                                        | Open state                                                     |
| `DialogTrigger`     | a `Button`'s props (`children`, `variant`, `size`, `icon`, `pending`, `disabled`, `class`, `classList`, `style`, `testID`, the accessibility ones)                           | What opens the dialog                                          |
| `DialogContent`     | `width`, `scroll`, `fadingEdgeLength`, `systemPresentation`, `animation`, `class`, `style` and `boxStyle`, `backdropClass` and `backdropStyle`, every `nsh/base` Dialog prop | The card, or the system's page                                 |
| `DialogHeader`      | `children`, `action`, and every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                                                  | The heading block above the body, with an optional action      |
| `DialogTitle`       | `children`; a string takes `dialogTitle`, and every `Text` prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                            | The card's title, a heading at level 2                         |
| `DialogDescription` | `children`; a string takes `dialogText`, and every `Text` prop                                                                                                               | The description line under the title                           |
| `DialogFooter`      | `children`, and every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                                                            | The row of actions at the card's end, under the scrolling body |
| `DialogClose`       | As `DialogTrigger`, plus `onPress` before it closes                                                                                                                          | What closes the dialog                                         |

### Dialog

<!-- api:Dialog -->

| Prop           | Type                                                                      | Default |
| -------------- | ------------------------------------------------------------------------- | ------- |
| `open`         | `boolean \| null`                                                         |         |
| `defaultOpen`  | `boolean`                                                                 |         |
| `children`     | `JSX.Element`                                                             |         |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<DialogOpenChangeReason>) => void` |         |
| `onOpen`       | `() => void`                                                              |         |
| `onClose`      | `() => void`                                                              |         |
| `onCancel`     | `() => void`                                                              |         |

<!-- /api -->

A card is never taller than the window holds inside the safe areas, 24 points clear of either edge,
and while the software keyboard is up the cap is what the keyboard leaves; its body scrolls under
that cap with the title and the description in it, and a drag on the body puts the keyboard away. The header and the footer register with
`DialogContent`, which draws them above and below the scrolling body, so both stay put while it
scrolls; `scroll={false}` draws the children as given, with no scroll of the shell's.

### DialogContent

<!-- api:DialogContent -->

| Prop                 | Type                                     | Default |
| -------------------- | ---------------------------------------- | ------- |
| `systemPresentation` | `"fullScreen"`                           |         |
| `autoFocus`          | `boolean`                                |         |
| `width`              | `number`                                 |         |
| `scroll`             | `boolean`                                |         |
| `fadingEdgeLength`   | `ScrollingHostProps["fadingEdgeLength"]` | `0`     |
| `class`              | `string`                                 |         |
| `style`              | `StyleProp<ViewStyle>`                   |         |
| `boxStyle`           | `StyleProp<ViewStyle>`                   |         |
| `children`           | `JSX.Element`                            |         |

<!-- /api -->

- `systemPresentation="fullScreen"` hands the dialog to the system on iOS and Android; desktops and the web draw the card.
- `animation="none"` shows and hides the card and its backdrop at once; the system's page takes `animation` as `fade` (the default), `slide` or `none`.
- `closeOnEscape` and `closeOnBackdropPress` each turn off one way out.
- `boxStyle` places and sizes the box the card sits in (`width`, `maxWidth`, `margin`, `flex`), while `style` and `class` go on the card itself.
- Numeric `height` and `maxHeight` in `boxStyle` are clamped to the box's viewport cap; non-numeric values and the other keys pass through as given.
- `backdropStyle` styles the scrim.

### DialogTrigger

<!-- api:DialogTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `size`     | `"sm" \| "md" \| "lg"`  | `"md"`  |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### DialogClose

<!-- api:DialogClose -->

| Prop      | Type         | Default |
| --------- | ------------ | ------- |
| `onPress` | `() => void` |         |

<!-- /api -->

### DialogHeader

<!-- api:DialogHeader -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `action`   | `JSX.Element` |         |
| `children` | `JSX.Element` |         |

<!-- /api -->

### DialogTitle

<!-- api:DialogTitle -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A string child is a level-2 heading and names the dialog for screen readers unless
`accessibilityLabel` says otherwise.

### DialogDescription

<!-- api:DialogDescription -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A string child also names the dialog's description for screen readers.

### DialogFooter

<!-- api:DialogFooter -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

A string child of `DialogTrigger` or `DialogClose` is a `Button`; `variant` and `size` apply to it.
Anything else is drawn as given: the button props (`variant`, `size`, `icon`, `pending`, `expanded`) do not reach it, while `class`, `classList`, `style`, `testID` and the accessibility props land on the node it draws.
