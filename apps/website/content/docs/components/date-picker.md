---
title: Date Picker
description: A calendar in a popup from a field trigger, on the shared listbox look.
related: [calendar]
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

The trigger writes a date in the user's short date pattern and hour cycle (`localeSettings()`'s
`shortDatePattern` and `hourCycle`), with month names in the language `t()` picks; list the
languages the app offers in `nsh.json`'s `locales` (matching `locales/ui.yml`) so the runtime
carries `Intl`'s data, or the names stay English. For the system's own date control on iOS or
Android add [`nsh-system-controls`](https://github.com/longbridge/nsh-system-controls)
(`nsh add nsh-system-controls`) and pick it by platform; an always-visible calendar is
[Calendar](/components/calendar).

## Composition

Use the following composition to build a `DatePicker`:

```text
DatePicker
├── DatePickerTrigger
└── DatePickerContent
```

## Examples

### A range

```tsx
<DatePicker value={range} onValueChange={(value) => setRange(value)}>
  <DatePickerTrigger />
  <DatePickerContent range />
</DatePicker>
```

```tsx
<DatePicker
  value={range}
  onValueChange={(value) => setRange(value)}
  onValueChangeStart={(value) => setPending(value)}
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

```tsx
const dates = (from: string, to: string) => {
  const format = new Intl.DateTimeFormat(locale(), { month: "numeric", day: "numeric" });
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

### Default month

```tsx
<DatePickerContent defaultMonth="2026-03-01" />
```

### Clearable, and a placeholder

```tsx
<DatePicker cleanable placeholder="Due date">
  <DatePickerTrigger />
  <DatePickerContent />
</DatePicker>
```

## API

| Part                | Props                                                                                                                                                                            | Description                               |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `DatePicker`        | `value` / `defaultValue`, `open` / `defaultOpen`, `disabled`, `cleanable`, `placeholder`, `onValueChange`, `onValueChangeStart`, `onOpenChange`, `onOpen`, `onClose`, `onCancel` | Open state and the value                  |
| `DatePickerTrigger` | `children` (default the value), `muted`, `invalid`, `clearSpace`, `class`, `classList`, `style`, `testID`, `accessibilityLabel`                                                  | The pressed field that opens the calendar |
| `DatePickerContent` | `range`, `timePrecision`, `presets`, `header` / `footer`, `numberOfMonths`, `firstDayOfWeek`, `presentation` (`"auto" \| "popover" \| "sheet"`), …                               | The calendar in the popup or bottom sheet |

### DatePicker

<!-- api:DatePicker -->

| Prop                 | Type                                                                               | Default |
| -------------------- | ---------------------------------------------------------------------------------- | ------- |
| `value`              | `DatePickerValue`                                                                  |         |
| `defaultValue`       | `DatePickerValue`                                                                  |         |
| `open`               | `boolean \| null`                                                                  |         |
| `defaultOpen`        | `boolean`                                                                          |         |
| `disabled`           | `boolean`                                                                          |         |
| `cleanable`          | `boolean`                                                                          |         |
| `placeholder`        | `string`                                                                           |         |
| `children`           | `JSX.Element`                                                                      |         |
| `onValueChange`      | `(value: DatePickerValue, details: ChangeDetails<DatePickerChangeReason>) => void` |         |
| `onValueChangeStart` | `(value: DatePickerValue, details: ChangeDetails) => void`                         |         |
| `onOpenChange`       | `(open: boolean, details: ChangeDetails<DatePickerOpenChangeReason>) => void`      |         |
| `onOpen`             | `() => void`                                                                       |         |
| `onClose`            | `() => void`                                                                       |         |
| `onCancel`           | `() => void`                                                                       |         |

<!-- /api -->

`onValueChangeStart` reports the start while the end is still to pick (`[start, null]`), and
`onValueChange` reports only a complete range, with `details.reason` `"itemPress"` for a pick,
`"clearPress"` for a clear, or `"rangeDiscarded"` when a half range is left at close. `details.source`
comes from the input modality; `onValueChangeStart`'s `details` carries `reason: "none"`. A start the
app does not set as `value` goes when the popup closes: the trigger shows the last complete range
and the next open starts a new one. An app that shows the start as it is picked writes that half as
`value`; closing then reports the last complete range through `onValueChange`.

### DatePickerContent

<!-- api:DatePickerContent -->

| Prop           | Type               | Default |
| -------------- | ------------------ | ------- |
| `presentation` | `MenuPresentation` |         |
| `defaultMonth` | `string \| null`   |         |
| `children`     | `JSX.Element`      |         |

<!-- /api -->

`presentation` follows Menu: `auto` opens a popup on desktops and regular-width tablets and a bottom
sheet on phones and compact windows, `popover` always opens at the trigger, and `sheet` always
opens as a bottom sheet. `range` draws both ends on the trigger; after the first pick the band
previews the range to the day under the pointer or keyboard. A preset's `description` is a second
line inside its button, read by screen readers after the label, and the button grows to fit it.
`header` is content above the presets and the calendar, `footer` below the time. An app whose footer
closes the dialog controls `open` and keeps the popup open on a pick, where `onOpenChange` reports
reason `select`.

### DatePickerTrigger

<!-- api:DatePickerTrigger -->

| Prop                 | Type                                           | Default     |
| -------------------- | ---------------------------------------------- | ----------- |
| `id`                 | `string`                                       |             |
| `children`           | `string`                                       |             |
| `muted`              | `boolean`                                      |             |
| `invalid`            | `boolean`                                      | `false`     |
| `size`               | `FieldSize`                                    | `"md"`      |
| `variant`            | `FieldVariant`                                 | `"default"` |
| `clearSpace`         | `boolean`                                      |             |
| `class`              | `string`                                       |             |
| `classList`          | `Record<string, boolean \| null \| undefined>` |             |
| `style`              | `StyleProp<ViewStyle>`                         |             |
| `testID`             | `string`                                       |             |
| `accessibilityLabel` | `string`                                       |             |

<!-- /api -->

Without a value the trigger shows `placeholder` (default `ui.datePicker.placeholder`, "Pick a date…"
in English) muted. `id` lets a `Label htmlFor` or a `FieldLabel` name the field, `testID` finds it in
UI tests, and `accessibilityLabel` names it when the content does not. `DatePickerContent` mounts
[`nsh/base` DatePicker](https://nsh.dev/elements/date-picker) and passes every base prop through
except the root's.
