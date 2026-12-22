---
title: Pressable
description: A region that takes presses and adds only their feedback.
related: [button, switch]
component: true
demo: pressable
---

## Installation

```npm
npx shadcn-nsh@latest add pressable
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Pressable } from "shadcn-nsh/pressable";
```

## Usage

A region that takes presses and adds only their feedback: no fill, no padding, no height, and its
appearance is its content's. Use it for a row, a picture or a paragraph that should respond; a
[`Button`](/components/button) draws its own, and an on/off setting is a
[`Switch`](/components/switch).

```tsx
import { Pressable } from "@/components/ui/pressable";
```

```tsx
<Pressable onPress={open}>Open the note</Pressable>
```

## Examples

### Disabled

```tsx
<Pressable disabled onPress={open}>
  Open the note
</Pressable>
```

### A region with its own look

```tsx
<Pressable
  accessibilityLabel="Comment from Ada"
  onPress={open}
  style={{
    padding: 10,
    borderRadius: 10,
    backgroundColor: resolveSurface({ role: "card" }).style.backgroundColor,
  }}
>
  <Item>…</Item>
</Pressable>
```

### A picture

```tsx
<Pressable accessibilityLabel="Photo of the launch site" onPress={enlarge}>
  <Image src={photo} style={{ width: "100%", height: 132, objectFit: "cover" }} />
</Pressable>
```

### A stretch of text

```tsx
<Pressable onPress={read}>A whole paragraph can be the region.</Pressable>
```

### The role it reads as

```tsx
{
  /* Not this: a region asked to read as an on/off control. A pressable has no chosen state —
     a mode that stays on is a Toggle, and a setting is a Switch. */
}
<Pressable accessibilityLabel="Extract text from images">Extract text from images</Pressable>;

{
  /* This: the control that is on or off, and its name. */
}
<Switch
  accessibilityLabel="Extract text from images"
  checked={on()}
  onCheckedChange={(checked) => on.set(checked)}
/>;
```

### Press scale

```tsx
<Pressable scale={0.8} hitSlop={30} accessibilityLabel="Tiny dot" onPress={tap} />
<Pressable scale={1} onPress={open}>
  A row that stays put
</Pressable>
```

## API

Every prop of [`nsh/base` Button](https://nsh.dev/elements/button) passes through (`onPress`, `disabled`, `role`, `hitSlop`, `accessibilityLabel`, `accessibilityHint`, …). `style`, `hoverStyle`, `activeStyle` and `focusVisibleStyle` go over the look's. `scale` is the sink of a press.

| Part        | Props                                | Description                                                                       |
| ----------- | ------------------------------------ | --------------------------------------------------------------------------------- |
| `Pressable` | `children` (`string \| JSX.Element`) | One look — the hover, the sink and the ring — and its appearance is its content's |

### Pressable

<!-- api:Pressable -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |
| `scale`    | `number`                | `0.98`  |

<!-- /api -->

A string child is the region's text and, unless `accessibilityLabel` says otherwise, its name for
screen readers; children drawn as given give it no name, so one that draws no text needs
`accessibilityLabel`. `role` says what it is — `"button"` unless it says otherwise, `"link"`,
`"tab"` — and React Native's `accessibilityRole` is not it; a pressable's state is `disabled`,
which screen readers read, not `accessibilityState`, and it has no chosen state of its own;
`accessibilityHint` says what a press does, after the name. An icon with no text is an [`IconButton`](/components/button#icon-button),
where the label is required. A pressable is not an on/off control — `role="switch"` does not make
one a switch and it has no `checked` — so a setting is a [`Switch`](/components/switch), whose
children are its label, so a tap anywhere on the row toggles it, or a `Field` with the switch at the
end. Its look is the theme's control corner, hover fill, press sink and focus ring, and `class`,
`classList` and `style` go over them. `scale` is how far a press sinks it — 0.98 by default,
nothing at 1, and nothing at all under reduced motion or in a theme whose press is 1.
