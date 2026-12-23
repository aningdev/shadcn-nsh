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

A status puts a dot and a label in a row or a header. A short label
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

| Part     | Props                                                             | Description                                                  |
| -------- | ----------------------------------------------------------------- | ------------------------------------------------------------ |
| `Status` | `label`, `tone`, `role` (default `"status"`), and every view prop | A dot and a label; screen readers hear it as a status update |

### Status

<!-- api:Status -->

| Prop         | Type         | Default |
| ------------ | ------------ | ------- |
| `label`      | `string`     |         |
| `tone`       | `Live<Tone>` |         |
| `dotClass`   | `string`     |         |
| `labelClass` | `string`     |         |

<!-- /api -->

`role` defaults to `"status"` so a changed label is announced; pass another `AccessibilityRole` or `null` to override it.
