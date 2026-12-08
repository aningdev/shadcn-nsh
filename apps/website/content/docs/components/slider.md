---
title: Slider
description: A sunk rail, citrus fill, and round thumb with a focus ring.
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

```tsx
import { Slider, sliderFill } from "@/components/ui/slider";
```

```tsx
<Slider
  value={volume()}
  onValueChange={(value) => volume.set(value as number)}
  rangeStyle={sliderFill(0, volume() / 100)}
/>
```

The `Slider` from this registry also takes an `id`, so a [Label](/docs/components/label) with
`htmlFor` or a `FieldLabel` can focus it on press.

Where `nsh/mobile` haptics are available, a user change plays the platform's selection feedback; a value the app sets never does.

## Examples

### Disabled

A disabled slider dims its rail and its thumb and takes neither presses nor keys: the `disabled:`
styles of the parts follow the slider, and screen readers say its thumbs are dimmed. Its value column
keeps reading whatever the app holds.

### The rail and the knob

Both come from the theme, read where the slider draws: `controls.slider` gives the groove's thickness
(`rail`) and the row that takes a press (`band`), and `controls.rail` its fill and the inset line it
hangs off (`face`, `shade`, `edge`). The thumb is `controls.slider.knob`: `size` (one number, or
`[width, height]`), `pressed`, `background`, `border`, `shadow`. WinUI's ring around an accent dot is
the shared `controls.indicator` — its `color` is the dot, and `inset` / `hover` / `pressed` the ring
that grows inside a disc that stays put. A vertical rail is 128 points long (144 on a touch screen) in
every theme.

The thumb carries `data-dragging` from a press on it or on the track to the release, so the
knob's pressed size follows the drag that moves it (`thumbClass="data-dragging:…"`), and it is a
`group` for what `renderThumb` draws in it (`group-data-dragging:…`).

### Value column

`showValue` lays the value beside a horizontal rail (a 42-point column) or above a vertical one.
`true` prints it; a function formats it, which is how a percentage or a decibel readout is read
without a label of your own. `valueClass` and `valueStyle` restyle that readout, and a child
replaces it whole and keeps that place.

```tsx
<Slider
  showValue={(value) => `${value}%`}
  value={volume()}
  onValueChange={(value) => volume.set(value as number)}
/>
```

```tsx
<Slider
  showValue
  valueClass="w-[56px]"
  valueStyle={{ color: colors.mutedForeground }}
  value={volume()}
  onValueChange={(value) => volume.set(value as number)}
/>
```

### Vertical

A fill that starts at the rail's start (`from` at or below 0) stays nsh's own run, from the
minimum to the thumb. A fill that starts later sets its own edges. Name the farther end first
when the span reaches back to the start, so a band lit from the middle still places itself at
the minimum:

```tsx
const at = (db + 12) / 24;

<Slider
  axis="vertical"
  showValue={(value) => `${value > 0 ? "+" : ""}${value}`}
  min={-12}
  max={12}
  value={db}
  rangeStyle={sliderFill(Math.max(0.5, at), Math.min(0.5, at), true)}
/>;
```

## API

`Slider` is [`nsh/base` Slider](https://nsh.dev/elements/slider) on the theme's slider recipe, with `sliderFill`: every base prop besides `onChange` and `onChangeEnd` passes through, and the look's classes and styles are defaults the caller can override.

| Part           | Props                                                                                                                                                                     | Description                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Slider`       | `id`: `string`, `axis`, `onValueChange(value, details)`, `onValueCommit(value, details)`, and every `nsh/base` Slider prop (`value`, `min`, `max`, `step`, `disabled`, …) | The rail, the thumb and the fill; `onValueChange` reports a drag, `onValueCommit` its end, each with `details.reason`                               |
| `SliderValue`  | `format`, `class`, `style`                                                                                                                                                | The value beside a horizontal rail, or above a vertical one: the number, a formatter, or a restyled column                                          |
| `sliderFill()` | `from`, `to`, `vertical`                                                                                                                                                  | The accent between `from` and `to` when `from` is past the rail's start. A `from` of 0 or less leaves placement to nsh, so a thumb can drag the run |

### Slider

<!-- api:Slider -->

| Prop            | Type                                                   | Default |
| --------------- | ------------------------------------------------------ | ------- |
| `id`            | `string`                                               |         |
| `onValueChange` | `(value: SliderValue, details: ChangeDetails) => void` |         |
| `onValueCommit` | `(value: SliderValue, details: ChangeDetails) => void` |         |

<!-- /api -->
