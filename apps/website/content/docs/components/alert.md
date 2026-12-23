---
title: Alert
description: A notice of the whole page or form, read out when it appears.
related: [alert-dialog]
component: true
demo: alert
---

## Installation

```npm
npx shadcn-nsh@latest add alert
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Alert } from "shadcn-nsh/alert";
```

## Usage

```tsx
import { AlertCircle } from "lucide";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
```

```tsx
<Alert icon={AlertCircle}>
  <AlertTitle>Heads up</AlertTitle>
  <AlertDescription>You can add components to your app with the CLI.</AlertDescription>
</Alert>
```

An alert is a notice on the page or in a form, read out by its `role="alert"` and asking nothing: the page stays usable under it. A question that must be answered before anything else is an [AlertDialog](/components/alert-dialog).

## Composition

Use the following composition to build an `Alert`:

```text
Alert
├── AlertTitle
└── AlertDescription
```

## Examples

### Destructive

```tsx
<Alert variant="destructive" icon={AlertCircle}>
  <AlertTitle>Payment failed</AlertTitle>
  <AlertDescription>Check your billing details, then try again.</AlertDescription>
</Alert>
```

### A title and a note

```tsx
<Alert icon={CheckCircle2}>
  <AlertTitle>Changes saved</AlertTitle>
  <AlertDescription>Available to everyone on the team.</AlertDescription>
</Alert>
```

### A title and no note

```tsx
<Alert icon={CheckCircle2}>
  <AlertTitle>A title and an icon, and no note</AlertTitle>
</Alert>
```

### A note and no title

```tsx
<Alert variant="destructive" icon={AlertCircle}>
  <AlertDescription>
    The connection was lost before the reply finished. Check the network and try again.
  </AlertDescription>
</Alert>
```

### A note of the app's own

```tsx
<Alert icon={AlertCircle}>
  <AlertTitle>Three checks failed</AlertTitle>
  <AlertDescription>
    <View style={{ gap: 4 }}>
      <Text style={{ color: colors.mutedForeground }}>· The card's number is not valid</Text>
      <Text style={{ color: colors.mutedForeground }}>· The card has expired</Text>
    </View>
  </AlertDescription>
</Alert>
```

### No icon

```tsx
<Alert>
  <AlertTitle>Offline</AlertTitle>
  <AlertDescription>Changes are kept on this device.</AlertDescription>
</Alert>
```

## API

`Alert` and `AlertDescription` take every `View` prop, and `AlertTitle` every `Text` prop.

| Part               | Props                                                                                  | Description                                                          |
| ------------------ | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `Alert`            | `variant`: `"default" \| "destructive"` (default `"default"`), `icon`: an `IconSource` | The notice.                                                          |
| `AlertTitle`       | —                                                                                      | The title.                                                           |
| `AlertDescription` | —                                                                                      | The note under the title, or beside the icon when there is no title. |

### Alert

<!-- api:Alert -->

| Prop         | Type                         | Default     |
| ------------ | ---------------------------- | ----------- |
| `variant`    | `"default" \| "destructive"` | `"default"` |
| `icon`       | `IconSource`                 |             |
| `selectable` | `boolean`                    | `true`      |

<!-- /api -->

- An `icon` is a lucide `IconNode` or an image source, the same as an [`Icon`](/docs/icons)'s.
- Without an icon there is no icon column and the text takes the notice's whole width.
- The parts under the root take `variant="destructive"` without being told.
- The notice is one selection: a drag or Select All takes its title and its note together, and an icon or anything else the app draws never joins it.
- `selectable={false}` leaves the texts to the platform, for a notice inside a row that is itself a control.
- `AlertDescription` is a frame, not a sentence: a string is drawn in the note's type, and anything else is laid out as given.
