---
title: Toast
description: A raised banner with a title, optional description, action and close.
component: true
demo: toast
---

## Installation

```npm
npx shadcn-nsh@latest add toast
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Toast } from "shadcn-nsh/toast";
```

## Usage

```tsx
import { toast, Toaster } from "@/components/ui/toast";
```

```tsx
<Toaster />;

toast("Copied", { description: "The link is on the clipboard." });
```

A toast arrives over the page and leaves on its own; an [Alert](/docs/components/alert) stays in the
layout.

## Composition

Use the following composition to build a `Toast`:

```text
Toast
└── ToastAction
```

## Examples

### Action

```tsx
toast("Deleted", {
  description: "Undo to restore.",
  action: { label: "Undo", onClick: () => {} },
});
```

### Action button

```tsx
<Toast>
  <Text>Deleted</Text>
  <ToastAction label="Undo" onPress={undo} />
</Toast>
```

### From code

```tsx
const id = toast.loading("Uploading…", {
  description: "0 of 3",
  progress: 0,
  duration: Infinity,
});
toast.update(id, {
  progress: 1,
  type: "success",
  title: "Uploaded",
  description: "3 of 3",
  duration: 4000,
});
toast.dismiss(id);
```

## API

Every prop of [`nsh/base` Toast](https://nsh.dev/elements/toast) passes through. `style` goes over
the banner's own look. `Toaster` sits at the foot of the window, above the home indicator and the
software keyboard; `position="top"` puts it at the top, below the safe area, clear of a tab bar. A toast's text is read when it appears; `toast.update` announces the new text
when it changes. The same `id` replaces the toast that held it, while `toast.update` changes one
where it is, so a loading note becomes its result without a second entrance; a finite `duration` in
an update starts a new wait.

| Part            | Props                                                                                     | Description                                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `Toast`         | `title`, `description`, `children`, and every `nsh/base` Toast prop                       | A raised banner; without children it draws `title` and `description`                                           |
| `ToastAction`   | `label`, `onPress`, `testID`                                                              | The action button inside a `Toast` of your own, sized by the toast                                             |
| `toast`         | `(title, options?)` → `string`                                                            | Shows one and returns its id. `success`, `error`, `warning`, `info`, `loading` set `type`                      |
| `options`       | `id`, `description`, `duration`, `type`, `action`, `closeButton`, `progress`, `onDismiss` | `duration` defaults to 4000; `Infinity` stays. `progress` runs 0 to 1. `closeButton: true` is labelled "Close" |
| `toast.update`  | `(id, change) → boolean`                                                                  | Changes a toast in place. `null` clears `description`, `action` or `progress`                                  |
| `toast.dismiss` | `(id?)`                                                                                   | Closes one toast, or every toast when `id` is omitted                                                          |
| `Toaster`       | `position`                                                                                | The stack at the foot of the window, or at its top with `position="top"`. Mount it once                        |
| `onToastEvent`  | `(listener: (event: ToastEvent) => void) => () => void`                                   | Hears every push, present, end, removal and expand; returns the unsubscribe                                    |

### Toast

<!-- api:Toast -->

| Prop          | Type          | Default |
| ------------- | ------------- | ------- |
| `title`       | `string`      |         |
| `description` | `string`      |         |
| `children`    | `JSX.Element` |         |

<!-- /api -->

Without `children`, `Toast` draws `title` and `description`; with them, the children are drawn as
given.

### ToastAction

<!-- api:ToastAction -->

| Prop      | Type         | Default |
| --------- | ------------ | ------- |
| `label`   | `string`     |         |
| `onPress` | `() => void` |         |
| `testID`  | `string`     |         |

<!-- /api -->

The action button of a `Toast` you draw yourself; through `toast`, `action` draws it for you.
`onDismiss` hears the action's `label` when that action closed the toast, and `null` otherwise. It
is the theme's primary `Button` — the `default` step with a pointer and the small one on a touch
screen, with 10 points at its sides rather than the button's 12, so the toast stays one compact row.
