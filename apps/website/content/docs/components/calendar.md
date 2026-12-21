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

A calendar picks a date, or a range of dates with `range`, from a month of days. A date in a form is
a [Date picker](/components/date-picker), which puts this calendar behind a button.

Month and weekday names come from `Intl` in the user's locale. List the languages the app offers in
`nsh.json`'s `locales` (for example
`["en-US", "zh-CN", "zh-Hant-TW", "ja-JP", "ko-KR", "de-DE", "fr-FR", "es-ES"]`, matching
`locales/ui.yml`) so the runtime carries `Intl`'s data; without them the names stay English.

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

Every prop of [`nsh/base` Calendar](https://nsh.dev/elements/calendar) passes through, `renderItem`
drawing a `CalendarItem` by default.

| Part           | Props                                                                                                       | Description                                                                                                                            |
| -------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `Calendar`     | `value`, `defaultValue`, `range`, `numberOfMonths`, `firstDayOfWeek`, `onValueChange`, `onValueChangeStart` | A month of days to pick a date or a range.                                                                                             |
| `CalendarItem` | `item` (a `CalendarEntry`), `months`, `firstDayOfWeek`                                                      | One day of the grid (a square in the theme's `choice.cell` corner; a disc where that is `"full"`); what `renderItem` draws by default. |

### Calendar

<!-- api:Calendar -->

| Prop                 | Type                                                     | Default |
| -------------------- | -------------------------------------------------------- | ------- |
| `onValueChange`      | `(value: CalendarValue, details: ChangeDetails) => void` |         |
| `onValueChangeStart` | `(value: CalendarValue, details: ChangeDetails) => void` |         |
| `defaultMonth`       | `string \| null`                                         |         |

<!-- /api -->

`value` is an ISO date, or `[start, end]` with `range`; leave it out and the calendar keeps its own,
from `defaultValue`. While a range's second end is chosen, the band previews the days from the first
to a later one under the pointer or the keyboard; a day before the first starts the range again, so
nothing is previewed there. `onValueChangeStart` reports `[start, null]` as the start is pressed;
`onValueChange` waits for the finished range. A screen that writes the start as its value keeps it
there, and one that ignores the start goes on. Both carry `details`, whose `reason` is always
`"none"`: `nsh/base` carries no reason for a pick.

### CalendarItem

<!-- api:CalendarItem -->

| Prop             | Type            | Default |
| ---------------- | --------------- | ------- |
| `item`           | `CalendarEntry` |         |
| `months`         | `number`        |         |
| `firstDayOfWeek` | `number`        |         |

<!-- /api -->

`CalendarItem` is what `renderItem` draws by default: `months` is `numberOfMonths`, and
`firstDayOfWeek` rounds a range's band at its weeks' ends.
