---
title: Time Field
description: A sunk well for a time of day, one segment at a time.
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
<TimeField value={time()} onChange={({ value }) => value && time.set(value)} />
```

## Examples

### The look alone

```tsx
import { timeFieldClass } from "@/components/ui/lib/field-look";

<TimeField class={timeFieldClass()} value={time()} />;
```

On iOS the Apple theme hands a plain `TimeField` to the system (`systemControls`, see the theme
contract): it is a compact `UIDatePicker` in time mode, with the system's wheels, motion, haptics
and VoiceOver. The value maps to and from a local `HH:mm`, `min` / `max` in `HH:mm` bound it, and
`precision="minute"` (or none) is the step it shows. With no value it shows the present time,
where the drawn field shows `defaultValue` (or `00:00`). Inside a `Field` it is disabled with the
field, and the field's `FieldLabel` names it.

It stays drawn, as it does under other themes, on macOS and on the web:

- when the field is invalid: the drawn well takes the danger tone;
- when the field does more than the system can express: `precision="second"`, an explicit
  `hourCycle`, a `value` / `defaultValue` / `min` / `max` that is not `HH:mm`, a `ref`, or any
  `class` / `style` / segment look.

The theme's field values no longer draw it: the system owns its size, colors and motion.

## API

Every prop of [`nsh/base` TimeField](https://nsh.dev/elements/time-field) passes through; `class`, `segmentClass`, `separatorStyle` and `renderSegment` go over the look's.

| Part             | Props                                                          | Description                                                                                          |
| ---------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `TimeField`      | `id`, `value`, `onChange`, and every `nsh/base` TimeField prop | A time of day, one segment at a time, in the input's well and the calendar's segments                |
| `timeFieldClass` | —                                                              | The well in `lib/field-look`, shared with `Input` so a field on a page and one in a popup read alike |

### TimeField

<!-- api:TimeField -->

| Prop | Type     | Default |
| ---- | -------- | ------- |
| `id` | `string` |         |

<!-- /api -->

Segment chrome lands with the listbox / date-picker family.
