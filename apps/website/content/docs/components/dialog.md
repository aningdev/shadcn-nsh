---
title: Dialog
description: A card dialog with a trigger, content, title, description, footer and close.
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
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
```

```tsx
<Dialog>
  <DialogTrigger variant="default">Delete item…</DialogTrigger>
  <DialogContent>
    <DialogTitle>Delete this item?</DialogTitle>
    <DialogDescription>A press on the dimmed backdrop closes it.</DialogDescription>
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
of the screen, use [Sheet](/docs/components/sheet).

## Composition

Use the following composition to build a `Dialog`:

```text
Dialog
├── DialogTrigger
└── DialogContent
    ├── DialogTitle
    ├── DialogDescription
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
<DialogContent animation="slide">…</DialogContent>
```

### Presentation

```tsx
<DialogContent presentation="fullScreen">…</DialogContent>
```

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

### A page of its own

```tsx
import { DialogContent, dialogPage } from "@/components/ui/dialog";

const page = dialogPage();

<DialogContent class={page.class} style={page.style} scroll={false} animation="fade">
  {image}
</DialogContent>;
```

### Closing

```tsx
<DialogContent closeOnEscape={false} closeOnBackdropPress={false} closeOnSwipe={false}>
  …
</DialogContent>
```

### Card and backdrop

```tsx
<DialogContent
  style={{ padding: 32, maxWidth: 480 }}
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
every base prop passes through it, and base owns the backdrop, the popup host and Escape, back and
swipe. `width` is 360 points with a pointer and 320 on a touch screen, never past 90% of the
window.

| Part                | Props                                                                                                                                                                                                      | Description                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Dialog`            | `open`, `defaultOpen`, `onOpenChange(open, details)`, `onOpen`, `onClose`, `onCancel`                                                                                                                      | Open state                                                     |
| `DialogTrigger`     | a `Button`'s props (`children`, `variant`, `size`, `icon`, `pending`, `disabled`, `class`, `classList`, `style`, `testID`, the accessibility ones)                                                         | What opens the dialog                                          |
| `DialogContent`     | `width`, `scroll`, every `nsh/base` Dialog prop (`presentation`); `class` and `style` over the card (or over `dialogPage` when the system presents it), `backdropClass` and `backdropStyle` over the scrim | The card                                                       |
| `DialogTitle`       | `children`; a string takes `dialogTitle`, and every `Text` prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                                                          | The card's title, a heading at level 2                         |
| `DialogDescription` | `children`; a string takes `dialogText`, and every `Text` prop                                                                                                                                             | The muted line under the title                                 |
| `DialogFooter`      | `children`, and every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                                                                                          | The row of actions at the card's end, under the scrolling body |
| `DialogClose`       | As `DialogTrigger`, plus `onPress` before it closes                                                                                                                                                        | What closes the dialog                                         |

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
`DialogFooter` is drawn under the scrolling body, so the actions stay put; `scroll={false}` draws
the children as given, with no scroll of the shell's.

### DialogContent

<!-- api:DialogContent -->

| Prop     | Type      | Default |
| -------- | --------- | ------- |
| `width`  | `number`  | `360`   |
| `scroll` | `boolean` |         |

<!-- /api -->

`presentation` hands the dialog to the system — `fullScreen` over the window, `pageSheet` and
`formSheet` as the system's sheet with what is behind still in sight (iOS) — and the system draws
the card, so the content wears none and `class` and `style` start from a page (`dialogPage`);
desktops and the web ignore it. `dialogPage(fill)` takes the card's edge, radius, shadow, padding,
width and height cap off and fills what the dialog gives it, the fill defaulting to the theme's
background, and an app's own `class` and `style` come after it. `animation` is `fade`, `slide` or
`none`, and `closeOnEscape`, `closeOnBackdropPress` and `closeOnSwipe` each turn off one way out.
`style` goes over the card's
chrome, its placement keys (`width`, `maxWidth`, `margin`, `flex`) over the dialog's box, and
`backdropStyle` over the scrim.

### DialogTrigger

<!-- api:DialogTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### DialogClose

<!-- api:DialogClose -->

| Prop      | Type         | Default |
| --------- | ------------ | ------- |
| `onPress` | `() => void` |         |

<!-- /api -->

### DialogText

<!-- api:DialogText -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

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
