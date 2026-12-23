---
title: Shortcut Input
description: A field that records a keyboard shortcut.
related: [input, kbd, field]
component: true
demo: shortcut-input
---

## Installation

```npm
npx shadcn-nsh@latest add shortcut-input
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { ShortcutInput } from "shadcn-nsh/shortcut-input";
```

## Usage

Use a shortcut field when the app stores a keystroke the user chooses; for text whose keystrokes the app handles itself, use an [`Input`](/components/input).

```tsx
import { ShortcutInput } from "@/components/ui/shortcut-input";
```

```tsx
<ShortcutInput value={shortcut()} onValueChange={(value) => shortcut.set(value)} />
```

## Examples

### Variant

```tsx
<ShortcutInput variant="default" defaultValue="mod+k" />
<ShortcutInput variant="soft" defaultValue="mod+k" />
<ShortcutInput variant="ghost" defaultValue="mod+k" />
```

### Size

```tsx
<ShortcutInput size="sm" defaultValue="mod+k" />
<ShortcutInput size="md" defaultValue="mod+k" />
<ShortcutInput size="lg" defaultValue="mod+k" />
```

### Disabled

```tsx
<ShortcutInput disabled defaultValue="mod+k" />
```

### Conflict

The field records whatever is pressed; the app decides what is already taken. Mark the `Field` invalid and name the command that holds the keys. `keymap.label` writes a shortcut the way the platform does.

```tsx
<Field invalid={taken()}>
  <FieldLabel>Close tab</FieldLabel>
  <ShortcutInput value={closeTab()} onValueChange={(value) => closeTab.set(value)} />
  <FieldError
    errors={taken() ? [{ message: `${keymap.label(closeTab())} is also New tab` }] : undefined}
  />
</Field>
```

### Controlled

```tsx
<ShortcutInput
  value={shortcut()}
  onValueChange={(value) => {
    shortcut.set(value);
  }}
/>
```

## API

Every prop of [`nsh/base` ShortcutInput](https://nsh.dev/elements/shortcut-input) passes through; this library adds `onValueChange`, `id`, `variant`, `invalid`, `size`, and the look's `class`/`style` overrides. The value is keymap keystroke text (`"cmd+k"`, `""` for none): while the field has focus it records keys, Backspace clears it, and Escape keeps the value and leaves the field. A wrapping `Field` with `invalid` marks the field invalid and describes it with its `FieldError`.

| Part            | Props                                                                                                   | Description                               |
| --------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `ShortcutInput` | `value`, `defaultValue`, `placeholder`, `disabled`, `onValueChange`, `id`, `variant`, `invalid`, `size` | A field that records a keyboard shortcut. |

### ShortcutInput

<!-- api:ShortcutInput -->

| Prop            | Type                                              | Default     |
| --------------- | ------------------------------------------------- | ----------- |
| `onValueChange` | `(value: string, details: ChangeDetails) => void` |             |
| `id`            | `string`                                          |             |
| `variant`       | `FieldVariant`                                    | `"default"` |
| `invalid`       | `boolean`                                         | `false`     |
| `size`          | `FieldSize`                                       | `"md"`      |

<!-- /api -->
