---
title: Badge
description: A small capsule label in a neutral, toned, or outline style.
related: [marker, status]
component: true
demo: badge
---

## Installation

```npm
npx shadcn-nsh@latest add badge
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Badge } from "shadcn-nsh/badge";
```

## Usage

```tsx
import { Badge } from "@/components/ui/badge";
```

```tsx
<Badge tone="primary">Beta</Badge>
```

Quiet state in a row or header takes a [Status](/components/status); a line in a conversation that is not a message takes a [Marker](/components/marker).

## Examples

### Tone

```tsx
<Badge tone="neutral">Neutral</Badge>
<Badge tone="primary">Primary</Badge>
<Badge tone="info">Info</Badge>
<Badge tone="warning">Warning</Badge>
<Badge tone="success">Success</Badge>
<Badge tone="destructive">Danger</Badge>
```

### Variant

```tsx
<Badge variant="outline">Draft</Badge>
<Badge tone="destructive" variant="outline">
  Failed
</Badge>
```

### Size

```tsx
<Badge size="sm" tone="info">
  Running
</Badge>
<Badge tone="info">Running</Badge>
<Badge size="lg" tone="info">
  Running
</Badge>
```

## API

Gallery atom: no `nsh/base` counterpart.

| Part    | Props                                                                                                                                                                        | Description            |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `Badge` | `children` (a string, required); `tone`: `Tone \| (() => Tone)` (default `"neutral"`); `variant`: `BadgeVariant` (default `"default"`); `size`: `BadgeSize` (default `"md"`) | A small capsule label. |

### Badge

<!-- api:Badge -->

| Prop       | Type                     | Default     |
| ---------- | ------------------------ | ----------- |
| `children` | `string`                 |             |
| `tone`     | `Live<Tone>`             |             |
| `variant`  | `"default" \| "outline"` | `"default"` |
| `size`     | `"sm" \| "md" \| "lg"`   | `"md"`      |

<!-- /api -->

`tone` accepts one of the theme's tones; a function is read where the badge is drawn, so a value the app changes follows. `sm` is 18 points tall, `md` 20 and `lg` 22; the label follows the system text size up to the cap. The view props land on the capsule itself, so `accessibilityLabel` names the badge without a wrapper.
