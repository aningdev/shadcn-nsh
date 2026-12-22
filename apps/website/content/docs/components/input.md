---
title: Input
description: A text field — sunk, soft, ghost, multiline, masked, or invalid.
related: [input-group, label, field]
component: true
demo: input
---

## Installation

```npm
npx shadcn-nsh@latest add input
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Input } from "shadcn-nsh/input";
```

## Usage

```tsx
import { Input } from "@/components/ui/input";
```

```tsx
<Input value={name()} onValueChange={(value) => name.set(value)} />
```

A field for one line, or several with `multiline`; a frame that also holds an icon, a button or a
key hint is [`InputGroup`](/components/input-group), since a `ghost` input keeps its own focus ring. `variant="soft"` rests on the theme's faint fill with no edge, deepening under the pointer, for a sidebar search or toolbar filter. Give the
input an `id` so a [Label](/components/label) with `htmlFor` or a `FieldLabel` can focus it on
press.

`onChange` is `onValueChange(value, details)`: `value` with `onValueChange` makes a controlled
field, `defaultValue` an uncontrolled one. `details.reason` says where the change came from —
`"inputChange"` for typing or editing the text, `"clearPress"` for an
[`InputClear`](/components/input-group#clear), or `"escapeKey"` for Escape in a filled control
beside one — and `details.source` is `"keyboard"` or `"pointer"` from the input modality.

## Examples

### Variant

```tsx
<Input variant="soft" placeholder="Search" accessibilityLabel="Search" />
<Input variant="ghost" placeholder="Search" accessibilityLabel="Search" />
<Input variant="ghost" value="Untitled note" style={{ fontSize: 17, fontWeight: "600" }} />
<Input value="For comparison" accessibilityLabel="For comparison" />
```

### Invalid

```tsx
<Input invalid value={email()} accessibilityLabel="Invalid" />
```

### Read-only and disabled

```tsx
<Input value="Ada" readOnly />
<Input value="Ada" disabled />
<Input multiline readOnly value="Reviewed by the design team." accessibilityLabel="Read only" />
```

### Multiline

```tsx
<Input multiline value={notes()} onValueChange={(value) => notes.set(value)} />
<Input multiline grow value={notes()} onValueChange={(value) => notes.set(value)} />
<Input multiline submitBehavior="submit" onSubmit={() => send()} />
```

### Autofill and the Return chain

```tsx
<Input
  value={email()}
  onValueChange={(value) => email.set(value)}
  keyboardType="email-address"
  autoComplete="email"
  autoCapitalize="none"
  autoCorrect={false}
  returnKeyType="next"
  onSubmit={() => passwordInput.focus()}
/>
```

### Controlled

```tsx
<Input
  value={name()}
  onValueChange={(value) => name.set(value)}
  maxLength={20}
  returnKeyType="next"
  onSubmit={() => passwordInput.focus()}
/>
```

## API

Every prop of [`nsh/base` Input](https://nsh.dev/elements/input) passes through. `class`, `style` and `disabledStyle` go over the look's.

| Part    | Props                                                                                                                                                                                                                                                         | Description                       |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `Input` | `id`: `string`, `variant`: `"default" \| "soft" \| "ghost"` (default `"default"`), `readOnly`, `invalid`, `multiline`, `grow`: `boolean \| number`, `reject`: `number`, and every `nsh/base` Input prop; `class`, `style` and `disabledStyle` over the look's | A text field, one line or several |

### Input

<!-- api:Input -->

| Prop            | Type                                                                 | Default     |
| --------------- | -------------------------------------------------------------------- | ----------- |
| `onValueChange` | `(value: string, details: ChangeDetails<InputChangeReason>) => void` |             |
| `readOnly`      | `boolean`                                                            |             |
| `id`            | `string`                                                             |             |
| `variant`       | `FieldVariant`                                                       | `"default"` |
| `invalid`       | `boolean`                                                            | `false`     |
| `size`          | `FieldSize`                                                          | `"md"`      |
| `grow`          | `boolean \| number`                                                  |             |
| `reject`        | `number`                                                             |             |

<!-- /api -->

`soft` rests on the theme's faint fill with no resting edge, deepens the fill under the pointer,
and keeps the focus edge and ring without a focus fill. `ghost` draws no fill and no edge until the
keys are in it, keeps the text, the placeholder and the focus ring, and still dims when disabled
and shows the danger edge when invalid.

With `multiline` the content starts at the top and Return writes a line break; `grow` sizes the box from the text it reports, up to five lines unless a number caps it, and a `style` `height` wins.

`multiline` takes `invalid`, `readOnly` and `disabled` as the one-line field does, and inside a
[`Field`](/components/field) the field's own invalid and disabled join it. Return is
`submitBehavior`'s — `blurAndSubmit` on one line by default, `newline` on several — and a multiline
field that submits still takes Shift + Return for a break.

`reject` shakes the field each time it changes to a new number, for a submit the value failed; `invalid` only recolours the edge.

The software keyboard wears the theme's appearance — `ios={{ keyboardAppearance: "default" }}` goes back to the system's — and its layout and return key are the app's: pass `keyboardType` and `returnKeyType`, since `Input` never guesses one from a placeholder.
