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

Every platform draws the control. An app that wants exactly the system's control on iOS or
Android adds [`nsh-system-controls`](https://github.com/longbridge/nsh-system-controls) itself
(`nsh add nsh-system-controls`) and picks it by platform, drawing this one elsewhere.

## API

Every prop of [`nsh/base` TimeField](https://nsh.dev/elements/time-field) passes through; `class`, `segmentClass`, `separatorStyle` and `renderSegment` go over the look's.

| Part        | Props                                                          | Description                                                                           |
| ----------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `TimeField` | `id`, `value`, `onChange`, and every `nsh/base` TimeField prop | A time of day, one segment at a time, in the input's well and the calendar's segments |

### TimeField

<!-- api:TimeField -->

| Prop | Type     | Default |
| ---- | -------- | ------- |
| `id` | `string` |         |

<!-- /api -->
