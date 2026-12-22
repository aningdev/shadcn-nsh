---
title: OTP Input
description: One-time code cells that lift out of sunk wells as digits fill in.
related: [input, label]
component: true
demo: otp-input
---

## Installation

```npm
npx shadcn-nsh@latest add otp-input
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { OtpInput } from "shadcn-nsh/otp-input";
```

## Usage

A one-time code's cells, for a code the app checks once it is complete; a plain
[`Input`](/components/input) takes text of any length.

```tsx
import { OtpInput } from "@/components/ui/otp-input";
```

```tsx
<OtpInput maxLength={6} value={code()} onValueChange={(value) => code.set(value)} />
```

Give the code field an `id` so a [Label](/components/label) with `htmlFor` or a `FieldLabel`
can focus it on press.

## Examples

### Tone

```tsx
<OtpInput maxLength={1} value="7" tone="neutral" />
<OtpInput maxLength={1} value="7" tone="primary" />
<OtpInput maxLength={1} value="7" tone="info" />
<OtpInput maxLength={1} value="7" tone="warning" />
<OtpInput maxLength={1} value="7" tone="destructive" />
<OtpInput maxLength={1} value="7" tone="success" />
<OtpInput maxLength={1} value="7" tone="destructive" />
```

### Size

Cells grow one even step at a time, taller and wider than a field of the same step: `sm` 32×40,
`md` 36×44, `lg` 40×48 with a pointer (digits 16 / 18 / 20 pt); on touch 40×48, 44×52,
48×56 (digits 18 / 20 / 22 pt). The terminal keeps its single cell.

```tsx
<OtpInput size="sm" maxLength={6} />
<OtpInput size="md" maxLength={6} />
<OtpInput size="lg" maxLength={6} />
```

### Verdict

```tsx
<OtpInput maxLength={6} value="123456" tone="success" />
<OtpInput maxLength={6} value="000000" tone="destructive" />
```

### A verdict that changes

```tsx
<OtpInput maxLength={6} tone={() => verdict()} />
```

### Letters and digits

```tsx
<OtpInput
  maxLength={6}
  validationType="alphanumeric"
  value={code()}
  onValueChange={(value) => code.set(value)}
/>
```

## API

Every prop of [`nsh/base` OtpInput](https://nsh.dev/elements/otp-input) passes through; the cell and
caret props go over the look's. `validationType` is `"numeric"` (digits only) by default, or
`"alphanumeric"`, which upper-cases letters and drops what is neither a letter nor a digit — a
full-width character typed through an East Asian input method lands as its ASCII letter.

| Part       | Props                                                                                                                 | Description                                                                                                                     |
| ---------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `OtpInput` | `maxLength`, `id`, `cells` (default `otpCells`), `invalid`, `tone` (`Tone`, or a function of it), `reject` (`number`) | Cell and caret props go over the look's. `reject` shakes the cells each time it becomes a new number; less motion plays nothing |

### OtpInput

<!-- api:OtpInput -->

| Prop            | Type                                              | Default     |
| --------------- | ------------------------------------------------- | ----------- |
| `maxLength`     | `number`                                          |             |
| `onValueChange` | `(value: string, details: ChangeDetails) => void` |             |
| `id`            | `string`                                          |             |
| `cells`         | `string`                                          | `otpCells`  |
| `size`          | `FieldSize`                                       | `"md"`      |
| `variant`       | `FieldVariant`                                    | `"default"` |
| `invalid`       | `boolean`                                         | `false`     |
| `tone`          | `Live<Tone \| undefined>`                         |             |
| `reject`        | `number`                                          |             |

<!-- /api -->

`tone` tints every cell of the code; `reject` shakes them each time it becomes a new number, and
plays nothing under reduced motion.
