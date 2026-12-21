---
title: SystemDateTimePicker
description: The platform's date and time picker on iOS and Android, this library's date picker and time field elsewhere.
related: [date-picker, time-field]
component: true
demo: system-date-time-picker
---

## Installation

Adding it copies the component and a `lib/ui/nsh-system-controls.tsx` stand-in into the app, adds `nsh-system-controls` (`"targets": ["ios", "android"]`) into `nsh.json`, and aliases `nsh-system-controls` to that stand-in for macOS, Windows, Linux and the web so desktop, web and headless tests do not compile Rust; mobile builds link the native crate (`nsh-system-controls`).

```npm
npx shadcn-nsh@latest add system-date-time-picker
```

There is no TSX-module install: `shadcn-nsh` does not export `SystemDateTimePicker`, because a TSX
install carries no `nshm` for the platform's control to draw. Copy the file in with the CLI, or use
[`DatePicker`](/components/date-picker) and [`TimeField`](/components/time-field).

## Usage

A day, a time of day, or both, from the platform's own picker on iOS and Android and this library's
controls elsewhere (a terminal on iOS or Android included), behind one set of props. One string carries the value in every mode —
`"2026-11-17"`, `"09:30"`, `"2026-11-17T09:30"` — wall-clock, and the form
[`DatePicker`](/components/date-picker) and [`TimeField`](/components/time-field) write.

```tsx
import { SystemDateTimePicker } from "@/components/ui/system-date-time-picker";
```

```tsx
<SystemDateTimePicker
  mode="dateTime"
  value={meeting()}
  onValueChange={(value) => meeting.set(value)}
/>
```

## Examples

### A day

```tsx
<SystemDateTimePicker
  mode="date"
  value={due()}
  accessibilityLabel="Due date"
  onValueChange={(value) => due.set(value)}
/>
```

### A time

```tsx
<SystemDateTimePicker
  mode="time"
  value={start()}
  accessibilityLabel="Start time"
  onValueChange={(value) => start.set(value)}
/>
```

### Both, with bounds

```tsx
<SystemDateTimePicker
  mode="dateTime"
  value={booked()}
  min="2026-11-01"
  max="2026-12-31"
  minuteInterval={15}
  accessibilityLabel="Booking"
  onValueChange={(value) => booked.set(value)}
/>
```

`min` and `max` are days: the calendar lets those through and no others. A time of day in the
value is not a bound there — the API section below says why.

### Disabled, and empty

```tsx
<SystemDateTimePicker mode="date" value={due()} disabled accessibilityLabel="Locked" />
<SystemDateTimePicker mode="date" value={null} onValueChange={(value) => due.set(value)} />
```

## API

Which control is drawn is fixed when the module is read: `platform.os` `ios` or `android` draws
`nsh-system-controls`, every other platform this library's controls. On iOS that is a compact
`UIDatePicker`; on Android, fields that open the platform's dialogs. Elsewhere `mode="time"` is a
[`TimeField`](/components/time-field), and a day or both is a
[`DatePicker`](/components/date-picker) whose popup holds the calendar and, for both, a time
row.

| Part                   | Props                                                                                                                                                                                                                                                                                                 | Description                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `SystemDateTimePicker` | `mode`, `value`, `defaultValue`, `onValueChange`, `min`, `max`, `minuteInterval`, `disabled`, `accessibilityLabel`, `class`, `style`, `testID`, plus the drawn picker's `side`, `align`, `sideOffset`, `collisionPadding`, `popupStyle`, `numberOfMonths`, `firstDayOfWeek`, `hourCycle`, `cleanable` | A day, a time of day, or both, as one string: the platform's picker on iOS and Android, this library's elsewhere |

### SystemDateTimePicker

<!-- api:SystemDateTimePicker -->

| Prop                 | Type                                                      | Default  |
| -------------------- | --------------------------------------------------------- | -------- |
| `mode`               | `SystemDateTimePickerMode`                                | `"date"` |
| `value`              | `string \| null`                                          |          |
| `defaultValue`       | `string \| null`                                          | `null`   |
| `onValueChange`      | `(value: string \| null, details: ChangeDetails) => void` |          |
| `min`                | `string \| null`                                          |          |
| `max`                | `string \| null`                                          |          |
| `minuteInterval`     | `number`                                                  |          |
| `disabled`           | `boolean`                                                 |          |
| `cleanable`          | `boolean`                                                 |          |
| `accessibilityLabel` | `string \| null`                                          |          |
| `class`              | `string`                                                  |          |
| `style`              | `StyleProp<ViewStyle>`                                    |          |
| `testID`             | `string`                                                  |          |
| `popupStyle`         | `StyleProp<ViewStyle>`                                    |          |
| `numberOfMonths`     | `number`                                                  | `1`      |
| `firstDayOfWeek`     | `number`                                                  | `0`      |
| `hourCycle`          | `HourCycle`                                               |          |

<!-- /api -->

`minuteInterval` reaches the platform's picker only, whose minutes it steps, 1 to 30 and a divisor of
60: the drawn picker keeps full precision, so a value off the step is the app's to reject, and
Android snaps the value after a pick rather than filtering. `min` and `max` take the value's own
string form and bound the days the drawn calendar offers — a calendar bounds days, not times — so an
app that must hold a time of day inside bounds checks the value it gets; the platform's picker
enforces both. `null` is no value: the platform's picker then shows the present day and time and the
drawn one its placeholder, and a disabled picker cannot be opened. `defaultValue` is where the
value starts, while `value` is not set.

The props that place and style the popup — `side`, `align`, `sideOffset`, `collisionPadding`,
`popupStyle`, `numberOfMonths`, `firstDayOfWeek`, `hourCycle`, `cleanable` — belong to the drawn
picker alone, and the platform's ignores them.
