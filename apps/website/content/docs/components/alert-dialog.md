---
title: Alert Dialog
description: "A confirmation of the platform's own."
component: true
demo: alert-dialog
---

## Installation

```npm
npx shadcn-nsh@latest add alert-dialog
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { AlertDialog } from "shadcn-nsh/alert-dialog";
```

## Usage

```tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
```

```tsx
<AlertDialog onAction={({ action }) => console.log(action)}>
  <AlertDialogTrigger>Delete file</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Delete file?</AlertDialogTitle>
      <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction id="delete" role="destructive">
        Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

The box is the platform's own (`nsh/base`'s `AlertDialog.show`): UIAlertController on iOS, NSAlert
on macOS, NSH's drawing of the same box on the web, the platform dialog on Android. The parts only
fill it in — they register a title, a message and buttons — so it does not follow this library's
theme, it shows text only (no views or icons, and at most one text field), and a process has one box
at a time. Use
[`Dialog`](https://nsh.dev/elements/dialog) when the box holds the app's own content or wears the
app's look.

## Composition

Use the following composition to build an `AlertDialog`:

```text
AlertDialog
├── AlertDialogTrigger
└── AlertDialogContent
    ├── AlertDialogHeader
    │   ├── AlertDialogTitle
    │   └── AlertDialogDescription
    └── AlertDialogFooter
        ├── AlertDialogCancel
        └── AlertDialogAction
```

## Examples

### Roles

```tsx
<AlertDialogFooter>
  <AlertDialogAction id="cancel" role="cancel">
    Cancel
  </AlertDialogAction>
  <AlertDialogAction id="delete" role="destructive">
    Delete
  </AlertDialogAction>
</AlertDialogFooter>
```

### A panel instead

An alert waits for one of its actions: neither Escape nor a press outside dismisses it. A
confirmation that can be dismissed is a [Dialog](/docs/components/dialog) with
`role="alertdialog"`, or a [Sheet](/docs/components/sheet) for a panel at an edge.

### Trigger

```tsx
<AlertDialogTrigger variant="destructive">Delete file…</AlertDialogTrigger>
```

### A text field

```tsx
<AlertDialog onAction={({ action, value }) => action === "rename" && rename(value)}>
  <AlertDialogTrigger>Rename…</AlertDialogTrigger>
  <AlertDialogContent
    input={{ defaultValue: name(), placeholder: "Name", selectTextOnFocus: true }}
  >
    <AlertDialogHeader>
      <AlertDialogTitle>Rename the photo</AlertDialogTitle>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction id="rename">Rename</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

### Async action

```tsx
<AlertDialog
  onAction={async ({ action }) => {
    if (action === "delete") await remove();
  }}
>
  …
</AlertDialog>
```

An `onAction` that returns a Promise keeps the root open until it settles: a resolution closes it
with the chosen `id`, while a rejection leaves the root open and does not call `onOpenChange`. The
platform's box answers at the press and is not drawn again by the same root until it is closed and
reopened; show the error on the page yourself, as the alert has no error look.

### Controlled

```tsx
const open = signal(false);

<AlertDialog open={open()} onOpenChange={(next) => open.set(next)}>
  …
</AlertDialog>;
```

## API

`AlertDialog` owns the open state and the text its parts registered; `AlertDialogContent` calls
`nsh/base`'s `AlertDialog.show` when it opens, and reports what it resolved with. This component is
the declarative form: a flow that needs the answer as a value (a guard before a navigation, say)
calls `AlertDialog.show` from `nsh/base` directly. The box stays one while it is up: a part that
renders again with the alert still open stacks nothing.

The platform draws the box and lays it out: `AlertDialogHeader` and `AlertDialogFooter` are the
composition's groups, they draw nothing, and the buttons keep the order they are written in. An
`onAction` Promise keeps the root open until it settles: resolution closes it, rejection leaves the
root open (the platform's box having already closed is not shown again until the root is reopened).

| Part                     | Props                                                                                                                                                                | Description                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `AlertDialog`            | `open`, `defaultOpen`, `onOpenChange(open, details)`, `onAction({ action, value })`                                                                                  | The root: owns the open state and the text its parts registered.                                            |
| `AlertDialogTrigger`     | a `Button`'s props without `onPress` (`children`, `variant`, `size`, `icon`, `pending`, `disabled`, `class`, `classList`, `style`, `testID`, the accessibility ones) | The press that opens it; a string child is a `Button`, `variant` picking its look (`secondary` by default). |
| `AlertDialogContent`     | `input`                                                                                                                                                              | The parts the box shows, and the `AlertDialog.show` call when the root opens.                               |
| `AlertDialogTitle`       | `children` (a string)                                                                                                                                                | The heading.                                                                                                |
| `AlertDialogDescription` | `children` (a string)                                                                                                                                                | The message.                                                                                                |
| `AlertDialogAction`      | `id`, `role`, `children` (a string; the `id` when left out)                                                                                                          | A choice; `role` is what it means and `onAction` reports its `id`.                                          |
| `AlertDialogCancel`      | `id` (default `"cancel"`), `children`                                                                                                                                | The same button with `role="cancel"`.                                                                       |
| `AlertDialogHeader`      | `children`                                                                                                                                                           | A group that draws nothing.                                                                                 |
| `AlertDialogFooter`      | `children`                                                                                                                                                           | A group that draws nothing; the buttons keep the order they are written in.                                 |

### AlertDialog

<!-- api:AlertDialog -->

| Prop           | Type                                                                                     | Default |
| -------------- | ---------------------------------------------------------------------------------------- | ------- |
| `open`         | `boolean \| null`                                                                        |         |
| `defaultOpen`  | `boolean`                                                                                |         |
| `children`     | `JSX.Element`                                                                            |         |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<AlertDialogOpenChangeReason>) => void`           |         |
| `onAction`     | `(event: { action: string \| null; value: string \| null }) => void \| Promise<unknown>` |         |

<!-- /api -->

`onAction` reports the `id` of the button pressed, or `null` when the box closed without one, with
the field's text as `value`. `onOpenChange`'s `reason` is `"triggerPress"`, `"select"` (a button
answered) or `"dismiss"` (it closed without one: the root's `open` was set to false, or the box
went away with no button pressed).

### AlertDialogContent

<!-- api:AlertDialogContent -->

| Prop       | Type                       | Default |
| ---------- | -------------------------- | ------- |
| `input`    | `AlertDialogInput \| null` |         |
| `children` | `JSX.Element`              |         |

<!-- /api -->

It is always an alert: it waits for one of its actions, and neither Escape nor a press outside
dismisses it. `input` adds one text field — it takes `defaultValue`, `placeholder` and
`selectTextOnFocus`, which selects the starting text so typing replaces it, and `required` refuses an
empty one; Windows, Linux and the terminal show no field, so `value` is `null` there. An Android
alert takes at most three buttons, a fourth is dropped; for more, use a `Dialog`.

### AlertDialogTrigger

<!-- api:AlertDialogTrigger -->

| Prop       | Type                                  | Default |
| ---------- | ------------------------------------- | ------- |
| `size`     | `"sm" \| "default" \| "lg" \| "icon"` |         |
| `children` | `string \| JSX.Element`               |         |

<!-- /api -->

A string child is a `Button` (`variant` picks its look, `secondary` by default); anything else is
drawn as given and presses where it lies, so the button props do not reach it.

### AlertDialogAction

<!-- api:AlertDialogAction -->

| Prop       | Type              | Default |
| ---------- | ----------------- | ------- |
| `id`       | `string`          |         |
| `role`     | `AlertDialogRole` |         |
| `children` | `string`          |         |

<!-- /api -->

`role` is `"default"`, `"cancel"` or `"destructive"` — what the button means — and the platform
places and draws it by that: `cancel` on its own, `destructive` in red where the platform has red.

### AlertDialogCancel

<!-- api:AlertDialogCancel -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `id`       | `string` |         |
| `children` | `string` |         |

<!-- /api -->

The same button with `role="cancel"`, its `id` `"cancel"` unless named.

### AlertDialogTitle

<!-- api:AlertDialogTitle -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `children` | `string` |         |

<!-- /api -->

A string, shown above the message; `AlertDialogDescription` is the message beneath it.

### AlertDialogDescription

<!-- api:AlertDialogDescription -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `children` | `string` |         |

<!-- /api -->

### AlertDialogHeader

<!-- api:AlertDialogHeader -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

Draws nothing, the system's box draws the title and the message.

### AlertDialogFooter

<!-- api:AlertDialogFooter -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

The same, and the buttons keep the order they are written in.
