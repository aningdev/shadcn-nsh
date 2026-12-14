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

A sheet comes in from an edge of the screen over a scrim, the page left behind it; a
[Dialog](/docs/components/dialog) is a card in the middle of the screen instead.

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

### Scrolling

```tsx
<SheetContent>
  <SheetHeader>
    <SheetTitle>Filters</SheetTitle>
    <SheetDescription>Sort, price and availability.</SheetDescription>
  </SheetHeader>
  {/* the fields, in the body: they scroll, the footer does not */}
</SheetContent>
```

```tsx
<SheetContent bodyClass="bg-muted text-primary">…</SheetContent>
```

```tsx
<SheetContent side="bottom" scroll={false}>
  <Scroll style={{ flexGrow: 1, flexShrink: 1 }} keyboardDismissMode="on-drag">
    {thread}
  </Scroll>
</SheetContent>
```

### A bottom sheet as a drawer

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

```tsx
<SheetContent side="bottom" grabberAccessibilityLabel="Resize comments">
  …
</SheetContent>
```

### Detents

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
        onValueChange={(value) => comment.set(value)}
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

### A draft the footer applies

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

## API

Every prop of [`nsh/base` Sheet](https://nsh.dev/elements/sheet) passes through on `SheetContent`. `popupStyle` and `backdropStyle` go over the look's; `sheetPanel(side)` is the panel's look, for a panel drawn without `SheetContent`.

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

Leave `open` out and the root keeps the state, starting from `defaultOpen`.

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

The grabber is `nsh/base`'s own handle, which a screen reader adjusts to change the detent, and pressing it moves to the next larger one; `grabberAccessibilityLabel` names it, "Resize sheet" by default. A bottom sheet closes on a downward swipe past 30% of its height or 800 points a second, and a vertical scroll inside it hands that drag over at its top; the other sides do not follow a drag. The body's rows are 14 points apart, a drag on it puts the keyboard away, and `bodyClass` reaches the body's text as well as its box; a text class on `popupClass` is the panel's ink, read after `class`, so it wins over it. `bodyClass` has no effect with `scroll={false}`, where the body is the app's own. `detents` names the heights a bottom sheet rests at, `detent` with `onDetentChange` owns which one it rests at, and `footer` stays at the visible panel's bottom at every detent — the smallest one has to be tall enough to show it, and a `Scroll` above it takes the room left. It is a modal dialog on every platform: screen readers keep to it, named by its title or `accessibilityLabel`, and focus goes back where it was as it closes; at once, without the slide, when the user asked for less motion. Escape, Android's back and a press on the scrim close it from every side.

### SheetTrigger

<!-- api:SheetTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

An element child keeps its own look and press, so the button props do not reach it.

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
