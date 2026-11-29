---
title: OTP Input
description: One-time code cells that lift out of sunk wells as digits fill in.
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

```tsx
import { OtpInput } from "@/components/ui/otp-input";
```

```tsx
<OtpInput length={6} value={code()} onChange={({ value }) => code.set(value)} />
```

Give the code field an `id` so a [Label](/docs/components/label) with `htmlFor` or a `FieldLabel`
can focus it on press.

## Examples

### Tone

```tsx
<OtpInput length={1} value="7" tone="neutral" />
<OtpInput length={1} value="7" tone="accent" />
<OtpInput length={1} value="7" tone="info" />
<OtpInput length={1} value="7" tone="warn" />
<OtpInput length={1} value="7" tone="destructive" />
<OtpInput length={1} value="7" tone="up" />
<OtpInput length={1} value="7" tone="down" />
```

### Verdict

A verdict tints every cell of the whole code.

```tsx
<OtpInput length={6} value="123456" tone="up" />
<OtpInput length={6} value="000000" tone="destructive" />
```

### A verdict that changes

```tsx
<OtpInput length={6} tone={() => verdict()} />
```

## API

Every prop of [`nsh/base` OtpInput](https://nsh.dev/elements/otp-input) passes through. Cell and caret props go over the look's.

| Part       | Props                                                                                                                     | Description                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `OtpInput` | `id`: `string`, `cells` (`string`, default `otpCells`), `tone` (`Tone \| (() => Tone \| undefined)`), `reject` (`number`) | Cell and caret props go over the look's. `reject` shakes the cells each time it becomes a new number; less motion plays nothing |

### OtpInput

<!-- api:OtpInput -->

| Prop      | Type                      | Default    |
| --------- | ------------------------- | ---------- |
| `id`      | `string`                  |            |
| `cells`   | `string`                  | `otpCells` |
| `invalid` | `boolean`                 | `false`    |
| `tone`    | `Live<Tone \| undefined>` |            |
| `reject`  | `number`                  |            |

<!-- /api -->
