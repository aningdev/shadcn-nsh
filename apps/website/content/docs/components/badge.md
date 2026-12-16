---
title: Badge
description: A small capsule label in a neutral, toned, or outline style.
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

A Badge is a capsule that stands out beside what it labels. Quiet state in a row or header takes a [Status](/docs/components/status); a line in a conversation that is not a message takes a [Marker](/docs/components/marker).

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

Gallery atom: no `nsh/base` counterpart. The children are the label.

| Part    | Props                                                                                                                                                                                                    | Description                                                  |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `Badge` | `children` (a string, required); `tone`: `Tone \| (() => Tone)` (default `"neutral"`); `variant`: `BadgeVariant` (default `"default"`); `size`: `BadgeSize` (default `"default"`); every `nsh` view prop | A small capsule label in a neutral, toned, or outline style. |

### Badge

<!-- api:Badge -->

| Prop       | Type                        | Default     |
| ---------- | --------------------------- | ----------- |
| `children` | `string`                    |             |
| `tone`     | `Live<Tone>`                |             |
| `variant`  | `"default" \| "outline"`    | `"default"` |
| `size`     | `"sm" \| "default" \| "lg"` | `"default"` |

<!-- /api -->

`tone` accepts one of the theme's tones; a function is read where the badge is drawn, so a value the app changes follows. `default` fills the capsule with the tone's tint, `outline` draws its edge in the tone's color instead. `sm` is 18 points tall, `default` 20 and `lg` 22 (the default-to-sm step continued); the label follows the system text size up to the cap. The capsule's fill, edge, corner and ink are classes, so an app's `class` restyles them (`<Badge class="bg-destructive" />`) and `style` wins over both; the view props land on the capsule itself, so `accessibilityLabel` names the badge without a wrapper.
