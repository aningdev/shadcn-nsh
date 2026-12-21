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

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on `Alert` and `AlertDescription`, and every prop of [`nsh` Text](https://nsh.dev/elements/text) on `AlertTitle`; `style` goes over the look's on each. The notice's ground, edge and corners are classes and the note's ink rides its frame, so an app's `class` restyles them (`<Alert class="bg-destructive" />`) and an app's `text-*` restyles the note.

| Part               | Props                                                                                  | Description                                                                |
| ------------------ | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `Alert`            | `variant`: `"default" \| "destructive"` (default `"default"`), `icon`: an `IconSource` | The notice's surface: the card, a hairline edge, the icon beside the text. |
| `AlertTitle`       | —                                                                                      | The title, one line, in the notice's ink.                                  |
| `AlertDescription` | —                                                                                      | The note under the title, or beside the icon when there is no title.       |

### Alert

<!-- api:Alert -->

| Prop         | Type                         | Default     |
| ------------ | ---------------------------- | ----------- |
| `variant`    | `"default" \| "destructive"` | `"default"` |
| `icon`       | `IconSource`                 |             |
| `selectable` | `boolean`                    | `true`      |

<!-- /api -->

`icon` is drawn by the notice at 16 points in its own ink — under `variant="destructive"`, the
danger tone — in the leading column, the text a 12-point gutter beside it. Without an icon there is
no icon column and the text takes the notice's whole width. The terminal draws no icons: the notice
there is its text. An `icon` is a lucide `IconNode` or an image source, the same as an
[`Icon`](/docs/icons)'s.

`variant="destructive"` puts the title and the note in the danger tone, the note at nine tenths of
it. The parts under the root wear the variant without being told.

The notice is one selection: a drag or Select All takes its title and its note together, in the
theme's primary tint. An icon and anything else the app draws are not text, so they never join it;
`selectable={false}` leaves the texts to the platform, for a notice inside a row that is itself a
control.

`AlertDescription` is a frame, not a sentence: a string is drawn in the note's type and ink, and
anything else is laid out as given, carrying its own ink.
