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
and VoiceOver, and none of the numbers above apply. The value maps to and from a local `HH:mm`
time and `min` / `max` bound it. Seconds, an explicit `hourCycle`, custom segments
or part-styled fields stay drawn there, as do other themes, macOS and the web; what the native
control looks like is in the theme's difference table (`packages/theme/themes/apple/README.md`).

Inside a `Field` it follows the field's `invalid` and `disabled` — an invalid field stays drawn,
its well in the danger tone — and the field's `FieldLabel` names it for screen readers.

## API

Every prop of [`nsh/base` TimeField](https://nsh.dev/elements/time-field) passes through; `class`, `segmentClass`, `separatorStyle` and `renderSegment` go over the look's.

| Part             | Props                                                    | Description                                                                                          |
| ---------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `TimeField`      | `value`, `onChange`, and every `nsh/base` TimeField prop | A time of day, one segment at a time, in the input's well and the calendar's segments                |
| `timeFieldClass` | —                                                        | The well in `lib/field-look`, shared with `Input` so a field on a page and one in a popup read alike |

Segment chrome lands with the listbox / date-picker family.
