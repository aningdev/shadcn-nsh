---
title: SystemDateTimePicker
description: The platform's date and time picker on iOS and Android, this library's date picker and time field elsewhere.
component: true
demo: system-date-time-picker
---

## Installation

Adding it copies the component and a `lib/ui/nsh-system-controls.tsx` stand-in into the app, adds `nsh-system-controls` (`"targets": ["ios", "android"]`) into `nsh.json`, and aliases `nsh-system-controls` to that stand-in for macOS, Windows, Linux and the web so desktop, web and headless tests do not compile Rust; mobile builds link the native crate (`nsh-system-controls`).

```npm
npx shadcn-nsh@latest add system-date-time-picker
```

As a TSX module, added once per app — nothing is copied into it, and nothing is added to `nsh.json` either, because the module cannot draw the platform's control:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { SystemDateTimePicker } from "shadcn-nsh/system-date-time-picker";
```

`shadcn-nsh` does not export `SystemDateTimePicker`, and will not: a TSX install carries no `nshm`, so the platform's control is not in the build for it to draw. Copy the file in with the CLI, or use [`DatePicker`](/docs/components/date-picker) and [`TimeField`](/docs/components/time-field).

## Usage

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

Which control is drawn is decided once, when the module is first read: `platform.os` is `ios` or `android` and `nsh-system-controls` draws the platform's picker; on macOS, Windows, Linux and the web it is `null` and the library's controls are drawn instead.

One string carries the value whatever the mode and the platform: `"2026-11-17"` for a day, `"09:30"` for a time of day, `"2026-11-17T09:30"` for both. It is wall-clock — no time zone — and it is the form `DatePicker` and `TimeField` already write, so an app's state never changes shape with the platform.

## Examples

### A day

`mode="date"` picks a day. The drawn picker is a trigger with a calendar in a popup; the platform's is a compact picker on the row.

```tsx
<SystemDateTimePicker
  mode="date"
  value={due()}
  accessibilityLabel="Due date"
  onValueChange={(value) => due.set(value)}
/>
```

### A time

`mode="time"` picks a time of day, and the drawn picker is a `TimeField` with a segment per part.

```tsx
<SystemDateTimePicker
  mode="time"
  value={start()}
  accessibilityLabel="Start time"
  onValueChange={(value) => start.set(value)}
/>
```

### Both, and a range

`mode="dateTime"` picks both, and `min` and `max` are the range in the same form. The platform's picker steps the minutes by `minuteInterval`; the drawn picker keeps full precision, so an app that needs the step rejects a value off it itself.

```tsx
<SystemDateTimePicker
  mode="dateTime"
  value={booked()}
  min="2026-11-01T00:00"
  max="2026-12-31T23:59"
  minuteInterval={15}
  accessibilityLabel="Booking"
  onValueChange={(value) => booked.set(value)}
/>
```

### Disabled, and empty

`null` is no value: the platform's picker then shows the present day and time, and the drawn one its placeholder. A disabled picker cannot be opened.

```tsx
<SystemDateTimePicker mode="date" value={due()} disabled accessibilityLabel="Locked" />
<SystemDateTimePicker mode="date" value={null} onValueChange={(value) => due.set(value)} />
```

## API

| Part                   | Props                                                                                                                          | Description                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `SystemDateTimePicker` | `mode`, `value`, `onValueChange`, `min`, `max`, `minuteInterval`, `disabled`, `accessibilityLabel`, `class`, `style`, `testID` | A day, a time of day, or both, as one string: the platform's picker on iOS and Android, this library's elsewhere |

`mode`, `value`, `onValueChange`, `min`, `max`, `disabled` and `accessibilityLabel` mean the same thing wherever the picker comes from. `minuteInterval` (1 to 30, a divisor of 60) reaches the platform's picker only, and only steps the minutes it offers — it never rules a value out. Everything that places and draws the popup — `side`, `align`, `sideOffset`, `collisionPadding`, `numberOfMonths`, `firstDayOfWeek`, `hourCycle`, `cleanable`, `presets`, `popupStyle` — belongs to the drawn picker and is not part of this component's props; a screen that needs one uses `DatePicker` itself.

### SystemDateTimePicker

<!-- api:SystemDateTimePicker -->

| Prop                 | Type                                              | Default  |
| -------------------- | ------------------------------------------------- | -------- |
| `mode`               | `SystemDateTimePickerMode`                        | `"date"` |
| `value`              | `string \| null`                                  |          |
| `onValueChange`      | `(value: string, details: ChangeDetails) => void` |          |
| `min`                | `string \| null`                                  |          |
| `max`                | `string \| null`                                  |          |
| `minuteInterval`     | `number`                                          |          |
| `disabled`           | `boolean`                                         |          |
| `accessibilityLabel` | `string \| null`                                  |          |
| `class`              | `string`                                          |          |
| `style`              | `StyleProp<ViewStyle>`                            |          |
| `testID`             | `string`                                          |          |

<!-- /api -->

### What the platform's picker is

`nsh-system-controls`' `DateTimePicker` is a compact `UIDatePicker` on iOS and a set of fields that open the platform's dialogs on Android. Its values are wall-clock strings, as here. On Android `minuteInterval` snaps the value after a pick rather than filtering the dialog, and a `min` or `max` bounds the picker.

### What the drawn picker is

Everywhere else, `mode="time"` is a [`TimeField`](/docs/components/time-field) and `mode="date"` or `mode="dateTime"` is a [`DatePicker`](/docs/components/date-picker) whose trigger shows the value and whose popup holds the calendar — and, for `dateTime`, a time row. `min` and `max` become the calendar's `disabledMatcher`, so the days outside the range cannot be picked.
