---
title: Rating
description: A row of stars, filled up to a score — five radios, or a score shown and not taken.
related: [field]
component: true
demo: rating
---

## Installation

```npm
npx shadcn-nsh@latest add rating
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Rating } from "shadcn-nsh/rating";
```

## Usage

```tsx
import { Rating } from "@/components/ui/rating";
```

```tsx
<Rating
  accessibilityLabel="Your rating"
  value={score()}
  onValueChange={(next) => score.set(next)}
/>
```

A rating holds one score from none to `max`. `readOnly` shows a score without taking one.

The rating reports the star pressed through `onValueChange(value, details)`; leave `value` out and it keeps the score itself, from `defaultValue`. `details.reason` is `"none"` for every change, and `details.cancel()` in `onValueChange` keeps the old score; a press plays the platform's selection feedback.

The stars are radios: a screen reader hears a set of `max` radios, each named "N of max", and the set is one tab stop whose arrow keys move the score. A `readOnly` rating announces the score itself, and no star is a control. There are no half stars: the score is a whole number.

## Examples

### Tone

```tsx
<Rating accessibilityLabel="Review" defaultValue={4} tone="warning" />
<Rating accessibilityLabel="Primary" defaultValue={3} tone="primary" />
```

### Size

```tsx
<Rating accessibilityLabel="Package" defaultValue={4} size="sm" />
<Rating accessibilityLabel="Package" defaultValue={4} />
<Rating accessibilityLabel="Package, large" defaultValue={4} size="lg" />
```

### Disabled

```tsx
<Rating accessibilityLabel="Locked" defaultValue={3} disabled />
```

### Read-only

```tsx
<Rating accessibilityLabel="Average" value={4} readOnly />
```

### Max

```tsx
<Rating accessibilityLabel="Difficulty" defaultValue={2} max={3} />
```

### A press the app refuses

```tsx
<Rating
  accessibilityLabel="Kept"
  defaultValue={2}
  onValueChange={(next, details) => {
    if (next === 1) details.cancel();
  }}
/>
```

## API

Every prop of [`nsh/base` RadioGroup](https://nsh.dev/elements/radio) passes through except `axis` and `children`: the stars are always a row. Give the rating an `accessibilityLabel`, since a row of stars has no text to take a name from; there is no part to compose. Inside a [Field](/components/field) the rating takes the field's `FieldLabel`, its `description` and its `disabled`.

| Part     | Props                                                                                                                                                                                                                                                | Description                      |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `Rating` | `value`: `number \| null`, `defaultValue`: `number`, `onValueChange(value, details)`, `max`: `number`, `size` (`"sm" \| "md" \| "lg"`, default `"md"`), `tone`: `Tone` (default `"neutral"`), `readOnly`: `boolean`, `disabled`: `boolean`, `testID` | A row of stars, one as the score |

### Rating

<!-- api:Rating -->

| Prop                 | Type                                              | Default     |
| -------------------- | ------------------------------------------------- | ----------- |
| `value`              | `number \| null`                                  |             |
| `defaultValue`       | `number`                                          |             |
| `onValueChange`      | `(value: number, details: ChangeDetails) => void` |             |
| `max`                | `number`                                          | `5`         |
| `size`               | `Live<RatingSize>`                                | `"md"`      |
| `tone`               | `Live<Tone>`                                      | `"neutral"` |
| `readOnly`           | `boolean`                                         | `false`     |
| `disabled`           | `boolean`                                         | `false`     |
| `accessibilityLabel` | `string \| null`                                  |             |

<!-- /api -->

On a touch screen the hit target widens above and below the star.
