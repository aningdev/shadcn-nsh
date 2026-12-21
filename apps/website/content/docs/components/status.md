---
title: Status
description: A dot and label for quiet state in rows or headers.
related: [badge, marker]
component: true
demo: status
---

## Installation

```npm
npx shadcn-nsh@latest add status
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Status } from "shadcn-nsh/status";
```

## Usage

A status is the quietest of the three: a dot and a word that sit in a row or a header. A short label
that must stand out takes a [Badge](/components/badge); a line in a conversation that is not a
message takes a [Marker](/components/marker).

```tsx
import { Status } from "@/components/ui/status";
```

```tsx
<Status label="Online" tone="success" />
```

## Examples

### Tone

```tsx
<Status label="Idle" tone="neutral" />
<Status label="Syncing" tone="primary" />
<Status label="Update available" tone="info" />
<Status label="Degraded" tone="warning" />
<Status label="Offline" tone="destructive" />
<Status label="Online" tone="success" />
```

## API

No `nsh/base` counterpart: a gallery atom. Every view prop passes through.

| Part     | Props                                                             | Description                                                                                                                           |
| -------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `Status` | `label`, `tone`, `role` (default `"status"`), and every view prop | A dot and a word, 6 points apart; a tone that matters tints both, neutral stays quiet, and screen readers hear it as a status update. |

### Status

<!-- api:Status -->

| Prop         | Type         | Default |
| ------------ | ------------ | ------- |
| `label`      | `string`     |         |
| `tone`       | `Live<Tone>` |         |
| `dotClass`   | `string`     |         |
| `labelClass` | `string`     |         |

<!-- /api -->

`class` restyles the word's ink and type, `dotClass` the dot and `labelClass` the word alone, after
the look's; `style` wins over both. The terminal draws the word without the dot. `role` defaults to
`"status"` so a changed label is announced; pass another `AccessibilityRole` or `null` to override it.
