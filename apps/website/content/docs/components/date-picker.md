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
<DatePicker value={value} onValueChange={(value) => setValue(value)}>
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
<DatePicker value={range} onValueChange={(value) => setRange(value)}>
  <DatePickerTrigger />
  <DatePickerContent range />
</DatePicker>
```

`onValueChangeStart` reports the start while the end is still to pick (`[start, null]`), and
`onValueChange`
reports only a complete range. A start the app does not set as `value` goes when the popup
closes: the trigger is back to the last complete range, and the next open starts a new one. An
app that shows the start as it is picked writes it as the value; when the popup closes on that
half, `onValueChange` reports the last complete range, so the app's state returns to a complete
range. Both carry `reason: "none"` in `details`: `nsh/base` reports no reason for a pick.

```tsx
<DatePicker
  value={range}
  onValueChange={(value) => setRange(value)}
  onValueChangeStart={({ value }) => setPending(value)}
>
  <DatePickerTrigger>{pendingLabel() ?? "Pick a stay"}</DatePickerTrigger>
  <DatePickerContent range />
</DatePicker>
```

### The time of day

```tsx
<DatePickerContent timePrecision="minute" />
```

### Presets

A preset's `description` is a second, quieter line inside its button: the dates a label stands
for. The button grows by it; a preset without one keeps the control row's height. It is the app's
text to spell, in its own locale:

```tsx
const dates = (from: string, to: string) => {
  const format = new Intl.DateTimeFormat(locale(), { month: "short", day: "numeric" });
  return `${format.format(new Date(from))} – ${format.format(new Date(to))}`;
};

<DatePickerContent
  presets={[
    { label: "Today", value: today, description: dates(today, today) },
    { label: "Last 7 days", value: lastWeek, description: dates(lastWeek, today) },
  ]}
/>;
```

### A header and a footer

`header` is the app's content above the presets and the calendar, `footer` below the time: typed
start and end fields, Cancel and Apply. An app that closes from its footer controls `open`, keeps
the popup open on a pick (`onOpenChange` with the reason `select`) and closes it on Apply.

```tsx
const open = signal(false);

<DatePicker
  open={open()}
  onOpenChange={(next) => open.set(next)}
  value={range}
  onValueChange={(value) => setRange(value)}
>
  <DatePickerTrigger />
  <DatePickerContent
    range
    header={<StayFields />}
    footer={
      <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 8 }}>
        <Button variant="ghost" onPress={() => open.set(false)}>
          Cancel
        </Button>
        <Button onPress={() => open.set(false)}>Apply</Button>
      </View>
    }
  />
</DatePicker>;
```

### Two months

```tsx
<DatePickerContent numberOfMonths={2} />
```

### Clearable, and a placeholder

Without a value the trigger shows `placeholder` (default `ui.datePicker.placeholder`, "Pick a date…" in English) muted.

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

| Part                | Props                                                                                                                                                                            | Description                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `DatePicker`        | `value` / `defaultValue`, `open` / `defaultOpen`, `disabled`, `cleanable`, `placeholder`, `onValueChange`, `onValueChangeStart`, `onOpenChange`, `onOpen`, `onClose`, `onCancel` | Open state and the value                                   |
| `DatePickerTrigger` | `children` (default the value), `muted`, `invalid`, `clearSpace`, `class`, `classList`, `style`, `testID`, `accessibilityLabel`                                                  | A `DateTrigger`, the pressed field that opens the calendar |
| `DatePickerContent` | `range`, `timePrecision`, `presets`, `header` / `footer`, `numberOfMonths`, `firstDayOfWeek`, …                                                                                  | The calendar in the popup                                  |

### DatePicker

<!-- api:DatePicker -->

| Prop                 | Type                                                                          | Default |
| -------------------- | ----------------------------------------------------------------------------- | ------- |
| `value`              | `DatePickerValue`                                                             |         |
| `defaultValue`       | `DatePickerValue`                                                             |         |
| `open`               | `boolean \| null`                                                             |         |
| `defaultOpen`        | `boolean`                                                                     |         |
| `disabled`           | `boolean`                                                                     |         |
| `cleanable`          | `boolean`                                                                     |         |
| `placeholder`        | `string`                                                                      |         |
| `children`           | `JSX.Element`                                                                 |         |
| `onValueChange`      | `(value: DatePickerValue, details: ChangeDetails) => void`                    |         |
| `onValueChangeStart` | `(value: DatePickerValue, details: ChangeDetails) => void`                    |         |
| `onOpenChange`       | `(open: boolean, details: ChangeDetails<DatePickerOpenChangeReason>) => void` |         |
| `onOpen`             | `() => void`                                                                  |         |
| `onClose`            | `() => void`                                                                  |         |
| `onCancel`           | `() => void`                                                                  |         |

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
