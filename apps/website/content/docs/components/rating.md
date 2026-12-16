---
title: Rating
description: A row of stars, filled up to a score — five radios, or a score shown and not taken.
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

A rating holds one score from none to `max`, a star for each, filled up to the score and an
outline before it. `readOnly` shows a score without taking one: an average on a product page.

The rating owns the score: it reports the star pressed through `onValueChange(value, details)` and
the app tells it what to hold. Leave `value` out and the rating keeps the score itself, from
`defaultValue`. Every change is one `nsh/base` reported — a press on a star, or an arrow key of the
set — so `details.reason` is `"none"`; `details.cancel()` in `onValueChange` keeps the old score. A
press plays the platform's selection feedback.

The stars are radios: a screen reader hears a set of `max` radios, each named "N of max", and the
set is one tab stop whose arrow keys move the score. A rating that is `readOnly` is a picture of a
rating instead: it announces the score itself, and no star is a control. Where the pointer hovers,
the stars up to it fill in while it rests — the score a press would give — and the score stays what
it is. There are no half stars: the score is a whole number.

## Examples

### Tone

The filled stars take the page's ink unless `tone` names another: `primary` for the accent as ink, or
a status ink, such as `warning` for the gold stars of a review.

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

Every prop of [`nsh/base` RadioGroup](https://nsh.dev/elements/radio) passes through, its `axis`
and `children` excepted: the stars are always a row. `class`, `classList` and `style` are the set's
— in `readOnly`, the picture's. Each star is the component's, drawn from the library's `Star` glyph
and the theme's ink roles; there is no part to compose. Give the rating an `accessibilityLabel`: a
row of stars has no text to take a name from. Inside a
[Field](/docs/components/field) the rating takes the field's `FieldLabel`, its `description` and
its `disabled`.

| Part     | Props                                                                                                                                                                                                                                                          | Description                      |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `Rating` | `value`: `number \| null`, `defaultValue`: `number`, `onValueChange(value, details)`, `max`: `number`, `size` (`"sm" \| "default" \| "lg"`, default `"default"`), `tone`: `Tone` (default `"neutral"`), `readOnly`: `boolean`, `disabled`: `boolean`, `testID` | A row of stars, one as the score |

### Rating

<!-- api:Rating -->

| Prop                 | Type                                              | Default     |
| -------------------- | ------------------------------------------------- | ----------- |
| `value`              | `number \| null`                                  |             |
| `defaultValue`       | `number`                                          |             |
| `onValueChange`      | `(value: number, details: ChangeDetails) => void` |             |
| `max`                | `number`                                          | `5`         |
| `size`               | `Live<RatingSize>`                                | `"default"` |
| `tone`               | `Live<Tone>`                                      | `"neutral"` |
| `readOnly`           | `boolean`                                         | `false`     |
| `disabled`           | `boolean`                                         | `false`     |
| `accessibilityLabel` | `string \| null`                                  |             |

<!-- /api -->

The stars are the library's `Star` glyph, the score's in the theme's `foreground` (or the `tone`'s ink) and those before
it in `mutedForeground`, at `iconSize.lg` (`default`), `iconSize.md` (`sm`), or one step above `iconSize.lg` at `lg`
(scaled by the button `lg`/`default` height ratio), 4 points apart (2 at `sm`, 6 at `lg`). A star's box is the star itself, in the theme's corner so its focus ring is the theme's; on a
touch screen the theme's hit target widens it above and below. A press fades the star and plays the
theme's selection feedback. A terminal draws no icons, so there a star is its mark: `★` in the
score, `☆` before it.
