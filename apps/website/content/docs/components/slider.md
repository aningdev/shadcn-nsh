---
title: Slider
description: A sunk track, citrus fill, and round thumb with a focus ring.
related: [label, number-input]
component: true
demo: slider
---

## Installation

```npm
npx shadcn-nsh@latest add slider
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Slider } from "shadcn-nsh/slider";
```

## Usage

A slider picks a number by dragging along a track; a [NumberInput](/components/number-input)
takes an exact one. Give it an `id` so a [Label](/components/label) with `htmlFor` or a
`FieldLabel` focuses it on press.

```tsx
import { Slider, SliderValue } from "@/components/ui/slider";
```

```tsx
<Slider value={volume()} onValueChange={(value) => volume.set(value as number)}>
  <SliderValue format={(value) => `${value}%`} />
</Slider>
```

## Examples

### Disabled

```tsx
<Slider value={72} disabled accessibilityLabel="Locked intensity">
  <SliderValue format={(value) => `${value}%`} />
</Slider>
```

### The value column

```tsx
<Slider value={strength()} onValueChange={(value) => strength.set(value as number)}>
  <SliderValue format={(value) => `${value}%`} />
</Slider>
```

```tsx
<Slider value={volume()} onValueChange={(value) => volume.set(value as number)}>
  <SliderValue class="w-[56px]" style={{ color: colors.mutedForeground }} />
</Slider>
```

### A range

```tsx
<Slider
  value={price()}
  min={0}
  max={1000}
  step={10}
  onValueChange={(value) => price.set(value as [number, number])}
  startAccessibilityLabel="Minimum price"
  accessibilityLabel="Maximum price"
/>
```

### Vertical

```tsx
const at = (db + 12) / 24;

<Slider
  axis="vertical"
  min={-12}
  max={12}
  value={db}
  onValueChange={(value) => db.set(value as number)}
  rangeStyle={sliderFill(Math.max(0.5, at), Math.min(0.5, at), true)}
>
  <SliderValue format={(value) => `${value > 0 ? "+" : ""}${value}`} />
</Slider>;
```

## API

`Slider` is [`nsh/base` Slider](https://nsh.dev/elements/slider) on the theme's slider recipe, with `sliderFill` for a run of your own. Every base prop besides `onChange` and `onChangeEnd` passes through, and the look's classes and styles are defaults the caller can override.

| Part           | Props                                                                                                                                                                     | Description                                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Slider`       | `id`: `string`, `axis`, `onValueChange(value, details)`, `onValueCommit(value, details)`, and every `nsh/base` Slider prop (`value`, `min`, `max`, `step`, `disabled`, …) | The track, the thumb and the fill; `onValueChange` reports a drag, `onValueCommit` its end, each with `details.reason`                                    |
| `SliderValue`  | `format`, `class`, `style`                                                                                                                                                | The value beside a horizontal track, or above a vertical one: the number, a formatter, or a restyled column                                               |
| `sliderFill()` | `from`, `to`, `vertical`                                                                                                                                                  | The primary run between `from` and `to` when `from` is past the track's start. A `from` of 0 or less leaves placement to nsh, so a thumb can drag the run |

### Slider

<!-- api:Slider -->

| Prop            | Type                                             | Default |
| --------------- | ------------------------------------------------ | ------- |
| `id`            | `string`                                         |         |
| `value`         | `Value \| null`                                  |         |
| `defaultValue`  | `Value`                                          |         |
| `onValueChange` | `(value: Value, details: ChangeDetails) => void` |         |
| `onValueCommit` | `(value: Value, details: ChangeDetails) => void` |         |

<!-- /api -->

The thumb carries `data-dragging` from a press on it or on the track to the release, so
`thumbClass="data-dragging:…"` styles a drag, and `renderThumb` draws inside a `group`
(`group-data-dragging:…`). Where `nsh/mobile` haptics are available, a user change plays the
platform's selection feedback per step (or once on release when `step={0}`), and reaching the
minimum or maximum plays a light impact; a value the app sets never does. A disabled slider takes no pointer,
keyboard or screen reader change — the parts' `disabled:` styles follow it and screen readers say
the thumbs are dimmed — while its value column keeps reading what the app holds. A vertical track is
128 points long, 144 on a touch screen, whatever the theme.

### SliderValue

`format` prints each number, and a range's two ends join with an en dash. It reads the value from
its `Slider`, so it follows an uncontrolled slider as the user drags. A horizontal column is 42
points wide and right aligned; a vertical one is only as wide as its digits and sits centered over
the track.

### sliderFill()

`sliderFill(from, to, vertical)` paints the run between two fractions of the track, whichever end is
named first. A `from` of 0 or less leaves placement to `nsh/base`, which runs from the minimum to the
thumb.
