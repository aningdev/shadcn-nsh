---
title: Calendar
description: A month of days to pick a date or a range.
related: [date-picker]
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

Picks a date, or a range with `range`; a [Date picker](/components/date-picker) puts it behind a button. List the languages the app offers in `nsh.json`'s `locales` (matching `locales/ui.yml`) so the runtime carries `Intl` data; without them month and weekday names stay English.

```tsx
import { Calendar } from "@/components/ui/calendar";
```

```tsx
<Calendar value={value} onValueChange={(value) => setValue(value)} />
```

## Examples

### Range

```tsx
<Calendar range value={range()} onValueChange={(value) => range.set(value)} />
```

### Default month

```tsx
<Calendar defaultMonth="2026-03-01" />
```

### Controlled

```tsx
<Calendar value={day()} onValueChange={(value) => day.set(value)} />
```

### Uncontrolled

```tsx
<Calendar defaultValue="2026-11-11" onValueChange={(value) => save(value)} />
```

## API

`renderItem` draws a `CalendarItem` by default.

| Part           | Props                                                                                                       | Description                                              |
| -------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `Calendar`     | `value`, `defaultValue`, `range`, `numberOfMonths`, `firstDayOfWeek`, `onValueChange`, `onValueChangeStart` | A month of days.                                         |
| `CalendarItem` | `item` (a `CalendarEntry`), `months`, `firstDayOfWeek`                                                      | One day of the grid; what `renderItem` draws by default. |

### Calendar

<!-- api:Calendar -->

| Prop                 | Type                                                     | Default |
| -------------------- | -------------------------------------------------------- | ------- |
| `onValueChange`      | `(value: CalendarValue, details: ChangeDetails) => void` |         |
| `onValueChangeStart` | `(value: CalendarValue, details: ChangeDetails) => void` |         |
| `defaultMonth`       | `string \| null`                                         |         |

<!-- /api -->

`value` is an ISO date, or `[start, end]` with `range`; leave it out and the calendar keeps its own value from `defaultValue`. While choosing a range's second end, the band previews the days from the first to a later one under the pointer or keyboard; a day before the first restarts the range and previews nothing. `onValueChangeStart` reports `[start, null]` as the start is pressed; `onValueChange` waits for the finished range. A screen that writes the start as its value keeps it there; one that ignores the start goes on. Both carry `details`, whose `reason` is always `"none"`.

### CalendarItem

<!-- api:CalendarItem -->

| Prop             | Type            | Default |
| ---------------- | --------------- | ------- |
| `item`           | `CalendarEntry` |         |
| `months`         | `number`        |         |
| `firstDayOfWeek` | `number`        |         |

<!-- /api -->

`months` is `numberOfMonths`; `firstDayOfWeek` rounds a range's band at its weeks' ends.
