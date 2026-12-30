---
title: PasswordInput
description: "A text field whose text is masked, with the eye beside it that shows the text and hides it again."
component: true
demo: password-input
---

## Installation

```npm
npx shadcn-nsh@latest add password-input
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { PasswordInput } from "shadcn-nsh/password-input";
```

## Usage

```tsx
import { PasswordInput } from "@/components/ui/password-input";
```

```tsx
<PasswordInput onValueChange={(text) => setPassword(text)} />
```

A password input masks what is typed and adds a `PasswordInputToggle` eye that shows and hides it. The
field keeps its own text (`value`/`defaultValue`) and visibility (`visible`/`defaultVisible`) unless
the app controls them.

## Composition

Use the following composition to build a `PasswordInput`:

```text
PasswordInput
└── PasswordInputToggle
```

## Examples

### Invalid and disabled

```tsx
<PasswordInput defaultValue="hunter2" invalid />
```

```tsx
<PasswordInput disabled defaultValue="hunter2" />
```

`invalid` marks the field invalid; `disabled` disables the control and its eye.

### Shown at first

```tsx
<PasswordInput defaultVisible defaultValue="hunter2" />
```

`defaultVisible` starts with the text shown.

### A password being chosen

```tsx
<PasswordInput autoComplete="new-password" />
```

`autoComplete` defaults to `current-password`; set `new-password` for a password the reader is
choosing.

### Custom toggle icons

```tsx
import { Lock, LockOpen } from "lucide";

import { PasswordInput, PasswordInputToggle } from "@/components/ui/password-input";

<PasswordInput>
  <PasswordInputToggle showIcon={LockOpen} hideIcon={Lock} />
</PasswordInput>;
```

The icons describe the action. While the password is masked, the button shows `showIcon`.
Once the password is visible, it shows `hideIcon`. Each accepts a Lucide icon, an image source or a JSX element. Omit either prop to keep its default.

Pass an element directly if your icon draws or animates itself. The element controls its own size and color. Keep it decorative: the toggle handles presses and supplies the accessible name.

```tsx
<PasswordInput>
  <PasswordInputToggle showIcon={<OpenEye />} hideIcon={<ClosedEye />} />
</PasswordInput>
```

### Beside a clear

```tsx
<PasswordInput autoComplete="new-password">
  <InputClear />
  <PasswordInputToggle accessibilityLabel="Show the new password" />
</PasswordInput>
```

Children sit in the trailing addon in place of the default eye, as in an `InputGroup`. A
`PasswordInputToggle` of the app's keeps its behavior and uses its own `accessibilityLabel`.

### Controlled

```tsx
<PasswordInput
  visible={shown}
  onVisibleChange={(visible, details) => {
    setShown(visible);
    console.log(details.reason);
  }}
/>
```

`visible` is whether the text is shown. `onVisibleChange(visible, details)` fires before the value
changes, with `details.reason` `togglePress` for a press on the eye and `details.source` from the
input modality; `details.cancel()` keeps the old one while `visible` is not set.

## API

A `PasswordInput` passes through [`nsh/base` Input](https://nsh.dev/elements/input) props except
`masked`, which it sets from `visible`. `PasswordInputToggle` takes this library's group button
props.

| Part                  | Props                                                                                                           | Description                                                    |
| --------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `PasswordInput`       | `value`, `defaultValue`, `onValueChange`, `visible`, `defaultVisible`, `onVisibleChange`, `invalid`, `disabled` | A text field whose text is masked, with the eye that shows it. |
| `PasswordInputToggle` | `accessibilityLabel`                                                                                            | The eye: shows the text, and hides it again.                   |

### PasswordInput

<!-- api:PasswordInput -->

| Prop              | Type                                                                                   | Default     |
| ----------------- | -------------------------------------------------------------------------------------- | ----------- |
| `value`           | `string`                                                                               |             |
| `defaultValue`    | `string`                                                                               | `""`        |
| `onValueChange`   | `(value: string, details: ChangeDetails<InputChangeReason>) => void`                   |             |
| `visible`         | `boolean`                                                                              | `false`     |
| `defaultVisible`  | `boolean`                                                                              | `false`     |
| `onVisibleChange` | `(visible: boolean, details: ChangeDetails<PasswordInputVisibleChangeReason>) => void` |             |
| `invalid`         | `boolean`                                                                              | `false`     |
| `disabled`        | `boolean`                                                                              | `false`     |
| `size`            | `FieldSize`                                                                            | `"md"`      |
| `variant`         | `FieldVariant`                                                                         | `"default"` |
| `children`        | `JSX.Element`                                                                          |             |

<!-- /api -->

`onValueChange` is the text as it changes, `details.reason` being `"inputChange"` for editing the
text, with `details.source` from the input modality. `onVisibleChange` is whether the text is shown
and `togglePress` for a press on `PasswordInputToggle`.

The control is masked while `visible` is off — nsh's own hidden text, so a system's password manager sees a password field — and `autoComplete` defaults to `current-password`.

### PasswordInputToggle

<!-- api:PasswordInputToggle -->

| Prop                 | Type                        | Default  |
| -------------------- | --------------------------- | -------- |
| `showIcon`           | `IconSource \| JSX.Element` | `Eye`    |
| `hideIcon`           | `IconSource \| JSX.Element` | `EyeOff` |
| `accessibilityLabel` | `string`                    |          |

<!-- /api -->

It is named Show password while the text is masked and Hide password while it is shown
(`ui.passwordInput.show` and `ui.passwordInput.hide`), and carries the state as a pressed toggle.
The press stays off the keyboard, so the keys go back to the field.
