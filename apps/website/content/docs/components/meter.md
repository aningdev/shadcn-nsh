---
title: Meter
description: A reading on a scale of its own, its tone saying where it stands.
component: true
demo: meter
---

## Installation

```npm
npx shadcn-nsh@latest add meter
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Meter } from "shadcn-nsh/meter";
```

## Usage

```tsx
import { Meter, MeterLabel, MeterValue } from "@/components/ui/meter";
```

```tsx
<Meter value={212} max={256}>
  <MeterLabel>Photos</MeterLabel>
  <MeterValue />
</Meter>
```

A Meter shows a reading on a scale of its own — a disk's use, a battery's charge, seats taken — and
says how the reading stands: its bar and its value wear the good, fair or bad tone the thresholds
cut. `min` and `max` are the scale (0 to 100 without them), and `value` is the reading inside it. The
value is the reading as its share of that scale, said as a percentage.

For how far a task has got, use a [Progress](/docs/components/progress); a meter measures, it does
not advance.

## Composition

Use the following composition to build a `Meter` with a label and a value:

```text
Meter
├── MeterLabel
└── MeterValue
```

## Examples

### Thresholds

```tsx
{
  /* Full is the good end: below 20 is bad, 20 to 90 is fair, 90 and up is good. */
}
<Meter value={14} low={20} high={90} optimum={100}>
  <MeterLabel>Battery</MeterLabel>
  <MeterValue />
</Meter>;
```

### Optimum in the middle

```tsx
{
  /* 22° is the best temperature: too cold and too warm are both off it. */
}
<Meter value={31} min={10} max={40} low={18} high={26} optimum={22}>
  <MeterLabel>Room</MeterLabel>
  <MeterValue />
</Meter>;
```

### The reading's own text

```tsx
<Meter value={212} max={256}>
  <MeterLabel>Photos</MeterLabel>
  <MeterValue>212 GB of 256 GB</MeterValue>
</Meter>
```

### A thinner rail

```tsx
<Meter value={35} height={4}>
  <MeterLabel>Profiles</MeterLabel>
  <MeterValue />
</Meter>
```

### No label

```tsx
<Meter value={60} accessibilityLabel="Disk in use" />
```

## API

`Meter` is a [`nsh/base` Progress](https://nsh.dev/elements/progress) in the library's look with a
meter's reading and thresholds over it. NSH has no meter role: screen readers hear a progress bar,
named by `accessibilityLabel`, with the reading as its share of `min` to `max` (0 to 100). For a
reading that is not a percentage of work done, give the meter a name that says what it measures.

| Part         | Props                                                                                                                                                       | Description                                         |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `Meter`      | `value`, `min` (default 0), `max` (default 100), `low`, `high`, `optimum`, `height`, `accessibilityLabel`; every `nsh` View prop (`children` is the header) | The reading and its bar                             |
| `MeterLabel` | every `nsh` Text prop                                                                                                                                       | What is measured, at the start of the line above it |
| `MeterValue` | every `nsh` Text prop                                                                                                                                       | The reading at the end of that line                 |

### Meter

<!-- api:Meter -->

| Prop                 | Type             | Default |
| -------------------- | ---------------- | ------- |
| `value`              | `number`         |         |
| `min`                | `number`         | `0`     |
| `max`                | `number`         | `100`   |
| `low`                | `number`         |         |
| `high`               | `number`         |         |
| `optimum`            | `number`         |         |
| `height`             | `number`         |         |
| `accessibilityLabel` | `string \| null` |         |
| `children`           | `JSX.Element`    |         |

<!-- /api -->

`value` is clamped to `min` to `max`, and so is the share it fills: a reading past either end stays
at that end. `low`, `high` and `optimum` are HTML's meter thresholds, in the reading's own units,
and cut the scale into regions; where `optimum` stands decides which region is good:

- `optimum` at or below `low`: lower is better. At or below `low` is good, up to `high` is fair,
  above it bad.
- `optimum` at or above `high`: higher is better. At or above `high` is good, down to `low` is
  fair, below it bad.
- `optimum` between `low` and `high`: the best is in the middle. Inside `low` to `high` is good,
  outside it fair.

A good reading wears the success tone, a fair one the warning tone, a bad one the danger tone; the
value's text keeps the muted ink while the reading is good and takes the tone's ink otherwise. The
thresholds are left out by default, so a meter with no read of good or bad is all good.

### MeterLabel

The label takes the theme's label role in the page's ink, one line, and the room the reading
leaves; a `style` or a `class` of the app's goes over it.

### MeterValue

<!-- api:MeterValue -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

Without children, a `MeterValue` is the reading as a whole-number percentage of the scale and says
the same to screen readers. Children replace that text; the bar and what screen readers hear still
come from `value`, `min` and `max`.
