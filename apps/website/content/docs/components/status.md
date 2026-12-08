---
title: Status
description: A dot and label for quiet state in rows or headers.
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

```tsx
import { Status } from "@/components/ui/status";
```

```tsx
<Status label="Online" tone="up" />
```

Status is the quietest of the three: a dot and a word that sit in a row or header. A short label that must stand out takes a [Badge](/docs/components/badge); a line in a conversation that is not a message takes a [Marker](/docs/components/marker).

## Examples

### Tone

```tsx
<Status label="Idle" tone="neutral" />
<Status label="Syncing" tone="accent" />
<Status label="Update available" tone="info" />
<Status label="Degraded" tone="warn" />
<Status label="Offline" tone="destructive" />
<Status label="Online" tone="up" />
<Status label="Down" tone="down" />
```

The dot's fill and the word's ink are classes (a tone tints them while it matters), and `dotClass` / `labelClass` restyle each part, so `<Status label="Live" dotClass="bg-destructive" />` works; `style` wins over both.

## API

Gallery atom: no `nsh/base` counterpart.

| Part     | Props                                | Description                                                                       |
| -------- | ------------------------------------ | --------------------------------------------------------------------------------- |
| `Status` | `label`, `tone`, and every view prop | A dot and a word, 12 points; a tone that matters tints both, neutral stays quiet. |

### Status

<!-- api:Status -->

| Prop         | Type         | Default |
| ------------ | ------------ | ------- |
| `label`      | `string`     |         |
| `tone`       | `Live<Tone>` |         |
| `dotClass`   | `string`     |         |
| `labelClass` | `string`     |         |

<!-- /api -->
