---
title: Label
description: The visible name of a control, beside it or over a group of them.
component: true
demo: label
---

## Installation

```npm
npx shadcn-nsh@latest add label
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Label } from "shadcn-nsh/label";
```

## Usage

```tsx
import { Label } from "@/components/ui/label";
```

```tsx
<Label>Accept terms and conditions</Label>
```

## Examples

### Disabled

A label beside a control that cannot be used dims to half. Set `disabled` where the control's own
`disabled` is set.

```tsx
<Checkbox disabled accessibilityLabel="Weekly digest" />
<Label disabled>Weekly digest</Label>
```

### Beside a choice

A label is a row, so an icon or a switch can sit before its text; a control beside it is the
caller's own view, a gap of the caller's `style` apart.

```tsx
<View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
  <Checkbox accessibilityLabel="Accept terms and conditions" />
  <Label>Accept terms and conditions</Label>
</View>
```

Give the control an `id` and the label an `htmlFor`: pressing the label asks that control for its
next value through its own change handler, so a disabled control still stays put.

```tsx
<Checkbox id="terms" checked={terms()} onChange={({ checked }) => terms.set(checked)} />
<Label htmlFor="terms">Accept terms and conditions</Label>
```

### Over a group

The caption of a set of choices, a column's first line.

```tsx
<View style={{ gap: 10 }}>
  <Label>Notify me about</Label>
  <Checkbox accessibilityLabel="Comments">Comments on my posts</Checkbox>
  <Checkbox accessibilityLabel="Mentions">Mentions of my name</Checkbox>
</View>
```

### Naming the control

`htmlFor` activates a control on press and names it for a screen reader: the label's text is the
control's `accessibilityLabel` unless the app gives one, so the visible name and the spoken one are
the same words, written once.

```tsx
<Checkbox id="terms" />
<Label htmlFor="terms">Accept terms and conditions</Label>
```

A control that draws its own text is already named by it; `accessibilityLabel` wins when the name
should differ. `lib/ui/as-text.tsx` compiles into the app beside it and is a different thing: a
`Label` draws type, while a control's name for screen readers is its `accessibilityLabel`, or the
text it draws — the string child `AsText` hands to a `Text`.

## API

| Part    | Props                                                                                                                                             | Description                                                |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `Label` | `disabled`: `boolean` (default `false`), `htmlFor`: `string`, `children`: `string \| JSX.Element`; every `nsh` View prop; `style` over the look's | The visible name of a control; a press activates `htmlFor` |

### Label

<!-- api:Label -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |
| `disabled` | `boolean`               | `false` |
| `htmlFor`  | `string`                |         |

<!-- /api -->

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through (`style`, `role`, …); `style` goes over the look's.

There is no other axis: the text is `controlSize.label` (14 points with a pointer, 15 on a touch
screen) and medium, in the theme's text color, a row with a gap of 8. `disabled` dims that row to
half.
