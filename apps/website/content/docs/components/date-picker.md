---
title: Date Picker
description: A calendar in a popup from a field trigger, on the shared listbox look.
component: true
demo: date-picker
---

## Installation

```npm
npx shadcn-nsh@latest add date-picker
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { DatePicker } from "shadcn-nsh/date-picker";
```

## Usage

```tsx
import { DatePicker, DatePickerContent, DatePickerTrigger } from "@/components/ui/date-picker";
```

```tsx
<DatePicker value={value} onChange={({ value }) => setValue(value)}>
  <DatePickerTrigger />
  <DatePickerContent />
</DatePicker>
```

## Composition

Use the following composition to build a `DatePicker`:

```text
DatePicker
├── DatePickerTrigger
└── DatePickerContent
```

## Examples

### A range

`range` on the content; the trigger shows both ends. After the first pick the band previews the
range to the day under the pointer or the keyboard, as the calendar's does.

```tsx
<DatePicker value={range} onChange={({ value }) => setRange(value)}>
  <DatePickerTrigger />
  <DatePickerContent range />
</DatePicker>
```

### The time of day

```tsx
<DatePickerContent timePrecision="minute" />
```

### Presets

```tsx
<DatePickerContent
  presets={[
    { label: "Today", value: today },
    { label: "Last 7 days", value: lastWeek },
  ]}
/>
```

### Two months

```tsx
<DatePickerContent numberOfMonths={2} />
```

### Clearable, and a placeholder

Without a value the trigger shows `placeholder` (default "Pick a date") muted.

```tsx
<DatePicker cleanable placeholder="Due date">
  <DatePickerTrigger />
  <DatePickerContent />
</DatePicker>
```

Every platform draws the control. An app that wants exactly the system's control on iOS or
Android adds [`nsh-system-controls`](https://github.com/longbridge/nsh-system-controls) itself
(`nsh add nsh-system-controls`) and picks it by platform, drawing this one elsewhere.

## API

| Part                | Props                                                                                                                                                 | Description                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `DatePicker`        | `value` / `defaultValue`, `open` / `defaultOpen`, `disabled`, `cleanable`, `placeholder`, `onChange`, `onOpenChange`, `onOpen`, `onClose`, `onCancel` | Open state and the value                                   |
| `DatePickerTrigger` | `children` (default the value), `muted`, `invalid`, `clearSpace`, `class`, `classList`, `style`, `testID`, `accessibilityLabel`                       | A `DateTrigger`, the pressed field that opens the calendar |
| `DatePickerContent` | `range`, `timePrecision`, `presets`, `numberOfMonths`, `firstDayOfWeek`, …                                                                            | The calendar in the popup                                  |

### DatePicker

<!-- api:DatePicker -->

| Prop           | Type                                                                     | Default         |
| -------------- | ------------------------------------------------------------------------ | --------------- |
| `value`        | `DatePickerValue`                                                        |                 |
| `defaultValue` | `DatePickerValue`                                                        |                 |
| `open`         | `boolean \| null`                                                        |                 |
| `defaultOpen`  | `boolean`                                                                |                 |
| `disabled`     | `boolean`                                                                |                 |
| `cleanable`    | `boolean`                                                                |                 |
| `placeholder`  | `string`                                                                 | `"Pick a date"` |
| `children`     | `JSX.Element`                                                            |                 |
| `onChange`     | `(event: { value: DatePickerValue }) => void`                            |                 |
| `onOpenChange` | `(event: { open: boolean; reason: DatePickerOpenChangeReason }) => void` |                 |
| `onOpen`       | `() => void`                                                             |                 |
| `onClose`      | `() => void`                                                             |                 |
| `onCancel`     | `() => void`                                                             |                 |

<!-- /api -->

### DatePickerContent

<!-- api:DatePickerContent -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### DatePickerTrigger

<!-- api:DatePickerTrigger -->

| Prop                 | Type                                           | Default |
| -------------------- | ---------------------------------------------- | ------- |
| `id`                 | `string`                                       |         |
| `children`           | `string`                                       |         |
| `muted`              | `boolean`                                      |         |
| `invalid`            | `boolean`                                      | `false` |
| `clearSpace`         | `boolean`                                      |         |
| `class`              | `string`                                       |         |
| `classList`          | `Record<string, boolean \| null \| undefined>` |         |
| `style`              | `StyleProp<ViewStyle>`                         |         |
| `testID`             | `string`                                       |         |
| `accessibilityLabel` | `string`                                       |         |

<!-- /api -->

`id` lets a `Label htmlFor` or a `FieldLabel` name the field, `testID` finds the trigger in UI
tests, and `accessibilityLabel` names it when the content does not name the field. The root owns
the open flag and the value;
`DatePickerContent` mounts [`nsh/base` DatePicker](https://nsh.dev/elements/date-picker)
and every base prop passes through except those. The date picker's look fills the popup, the scrim, the calendar and the time's row by default.
