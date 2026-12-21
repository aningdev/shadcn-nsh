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

A card over a dimmed backdrop, opened by a trigger button. For a panel that slides in from an edge
of the screen, use [Sheet](/components/sheet).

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
itself as a page; desktops and the web draw the card. The page's look is the shell's: it fills the
window, with no edge, no corners and the page's fill, and the app passes `class`, `style` or
`boxStyle` only to change it — there is nothing to dress. A sheet that rests at heights of its own
is [Sheet](/components/sheet), not a dialog.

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
`{ start, end }` for each side, or `0` (the default) for crisp edges.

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

A dialog does not follow a swipe: it is a card in the middle of the window, or a page the system
presents. A panel that a drag closes is [Sheet](/components/sheet).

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
every base prop passes through it but the ones a card has no use for — the heights a sheet rests at
(`detents`, `detent`, `defaultDetent`, `onDetentChange`, `largestUndimmedDetent`), its `grabber` and
its `closeOnSwipe` are `Sheet`'s — and base owns the backdrop, the popup host and Escape and back.
`width` is 360 points with a pointer and 320 on a touch screen, never past 90% of the window.

| Part                | Props                                                                                                                                                                        | Description                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `Dialog`            | `open`, `defaultOpen`, `onOpenChange(open, details)`, `onOpen`, `onClose`, `onCancel`                                                                                        | Open state                                                       |
| `DialogTrigger`     | a `Button`'s props (`children`, `variant`, `size`, `icon`, `pending`, `disabled`, `class`, `classList`, `style`, `testID`, the accessibility ones)                           | What opens the dialog                                            |
| `DialogContent`     | `width`, `scroll`, `fadingEdgeLength`, `systemPresentation`, `animation`, `class`, `style` and `boxStyle`, `backdropClass` and `backdropStyle`, every `nsh/base` Dialog prop | The card, or the system's page                                   |
| `DialogHeader`      | `children`, `action`, and every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                                                  | The heading block above the body, an action at its trailing edge |
| `DialogTitle`       | `children`; a string takes `dialogTitle`, and every `Text` prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                            | The card's title, a heading at level 2                           |
| `DialogDescription` | `children`; a string takes `dialogText`, and every `Text` prop                                                                                                               | The muted line under the title                                   |
| `DialogFooter`      | `children`, and every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                                                            | The row of actions at the card's end, under the scrolling body   |
| `DialogClose`       | As `DialogTrigger`, plus `onPress` before it closes                                                                                                                          | What closes the dialog                                           |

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
that cap with the title and the description in it, and a drag on the body puts the keyboard away.
The header and the footer register with `DialogContent`, which draws them above and below the
scrolling body, so both stay put while it scrolls; `scroll={false}` draws the children as given,
with no scroll of the shell's.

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

`systemPresentation="fullScreen"` hands the dialog to the system on iOS and Android, which draws it
itself as a page, in the page's look (the shell's: it fills the window, no card's edge or corners);
`class`, `style` and `boxStyle` go over that look, and desktops and the web draw the card. The card and its backdrop enter and leave on the theme's `dialogEnter` preset, and `animation="none"` shows them at once; the system's page takes `animation` as `fade`, `slide` or `none`. `closeOnEscape` and
`closeOnBackdropPress` each turn off one way out.

`boxStyle` places and sizes the box the card sits in (`width`, `maxWidth`, `margin`, `flex`), and
`style` and `class` go on the card itself, over its look: its padding, its ink, and a
`backgroundColor` replaces the theme's modal material. Numeric `height` and `maxHeight` in
`boxStyle` are clamped to the box's viewport cap; non-numeric values and the other keys pass
through as given. `backdropStyle` goes over the scrim.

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

A string child takes `dialogTitle`'s type, a heading at level 2, and names the dialog for screen
readers unless `accessibilityLabel` says otherwise.

### DialogDescription

<!-- api:DialogDescription -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A string child takes `dialogText`'s type, and also names the dialog's description for screen
readers.

### DialogFooter

<!-- api:DialogFooter -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

A string child of `DialogTrigger` or `DialogClose` is a `Button`; `variant` and `size` pick its
look. Anything else is drawn as given, and keeps its own look and press: the button props
(`variant`, `size`, `icon`, `pending`, `expanded`) do not reach it, while `class`, `classList`,
`style`, `testID` and the accessibility props land on the node it draws.
