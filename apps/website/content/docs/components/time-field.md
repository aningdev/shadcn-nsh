---
title: Time Field
description: A sunk well for a time of day, one segment at a time.
related: [system-date-time-picker]
component: true
demo: time-field
---

## Installation

```npm
npx shadcn-nsh@latest add time-field
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { TimeField } from "shadcn-nsh/time-field";
```

## Usage

```tsx
import { TimeField } from "@/components/ui/time-field";
```

```tsx
<TimeField value={time()} onValueChange={(value) => value && time.set(value)} />
```

A time of day, one segment at a time. For the platform's own picker on iOS and Android, use
[`SystemDateTimePicker`](/components/system-date-time-picker) with `mode="time"`.

## Examples

### Disabled

```tsx
<TimeField value="12:00" disabled accessibilityLabel="Disabled time" />
```

### Precision

```tsx
<TimeField value={start()} precision="minute" onValueChange={(value) => start.set(value)} />
<TimeField value={end()} precision="second" onValueChange={(value) => end.set(value)} />
```

## API

`TimeField` takes [`nsh/base` TimeField](https://nsh.dev/elements/time-field) props.

| Part        | Props                                                               | Description                          |
| ----------- | ------------------------------------------------------------------- | ------------------------------------ |
| `TimeField` | `id`, `value`, `onValueChange`, and every `nsh/base` TimeField prop | A time of day, one segment at a time |

### TimeField

<!-- api:TimeField -->

| Prop            | Type                                              | Default     |
| --------------- | ------------------------------------------------- | ----------- |
| `id`            | `string`                                          |             |
| `onValueChange` | `(value: string, details: ChangeDetails) => void` |             |
| `invalid`       | `boolean`                                         | `false`     |
| `size`          | `FieldSize`                                       | `"md"`      |
| `variant`       | `FieldVariant`                                    | `"default"` |

<!-- /api -->

Inside a `Field` it follows the field's `invalid` and `disabled`, and the field's `FieldLabel`
names it for screen readers.
