---
title: Toast
description: A raised surface of parts — title, description, icon, progress, action and close — and a toaster that queues them.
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

A toast arrives over the page and leaves on its own; an [Alert](/components/alert) stays in the
layout. `Toast` is the item itself, drawn from parts, so a raised note of your own is the same
surface the toaster raises:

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

`ToastIcon` and `ToastTitle`/`ToastDescription` take the icon column and the text column of the
toast's grid, so the parts stack without the app laying them out. `ToastIcon` follows the toast's
`type` — the app never draws the glyph, the tint or the spinner.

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

Every prop of [`nsh/base` Toast](https://nsh.dev/elements/toast) passes through. `style` goes over
the surface's own look.

`Toaster` mounts the stack once per queue: `side` is the window's edge (`start` or `end`, default
`end`) and `align` the stack's place along the opposite edge — by default `end` in a window 700
points wide or more and `center` in a narrower one, so bottom-right in a wide window and
bottom-centre on a phone — and it sits above the home indicator and the software keyboard. An
explicit `align` always wins. `side="start"` shows the toasts at the top, below the safe area, for
an app with a tab bar or another bar at the foot of the window. `maxVisible` (default 3) is how many
show at once, `duration` (default 4000) how long one stays when the toast names no duration of its
own.

A toast raised beyond `maxVisible` waits outside `nsh/base`'s manager, with its time stopped, and
enters when a slot frees, its wait starting then — it is not a toast that arrived and expired
unseen. A new toast enters with a short fade and 8pt rise, and leaves through the theme's exit
transition; reduced motion makes both instant. `createToaster()` returns `{ toast, toaster }` with a queue of its own, so a second
`<Toaster />` in an app shows only what its own `toast` raised; the module's `toast` and `Toaster`
are the default instance of it.

`onDismiss` hears why a toast went — `timeout`, `close-press`, `swipe`, `escape`, `action` (with
`actionLabel`) or `imperative` (`toast.dismiss`). It is a report, not a veto: `nsh/base` has closed
the toast by then and cannot be asked to keep it, so there is no `cancel()` and no way to hold a
toast open from `onDismiss`.

A toast's text is read when it appears; `toast.update` announces the new text when it changes. The
same `id` replaces the toast that held it, while `toast.update` changes one where it is, so a
loading note becomes its result without a second entrance; a finite `duration` in an update starts
a new wait. `role` follows the toast's type: an `error` is an `alert`, while other toasts default
to `"status"`; an explicit `role` wins.

Where `nsh/mobile` haptics are available, raising a `success` or `error` toast plays the platform's
notification haptic; `warning`, `info`, `loading` and updates stay silent.

Each stack is a notifications region, labelled "Notifications" for screen readers. A toast's
auto-dismiss timer pauses while keyboard focus is inside it and resumes when focus leaves.
Swiping follows the stack's side: a toast at the start (top) swipes up to dismiss, one at the end
(bottom) swipes down, and a swipe the other way is ignored.

| Part               | Props                                                                                     | Description                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `Toast`            | `type`, `role`, `children`, and every `nsh/base` Toast prop                               | The item: draws the surface, the icon column and the grid its parts sit in; `role` defaults to `"alert"` for `error` and `"status"` otherwise |
| `ToastIcon`        | —                                                                                         | The mark of the toast's `type`: a glyph in its colour, a spinner while loading; no `type`, no mark                                            |
| `ToastTitle`       | `children`                                                                                | The title line, in the toast's ink                                                                                                            |
| `ToastDescription` | `children`                                                                                | The body line under the title                                                                                                                 |
| `ToastProgress`    | `progress`                                                                                | The bar under the text, 0 to 1, in the type's colour                                                                                          |
| `ToastAction`      | `label`, `onPress`, `testID`                                                              | The action button inside a `Toast` of your own, sized by the toast                                                                            |
| `ToastClose`       | `label`                                                                                   | The close button; labelled "Close" when the toast's `closeButton` sets no `label`                                                             |
| `toast`            | `(title, options?)` → `string`                                                            | Shows one and returns its id. `success`, `error`, `warning`, `info`, `loading` set `type`                                                     |
| `options`          | `id`, `description`, `duration`, `type`, `action`, `closeButton`, `progress`, `onDismiss` | `duration` defaults to the toaster's. `progress` runs 0 to 1. `closeButton: {}` is labelled "Close"                                           |
| `toast.update`     | `(id, change) → boolean`                                                                  | Changes a toast in place. `null` clears `description`, `action` or `progress`                                                                 |
| `toast.dismiss`    | `(id?)`                                                                                   | Closes one toast, or every toast of its queue when `id` is omitted                                                                            |
| `Toaster`          | `side`, `align`, `maxVisible`, `duration`, `class`, `style`                               | The stack at the foot of the window. Mount it once                                                                                            |
| `createToaster`    | `(props?) → { toast, toaster }`                                                           | A queue of its own and the `Toaster` that shows it                                                                                            |
| `onToastEvent`     | `(listener: (event: ToastEvent) => void) => () => void`                                   | Hears every push, present, end, removal and expand; returns the unsubscribe                                                                   |

### Toast

<!-- api:Toast -->

| Prop       | Type                                                       | Default |
| ---------- | ---------------------------------------------------------- | ------- |
| `type`     | `"success" \| "error" \| "warning" \| "info" \| "loading"` |         |
| `children` | `JSX.Element`                                              |         |

<!-- /api -->

Without a `type` the toast keeps no icon column and its text takes the full width; with one, the
first column holds the `ToastIcon` of that type.

### ToastIcon

It takes no props: everything it draws comes from the surrounding `Toast` — `type` for the glyph
and its colour, `loading` for the spinner — so a toast's mark stays the library's, in the toaster
and in one the app composes.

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

The action button of a `Toast` you draw yourself; through `toast`, `action` draws it for you. It is
the theme's primary `Button` — the `md` step with a pointer and the small one on a touch
screen, with 10 points at its sides rather than the button's 12, so the toast stays one compact row.

### ToastClose

<!-- api:ToastClose -->

| Prop      | Type         | Default |
| --------- | ------------ | ------- |
| `label`   | `string`     |         |
| `onPress` | `() => void` |         |

<!-- /api -->

The close button of a `Toast` you draw yourself; `toast`'s `closeButton` draws it for you.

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
