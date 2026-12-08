---
title: Sheet
description: A panel that slides in from an edge of the screen over a scrim.
component: true
demo: sheet
---

## Installation

```npm
npx shadcn-nsh@latest add sheet
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Sheet } from "shadcn-nsh/sheet";
```

## Usage

```tsx
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
```

```tsx
<Sheet>
  <SheetTrigger>Open</SheetTrigger>
  <SheetContent side="bottom">
    <SheetHeader>
      <SheetTitle>Filters</SheetTitle>
      <SheetDescription>Sort, price and availability.</SheetDescription>
    </SheetHeader>
    <SheetFooter>
      <SheetClose>Done</SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>
```

## Composition

Use the following composition to build a `Sheet`:

```text
Sheet
├── SheetTrigger
└── SheetContent
    ├── SheetHeader
    │   ├── SheetTitle
    │   └── SheetDescription
    ├── SheetClose
    └── SheetFooter
```

## Examples

### Side

```tsx
<SheetContent side="bottom">…</SheetContent>
<SheetContent side="right">…</SheetContent>
```

A sheet at the bottom is the phone's panel: it closes when dragged down past a third of its height
(or 800 points a second), and a `Scroll` inside it hands the drag over at its top. `closeOnSwipe`
is on at the bottom edge and off at the others; `closeOnSwipe={false}` turns it off. Escape,
Android's back and a press on the scrim close every side through `nsh/base`.

### Scrolling

The panel is never taller than the window holds inside the safe areas — at the bottom, what the
software keyboard leaves and 24 points below the status bar — and its body scrolls under that cap,
its rows 14 points apart. A drag on the body puts the keyboard away: a form's fields come and go in
a sheet, and the body is where a finger lands when the reader wants to see what is under it.

```tsx
<SheetContent>
  <SheetHeader>
    <SheetTitle>Filters</SheetTitle>
    <SheetDescription>Sort, price and availability.</SheetDescription>
  </SheetHeader>
  {/* the fields, in the body: they scroll, the footer does not */}
</SheetContent>
```

`bodyClass` restyles the scrolling body and the text in it, after the look's classes; a text class
on `popupClass` is the panel's ink, and reaches the text the body holds.

```tsx
<SheetContent bodyClass="bg-muted text-brand">…</SheetContent>
```

`scroll={false}` draws the children as given, with no scroll of the shell's: for a body that fits,
or one that takes gestures of its own — a `Scroll` of the app's, so a downward drag at its top is
the drag that closes the sheet.

```tsx
<SheetContent side="bottom" scroll={false}>
  <Scroll style={{ flexGrow: 1, flexShrink: 1 }} keyboardDismissMode="on-drag">
    {thread}
  </Scroll>
</SheetContent>
```

### A bottom sheet as a drawer

A bottom sheet with a grabber and a stacked footer is the drawer of a phone screen. Its actions sit
one under the other, each as wide as the panel; a `SheetClose` runs its own `onPress` and then
closes the sheet.

```tsx
<Sheet>
  <SheetTrigger>Share…</SheetTrigger>
  <SheetContent>
    <SheetHeader>
      <SheetTitle>Share this photo</SheetTitle>
      <SheetDescription>Anyone with the link can view it.</SheetDescription>
    </SheetHeader>
    <SheetFooter>
      <SheetClose variant="default" onPress={copyLink}>
        Copy link
      </SheetClose>
      <SheetClose>Cancel</SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>
```

### Grabber

A bottom sheet has a grabber at its top: `nsh/base`'s own handle, which screen readers adjust to
change the detent and which moves to the next larger one when pressed. It is the handle itself,
not a picture of one, so a sheet never shows two. `grabber={false}` hides it;
`grabberAccessibilityLabel` names it ("Sheet" by default).

```tsx
<SheetContent side="bottom" grabberAccessibilityLabel="Resize comments">
  …
</SheetContent>
```

The panel's look is `sheetPanel(side)`.

### Detents

A bottom sheet can rest at heights instead of fitting its content: `detents` names them (`"medium"`
is half the screen, `"large"` its room), and a drag or a press on the grabber moves between them. Pass
`detent` and `onDetentChange` to own which one it rests at. A downward swipe below the smallest
closes it by default.

```tsx
const detent = signal<"medium" | "large">("medium");

<SheetContent
  side="bottom"
  detents={["medium", "large"]}
  detent={detent()}
  onDetentChange={({ detent: next }) => detent.set(next === "large" ? "large" : "medium")}
  footer={
    <SheetFooter style={{ flexDirection: "row", alignItems: "center" }}>
      <Input
        value={comment()}
        onChange={({ value }) => comment.set(value)}
        placeholder="Add a comment"
        returnKeyType="send"
        onSubmit={send}
        style={{ flex: 1 }}
      />
      <Button variant="default" onPress={send}>
        Send
      </Button>
    </SheetFooter>
  }
  footerStyle={{ borderTopWidth: 1, borderColor: colors.line, paddingTop: 10 }}
>
  {/* the thread: a Scroll that shrinks */}
</SheetContent>;
```

The `footer` stays at the bottom of the part of the panel that shows, at every detent; the smallest
one has to be tall enough to show it. A `Scroll` above it takes what room is left, so the thread
moves under a thumb while the field and its send button stay put.

### A draft the footer applies

A sheet of filters edits a draft, and the footer decides whether the page sees it. Copy the applied
filters in when the sheet opens, keep the draft in the content, and write it back only in the
footer's button; closing any other way throws the draft away.

```tsx
const open = signal(false);
const applied = signal(NONE);
const draft = signal(NONE);

const openFilters = () => {
  draft.set(applied());
  open.set(true);
};

const apply = () => {
  applied.set(draft());
  open.set(false);
};

<Sheet open={open()} onOpenChange={(next) => open.set(next)}>
  <SheetContent
    side={wide() ? "right" : "bottom"}
    footer={
      <SheetFooter style={{ flexDirection: "row", alignItems: "center" }}>
        <Button variant="ghost" disabled={isNone(draft())} onPress={() => draft.set(NONE)}>
          Reset
        </Button>
        <View style={{ flex: 1 }} />
        <Button variant="default" onPress={apply}>
          {`Show ${results(draft())} results`}
        </Button>
      </SheetFooter>
    }
  >
    {/* sort, price and the toggles, each writing the draft */}
  </SheetContent>
</Sheet>;
```

The footer stacks its actions by default; this one restores a row with `style`, which wins over
`class`. The count in the apply button follows the draft while the page's own count still follows
`applied`, so the difference between "what I am choosing" and "what is on" is visible at every
press. `Reset` clears the draft only; the footer's other button is still what applies it.

## API

Every prop of [`nsh/base` Sheet](https://nsh.dev/elements/sheet) passes through on `SheetContent`. `popupStyle` and `backdropStyle` go over the look's.

| Part               | Props                                                                                                                                                                                                                                                                       | Description                                                                                                                                                                                                                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SheetHeader`      | every view prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                                                                                                                                                                           | The heading block: a title and its description, 2 points apart                                                                                                                                                                                                                                                                           |
| `SheetFooter`      | every view prop                                                                                                                                                                                                                                                             | The actions, one under the other, each as wide as the panel, 8 points apart                                                                                                                                                                                                                                                              |
| `SheetTitle`       | `children`, and every text prop (`class`, `classList`, `style`, `testID`, the accessibility ones)                                                                                                                                                                           | The title in `DialogTitle`'s type, a heading at level 2; a string also names the sheet's dialog for screen readers, unless `SheetContent`'s `accessibilityLabel` says otherwise                                                                                                                                                          |
| `SheetDescription` | `children`, and every text prop                                                                                                                                                                                                                                             | The description in `DialogDescription`'s type. `nsh/base`'s sheet has no description prop, so it is read as content                                                                                                                                                                                                                      |
| `SheetTrigger`     | a `Button`'s props (`children`, `variant`, `size`, `icon`, `pending`, `disabled`, `class`, `classList`, `style`, `testID`, the accessibility ones)                                                                                                                          | What opens the sheet; a string child is a `Button`, an element child keeps its own look and press                                                                                                                                                                                                                                        |
| `SheetClose`       | as `SheetTrigger`, plus `onPress` before it closes                                                                                                                                                                                                                          | What closes the sheet                                                                                                                                                                                                                                                                                                                    |
| `SheetContent`     | `side` (`"bottom" \| "top" \| "left" \| "right"`, default `"bottom"`), `grabber` (on for `side="bottom"`), `grabberAccessibilityLabel`, `detents`, `detent`, `onDetentChange`, `closeOnSwipe` (on for `side="bottom"`), `scroll` (on), `bodyClass`, `footer`, `footerStyle` | Every prop of `nsh/base` Sheet passes through; `popupStyle` and `backdropStyle` go over the look's. The body scrolls under the panel's cap and dismisses the keyboard on a drag, unless `scroll={false}`; `bodyClass` goes on that scrolling body after the look's classes; `footer` stays at the visible panel's bottom at every detent |

### Sheet

<!-- api:Sheet -->

| Prop           | Type                                                                     | Default |
| -------------- | ------------------------------------------------------------------------ | ------- |
| `open`         | `boolean \| null`                                                        |         |
| `defaultOpen`  | `boolean`                                                                |         |
| `children`     | `JSX.Element`                                                            |         |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<SheetOpenChangeReason>) => void` |         |
| `onOpen`       | `() => void`                                                             |         |
| `onClose`      | `() => void`                                                             |         |
| `onCancel`     | `() => void`                                                             |         |

<!-- /api -->

### SheetContent

<!-- api:SheetContent -->

| Prop           | Type                                     | Default             |
| -------------- | ---------------------------------------- | ------------------- |
| `side`         | `"bottom" \| "top" \| "left" \| "right"` | `"bottom"`          |
| `closeOnSwipe` | `boolean`                                | `side === "bottom"` |
| `scroll`       | `boolean`                                | `true`              |
| `bodyClass`    | `string`                                 |                     |
| `children`     | `JSX.Element`                            |                     |

<!-- /api -->

### SheetTrigger

<!-- api:SheetTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### SheetClose

<!-- api:SheetClose -->

| Prop      | Type         | Default |
| --------- | ------------ | ------- |
| `onPress` | `() => void` |         |

<!-- /api -->

### SheetHeader

<!-- api:SheetHeader -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### SheetFooter

<!-- api:SheetFooter -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### SheetTitle

<!-- api:SheetTitle -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### SheetDescription

<!-- api:SheetDescription -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->
