---
title: Toast
description: A raised surface of parts — title, description, icon, progress, action and close — and a toaster that stacks them.
related: [alert]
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

A toast arrives over the page and leaves on its own; an [Alert](/components/alert) stays in the layout. `Toast` is the item itself, drawn from parts:

```tsx
<Toast type="success">
  <ToastIcon />
  <ToastTitle>Uploaded</ToastTitle>
  <ToastDescription>3 of 3 files</ToastDescription>
  <ToastProgress progress={1} />
  <ToastAction label="View" onPress={open} />
  <ToastClose onPress={close} />
</Toast>
```

`ToastIcon` and `ToastTitle`/`ToastDescription` take the icon and text columns without the app laying them out. `ToastIcon` follows the toast's `type`; the app draws no glyph, tint or spinner.

## Composition

Use the following composition to build a `Toast`:

```text
Toast
├── ToastIcon
├── ToastTitle
├── ToastDescription
├── ToastProgress
├── ToastAction
└── ToastClose
```

## Examples

### An action

```tsx
toast("Deleted", {
  description: "Undo to restore.",
  action: { label: "Undo", onPress: undo },
});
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

### Why a toast went

```tsx
toast("Draft deleted", {
  duration: 5000,
  action: { label: "Undo", onPress: undo },
  onDismiss: (details) => {
    // "timeout", "close-press", "swipe", "escape", "action" or "imperative";
    // `actionLabel` is "Undo" when the action closed it.
    if (details.reason !== "action") forget();
  },
});
```

### A toaster of your own

```tsx
const second = createToaster({ side: "start", align: "start", maxVisible: 2 });

second.toast("On the left", { testID: "left" });
<second.toaster />;
```

## API

`Toaster` mounts the stack once per toaster above the home indicator and software keyboard; `side` is `start` or `end` (default `end`), and `align` defaults to `end` in windows 700 points wide or more and `center` otherwise. An explicit `align` wins; `side="start"` shows toasts at the top, below the safe area, for an app with a bar at the foot. `maxVisible` (default 3) is how many show at once; `duration` (default 4000) is how long one stays unless the toast names one.

A new toast always shows at once; past `maxVisible` the oldest hides with its time still running, and returns if a newer one leaves first. `createToaster()` returns `{ toast, toaster }` with toasts of its own, so a second `<Toaster />` shows only its own; the module's `toast` and `Toaster` are the default instance.

`onDismiss` reports why a toast went: `timeout`, `close-press`, `swipe`, `escape`, `action` (with `actionLabel`) or `imperative` (`toast.dismiss`). It cannot veto: `nsh/base` has closed the toast by then.

A toast's text is read when it appears, and `toast.update` announces new text. The same `id` replaces the toast; `toast.update` changes it in place, so a loading note becomes its result without a second entrance, and a finite `duration` in an update starts a new wait. `role` follows `type`: `error` is an `alert`, others default to `"status"`; an explicit `role` wins.

Where `nsh/mobile` haptics are available, a `success` or `error` toast plays the notification haptic; `warning`, `info`, `loading` and updates stay silent.

Each stack is a notifications region labelled "Notifications" for screen readers. Auto-dismiss pauses while keyboard focus is inside a toast and resumes when focus leaves. A toast at the start (top) swipes up to dismiss, one at the end (bottom) swipes down; a swipe the other way is ignored.

| Part               | Props                                                                                     | Description                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `Toast`            | `type`, `role`, `children`                                                                | The item; `role` defaults to `"alert"` for `error` and `"status"` otherwise                         |
| `ToastIcon`        | —                                                                                         | The icon for the toast's `type`, or a spinner while loading                                         |
| `ToastTitle`       | `children`                                                                                | The title line                                                                                      |
| `ToastDescription` | `children`                                                                                | The body line under the title                                                                       |
| `ToastProgress`    | `progress`                                                                                | The bar under the text, 0 to 1                                                                      |
| `ToastAction`      | `label`, `onPress`, `testID`                                                              | The action button inside a `Toast`                                                                  |
| `ToastClose`       | `label`                                                                                   | The close button; labelled "Close" when no `label` is set                                           |
| `toast`            | `(title, options?)` → `string`                                                            | Shows one and returns its id; `success`, `error`, `warning`, `info`, `loading` set `type`           |
| `options`          | `id`, `description`, `duration`, `type`, `action`, `closeButton`, `progress`, `onDismiss` | `duration` defaults to the toaster's. `progress` runs 0 to 1. `closeButton: {}` is labelled "Close" |
| `toast.update`     | `(id, change) → boolean`                                                                  | Changes a toast in place. `null` clears `description`, `action` or `progress`                       |
| `toast.dismiss`    | `(id?)`                                                                                   | Closes one toast, or every toast of its toaster when `id` is omitted                                |
| `Toaster`          | `side`, `align`, `maxVisible`, `duration`, `class`, `style`                               | The stack of toasts; mount it once                                                                  |
| `createToaster`    | `(props?) → { toast, toaster }`                                                           | A toaster of its own and the `Toaster` that shows it                                                |
| `onToastEvent`     | `(listener: (event: ToastEvent) => void) => () => void`                                   | Hears every push, present, end, removal and expand; returns the unsubscribe                         |

### Toast

<!-- api:Toast -->

| Prop       | Type                                                       | Default |
| ---------- | ---------------------------------------------------------- | ------- |
| `type`     | `"success" \| "error" \| "warning" \| "info" \| "loading"` |         |
| `children` | `JSX.Element`                                              |         |

<!-- /api -->

Without a `type` the toast has no icon column.

### ToastIcon

It takes no props; the toast's `type` and `loading` decide what it draws.

### ToastTitle

<!-- api:ToastTitle -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### ToastDescription

<!-- api:ToastDescription -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### ToastProgress

<!-- api:ToastProgress -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `progress` | `number` |         |

<!-- /api -->

The fill turns about the bar's reading start, so it fills the same way right to left.

### ToastAction

<!-- api:ToastAction -->

| Prop      | Type         | Default |
| --------- | ------------ | ------- |
| `label`   | `string`     |         |
| `onPress` | `() => void` |         |

<!-- /api -->

The action button of a hand-drawn `Toast`; `toast`'s `action` draws it for you.

### ToastClose

<!-- api:ToastClose -->

| Prop      | Type         | Default |
| --------- | ------------ | ------- |
| `label`   | `string`     |         |
| `onPress` | `() => void` |         |

<!-- /api -->

The close button of a hand-drawn `Toast`; `toast`'s `closeButton` draws it for you.

### Toaster

<!-- api:Toaster -->

| Prop         | Type                           | Default |
| ------------ | ------------------------------ | ------- |
| `side`       | `"start" \| "end"`             |         |
| `align`      | `"start" \| "center" \| "end"` |         |
| `maxVisible` | `number`                       |         |
| `duration`   | `number`                       |         |
| `class`      | `string \| null`               |         |
| `style`      | `StyleProp<ViewStyle>`         |         |

<!-- /api -->

`class` and `style` go over every toast in the stack, under the toast's own.
