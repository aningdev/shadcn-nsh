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

A password input is a field that hides what is typed in it, and the eye beside it that shows the text — the state an app would otherwise keep itself, the button it would draw, and the label it would write. It is a group's frame around the control, with a `PasswordInputToggle` in its trailing addon.

The text is `value` or `defaultValue`, as any field's, and whether it is shown is `visible` or `defaultVisible`: the field keeps it itself unless the app does.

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

`invalid` takes the frame's edge and focus ring to the danger tone while a password is not accepted; `disabled` dims the frame, takes the control's keys, and the eye's press with them.

### Shown at first

```tsx
<PasswordInput defaultVisible defaultValue="hunter2" />
```

`defaultVisible` is whether the text reads as it was typed before anyone presses the eye — what a password being chosen starts with, on a device the reader is alone with.

### A password being chosen

```tsx
<PasswordInput autoComplete="new-password" />
```

The platform's autofill is told the field holds a password the reader has, `current-password`, unless the app says it is one they are choosing: `new-password`.

### Beside a clear

```tsx
<PasswordInput autoComplete="new-password">
  <InputClear />
  <PasswordInputToggle accessibilityLabel="Show the new password" />
</PasswordInput>
```

What the app gives as children sits in the frame's trailing addon in place of the default eye: the group's parts go there as they do in an `InputGroup`, and a `PasswordInputToggle` of the app's takes its own `accessibilityLabel` without losing what it does.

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

`visible` is whether the text reads as it was typed; `onVisibleChange(visible, details)` says it is about to change, `details.reason` being `togglePress` for a press on the eye, with `details.source` from the input modality. The password input reports before it commits its own value, so `details.cancel()` keeps the old one while `visible` is not set.

## API

Every prop of the group's [`nsh/base` Input](https://nsh.dev/elements/input) — its `value`, `defaultValue` and `onValueChange` among them — passes through on a `PasswordInput`, but `masked`, which it sets from `visible`. `class`, `classList`, `style` and the frame's other style props go over the group's look; `PasswordInputToggle` takes this library's group button props.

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

`onValueChange` is the text as it changes, `details.reason` being `"inputChange"` for editing the text, with `details.source` from the input modality. `onVisibleChange` is whether the text is shown, and why it came to be: `togglePress` for a press on `PasswordInputToggle`.

The control is masked while `visible` is off — nsh's own hidden text, so a system's password manager sees a password field — and `autoComplete` defaults to `current-password`.

### PasswordInputToggle

<!-- api:PasswordInputToggle -->

| Prop                 | Type     | Default |
| -------------------- | -------- | ------- |
| `accessibilityLabel` | `string` |         |

<!-- /api -->

It is named Show password while the text is masked and Hide password while it is shown (`ui.passwordInput.show` and `ui.passwordInput.hide`), and carries the state as a pressed toggle. The eye is the action's — an eye while the text is masked, an eye with its slash while it is shown — and the press stays off the keyboard, so the keys go back to the field.
