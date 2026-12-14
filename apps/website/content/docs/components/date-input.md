---
title: Date Input
description: A date, one locale-ordered segment at a time, with an optional time to the minute.
component: true
demo: date-input
---

## Installation

```npm
npx shadcn-nsh@latest add date-input
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { DateInput } from "shadcn-nsh/date-input";
```

## Usage

A date typed one segment at a time, in the locale's order and with its separators. A segment takes
its digits and moves to the next one when complete; the arrows step it, and an empty segment leaves
the value `null`. For a calendar in a popup, use [`DatePicker`](/docs/components/date-picker); for
the time alone, [`TimeField`](/docs/components/time-field).

```tsx
import { DateInput } from "@/components/ui/date-input";
```

```tsx
<DateInput
  value={value()}
  min="2026-01-01"
  max="2026-12-31"
  onValueChange={(value) => setValue(value)}
/>
```

The value is `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` when `granularity="minute"`. `min` and `max`
mark a value outside them invalid; a wrapping [`Field`](/docs/components/field) marks the field
invalid too. Give the field an `id` so a [Label](/docs/components/label) with `htmlFor` or a
`FieldLabel` can focus it on press.

## Examples

### Disabled

```tsx
<DateInput value="2026-12-14" disabled />
```

### A day and the time

```tsx
<DateInput granularity="minute" value={moment()} onValueChange={(value) => setMoment(value)} />
```

### Outside the range

```tsx
<DateInput value={value()} min="2027-01-01" onValueChange={(value) => setValue(value)} />
```

## API

| Part        | Props                                                                                                                                           | Description                                                                                                                                |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `DateInput` | `value`, `defaultValue`, `onValueChange`, `granularity` (`"day" \| "minute"`, default `"day"`), `min`, `max`, `invalid`, `disabled`, `readOnly` | A date (and, to the minute, a time) in the locale's segments; a segment's test id adds its type (`year`, `month`, `day`, `hour`, `minute`) |

### DateInput

<!-- api:DateInput -->

| Prop                       | Type                                                                             | Default |
| -------------------------- | -------------------------------------------------------------------------------- | ------- |
| `id`                       | `string`                                                                         |         |
| `value`                    | `string \| null`                                                                 |         |
| `defaultValue`             | `string \| null`                                                                 |         |
| `onValueChange`            | `(value: string \| null, details: ChangeDetails<DateInputChangeReason>) => void` |         |
| `granularity`              | `"day" \| "minute"`                                                              | `"day"` |
| `min`                      | `string`                                                                         |         |
| `max`                      | `string`                                                                         |         |
| `invalid`                  | `boolean`                                                                        | `false` |
| `disabled`                 | `boolean`                                                                        |         |
| `readOnly`                 | `boolean`                                                                        |         |
| `ref`                      | `ViewProps["ref"]`                                                               |         |
| `class`                    | `ViewProps["class"]`                                                             |         |
| `style`                    | `ViewProps["style"]`                                                             |         |
| `hoverStyle`               | `ViewProps["hoverStyle"]`                                                        |         |
| `focusWithinStyle`         | `ViewProps["focusWithinStyle"]`                                                  |         |
| `disabledStyle`            | `ViewProps["disabledStyle"]`                                                     |         |
| `accessibilityLabel`       | `string`                                                                         |         |
| `accessibilityDescribedBy` | `ViewProps["accessibilityDescribedBy"]`                                          |         |
| `accessibilityState`       | `ViewProps["accessibilityState"]`                                                |         |
| `testID`                   | `string`                                                                         |         |
| `segmentClass`             | `string`                                                                         |         |
| `segmentStyle`             | `ViewStyle`                                                                      |         |
| `separatorClass`           | `string`                                                                         |         |
| `separatorStyle`           | `ViewProps["style"]`                                                             |         |
| `renderSegment`            | `(segment: DateFieldSegment) => JSX.Element`                                     |         |

<!-- /api -->

Each segment is a spinbutton: its own label says what it is, and the arrows step it. A segment
being typed shows the digits so far; its value is reported only when every shown segment holds
one, so a half-typed date reads `null`. `min`/`max` compare a date without a time by its date.
