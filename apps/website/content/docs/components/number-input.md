---
title: Number Input
description: A sunk number field with − / + or stacked chevron steppers.
related: [input, label]
component: true
demo: number-input
---

## Installation

```npm
npx shadcn-nsh@latest add number-input
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { NumberInput } from "shadcn-nsh/number-input";
```

## Usage

A number field with − / + steppers, for a value the user nudges as much as types; a plain
[`Input`](/components/input) takes text the app parses.

```tsx
import { NumberInput } from "@/components/ui/number-input";
```

```tsx
<NumberInput value={n()} onValueChange={(value) => n.set(value)} min={0} max={10} />
```

Give the number field an `id` so a [Label](/components/label) with `htmlFor` or a `FieldLabel`
can focus it on press.

## Examples

### Variant

```tsx
<NumberInput steps="split" value={n()} onValueChange={(value) => n.set(value)} />
<NumberInput steps="pair" value={n()} onValueChange={(value) => n.set(value)} />
```

### Disabled

```tsx
<NumberInput value={n()} onValueChange={(value) => n.set(value)} disabled />
```

## API

Every prop of [`nsh/base` NumberInput](https://nsh.dev/elements/number-input) passes through. `class`, `inputStyle` and the step props go over the look's.

| Part          | Props                                                                        | Description                                                            |
| ------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `NumberInput` | `id`, `steps` (`"split" \| "pair"`, default `"pair"`), `invalid`, `readOnly` | A number field; `steps` puts the − and + at the end, or on either side |

### NumberInput

<!-- api:NumberInput -->

| Prop            | Type                                                      | Default     |
| --------------- | --------------------------------------------------------- | ----------- |
| `onValueChange` | `(value: number \| null, details: ChangeDetails) => void` |             |
| `readOnly`      | `boolean`                                                 |             |
| `id`            | `string`                                                  |             |
| `steps`         | `"split" \| "pair"`                                       | `"pair"`    |
| `invalid`       | `boolean`                                                 | `false`     |
| `size`          | `FieldSize`                                               | `"md"`      |
| `variant`       | `FieldVariant`                                            | `"default"` |

<!-- /api -->

Changing `steps` rebuilds the field, so its text and focus start over. The field draws its own
glyphs with the caret in them, so its digits change in place; `Roll` (`@/lib/ui/motion`) is the
figure beside it — it shows its first value without rolling, rolls over the theme's fast motion,
and swaps in place under reduced motion.
