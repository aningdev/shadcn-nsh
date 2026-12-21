---
title: Label
description: The visible name of a control, beside it or over a group of them.
related: [input, input-group, field]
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

Inside a form, [`FieldLabel`](/components/field) is the same line with its field's spacing and errors.

## Examples

### Disabled

```tsx
<Checkbox disabled accessibilityLabel="Weekly digest" />
<Label disabled>Weekly digest</Label>
```

### Beside a choice

```tsx
<View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
  <Checkbox accessibilityLabel="Accept terms and conditions" />
  <Label>Accept terms and conditions</Label>
</View>
```

```tsx
<Checkbox id="terms" checked={terms()} onChange={({ checked }) => terms.set(checked)} />
<Label htmlFor="terms">Accept terms and conditions</Label>
```

### Over a group

```tsx
<View style={{ gap: 10 }}>
  <Label>Notify me about</Label>
  <Checkbox accessibilityLabel="Comments">Comments on my posts</Checkbox>
  <Checkbox accessibilityLabel="Mentions">Mentions of my name</Checkbox>
</View>
```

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

The line is a row 8 points apart, its text 14 points with a pointer and 15 on a touch screen,
medium, in the theme's text colour.

Give the control an `id` and the label an `htmlFor`: a press activates that control, and the label's text names it for a screen reader unless the control sets `accessibilityLabel`.

Only a string child is a name: an icon or a note says nothing to a reader, and a control with
content of its own keeps the label the app gives it.

Set `disabled` where the control's own is set — the label does not press it then, and it dims to half; a disabled [`Field`](/components/field) dims it too.
