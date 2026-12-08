---
title: Calendar
description: A month of days to pick a date or a range.
component: true
demo: calendar
---

## Installation

```npm
npx shadcn-nsh@latest add calendar
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Calendar } from "shadcn-nsh/calendar";
```

## Usage

```tsx
import { Calendar } from "@/components/ui/calendar";
```

```tsx
<Calendar value={value} onValueChange={(value) => setValue(value)} />
```

## Examples

### Controlled

```tsx
<Calendar value={day()} onValueChange={(value) => day.set(value)} />
```

`value` is an ISO date; with `range` it is `[start, end]`. While the second end is chosen, the band
previews the range from the first to a later day under the pointer or the keyboard; the pick
commits it. A day before the first starts the range again, so nothing is previewed there.

With a `range`, `onValueChangeStart` reports the start as it is pressed (`[start, null]`), before
the range is complete; `onValueChange` still waits for the second day. A screen that writes the
start as its value keeps it there; one that does not hear it and goes on. Both carry `details`
(`reason: "none"`: `nsh/base` carries no reason for a pick).

### Uncontrolled

Without `value` the calendar keeps its own, starting at `defaultValue`.

```tsx
<Calendar defaultValue="2026-11-11" onValueChange={(value) => save(value)} />
```

## API

Defaults from `CalendarItem`. Every prop of [`nsh/base` Calendar](https://nsh.dev/elements/calendar) passes through.

| Part           | Props                                                         | Description                                                                                                                            |
| -------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `Calendar`     | `value`, `defaultValue`, `onChange`, `onChangeStart`, `range` | A month of days to pick a date or a range.                                                                                             |
| `CalendarItem` | `item` (a `CalendarEntry`), `months`, `firstDayOfWeek`        | One day of the grid (a square in the theme's `choice.cell` corner; a disc where that is `"full"`); what `renderItem` draws by default. |

### Calendar

<!-- api:Calendar -->

| Prop                 | Type                                                     | Default |
| -------------------- | -------------------------------------------------------- | ------- |
| `onValueChange`      | `(value: CalendarValue, details: ChangeDetails) => void` |         |
| `onValueChangeStart` | `(value: CalendarValue, details: ChangeDetails) => void` |         |

<!-- /api -->

### CalendarItem

<!-- api:CalendarItem -->

| Prop             | Type            | Default |
| ---------------- | --------------- | ------- |
| `item`           | `CalendarEntry` |         |
| `months`         | `number`        |         |
| `firstDayOfWeek` | `number`        | `0`     |

<!-- /api -->
