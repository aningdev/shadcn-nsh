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

The card is 360 points with a pointer and 320 on a touch screen; `width` sets another, never past 90% of the window.

```tsx
<DialogContent width={480}>…</DialogContent>
```

### Motion

`animation` is `fade` (the card's default), `slide`, or `none`.

```tsx
<DialogContent animation="slide">…</DialogContent>
```

### Presentation

`presentation` hands the dialog to the system: `fullScreen` comes up over the window, `pageSheet` and `formSheet` come up as the system's sheet, with what is behind them still in sight (iOS). The system draws the card there — its edge, its radius, its shadow, its place and its height — so the content wears no card, and the app's `class` and `style` start from a page (`dialogPage`) instead. Desktops and the web ignore `presentation`: there the card stands.

```tsx
<DialogContent presentation="fullScreen">…</DialogContent>
```

### Scrolling

The card is never taller than the window holds inside the safe areas, 24 points clear of either edge, and its body scrolls under that cap. `DialogFooter` is drawn under the scrolling body, so the actions stay put; `DialogTitle` and `DialogDescription` are in the body and scroll with it (put them in their own block if the title has to stay).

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

`scroll={false}` draws the children as given, with no scroll of the shell's: for a body that takes gestures of its own.

```tsx
<DialogContent scroll={false}>…</DialogContent>
```

### A page of its own

A dialog the app fills the window with — a lightbox, an editor — takes `dialogPage()`'s `class` and `style`: they take the card's edge, radius, shadow, padding, width and height cap off and fill what the dialog gives it. `dialogPage()` is a part, not a style: an app's own `class` and `style` come after it.

```tsx
import { DialogContent, dialogPage } from "@/components/ui/dialog";

const page = dialogPage();

<DialogContent class={page.class} style={page.style} scroll={false} animation="fade">
  {image}
</DialogContent>;
```

### Closing

Escape, a backdrop press and a downward swipe close the dialog; turn any of them off on the content.

```tsx
<DialogContent closeOnEscape={false} closeOnBackdropPress={false} closeOnSwipe={false}>
  …
</DialogContent>
```

### Card and backdrop

`style` goes over the card's chrome, `backdropStyle` over the scrim.

```tsx
<DialogContent
  style={{ padding: 32, maxWidth: 480 }}
  backdropStyle={{ backgroundColor: alpha(colors.foreground, 0.4) }}
>
  …
</DialogContent>
```

### Controlled

`open` owns the state; `onOpenChange` reports the next one and why.

```tsx
<Dialog open={open()} onOpenChange={(next) => setOpen(next)}>
  …
</Dialog>
```

## API

`Dialog` owns the open state. `DialogContent` mounts [`nsh/base` Dialog](https://nsh.dev/elements/dialog); every base prop passes through it, and base owns the backdrop, the popup host and Escape, back and swipe.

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

A card is never taller than the window holds inside the safe areas, 24 points clear of either edge;
its body scrolls under that cap. While the software keyboard is up the cap is what the keyboard
leaves — the taller of the keyboard and the home indicator is what the card stays above — so a dialog
with a field keeps its title and its footer in sight. A drag on the body puts the keyboard away.

### DialogContent

<!-- api:DialogContent -->

| Prop     | Type      | Default |
| -------- | --------- | ------- |
| `width`  | `number`  | `360`   |
| `scroll` | `boolean` |         |

<!-- /api -->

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

A string child of `DialogTrigger` or `DialogClose` is a `Button`; `variant` and `size` pick its look. Anything else is drawn as given, and keeps its own look and press: the button props (`variant`, `size`, `icon`, `pending`, `expanded`) do not reach it, while `class`, `classList`, `style`, `testID` and the accessibility props land on the node it draws.
