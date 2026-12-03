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
toast("Copied", { description: "The link is on the clipboard." });

// Once, at the root.
<Toaster />;
```

A toast's title and description are read when it appears (`nsh/base`); when `toast.update` changes the text, the new text is announced again.

## Composition

Use the following composition to build a toast of your own:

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

`ToastAction` is the action button inside a `Toast` you draw yourself: the theme's primary button, sized by the toast — the `default` step with a pointer and the small one on a touch screen, with 10 points at its sides rather than the button's 12, so the toast stays one compact row. Through `toast`, `action` draws it for you.

```tsx
<Toast>
  <Text>Deleted</Text>
  <ToastAction label="Undo" onPress={undo} />
</Toast>
```

### From code

`toast` follows sonner. It returns an id. The same id replaces the toast that held it. `update` changes one where it is, which is how a loading note becomes its result — sonner does that by calling `toast` again with the same id, and this queue also has `toast.update` so the entrance does not restart. `progress` (0 to 1) is the bar under the text; sonner has none.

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

An action's `onClick` runs when it is pressed, and `onDismiss` hears that action's label — or `null` when the toast leaves any other way.

## API

Every prop of [`nsh/base` Toast](https://nsh.dev/elements/toast) passes through. `style` goes over the banner's own look.

| Part            | Props                                                                                     | Description                                                                            |
| --------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Toast`         | `title`, `description`, `children`, and every `nsh/base` Toast prop                       | A raised banner; without children it draws `title` and `description`                   |
| `ToastAction`   | `label`, `onPress`, `testID`                                                              | The action button inside a `Toast` of your own, sized by the toast                     |
| `toast`         | `(title, options?)` → `string`                                                            | Shows one. `success`, `error`, `warning`, `info`, `loading` set `type`                 |
| `options`       | `id`, `description`, `duration`, `type`, `action`, `closeButton`, `progress`, `onDismiss` | `duration` defaults to 4000; `Infinity` stays. `closeButton: true` is labelled "Close" |
| `toast.update`  | `(id, change) → boolean`                                                                  | Changes a toast in place. `null` clears `description`, `action` or `progress`          |
| `toast.dismiss` | `(id?)`                                                                                   | Closes one toast, or every toast when `id` is omitted                                  |
| `Toaster`       |                                                                                           | The stack at the foot of the window. Mount it once                                     |
| `onToastEvent`  | `(listener: (event: ToastEvent) => void) => () => void`                                   | Hears every push, present, end, removal and expand; returns the unsubscribe            |

The stack sits at the foot of the window, above the home indicator and above the software keyboard:
a toast that arrives while a field has the keyboard still shows, and the overlay keeps the keyboard's
room free rather than painting over it.

### Toast

<!-- api:Toast -->

| Prop          | Type          | Default |
| ------------- | ------------- | ------- |
| `title`       | `string`      |         |
| `description` | `string`      |         |
| `children`    | `JSX.Element` |         |

<!-- /api -->

Without `children`, `Toast` draws `title` and `description`. `ToastAction` is the action button a `Toast` of your own draws; through `toast`, `action` and `closeButton` add it and the close cross.

### ToastAction

<!-- api:ToastAction -->

| Prop      | Type         | Default |
| --------- | ------------ | ------- |
| `label`   | `string`     |         |
| `onPress` | `() => void` |         |
| `testID`  | `string`     |         |

<!-- /api -->
