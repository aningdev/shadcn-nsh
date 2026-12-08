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
<Badge tone="accent">Beta</Badge>
```

A Badge is a capsule that stands out beside what it labels. Quiet state in a row or header takes a [Status](/docs/components/status); a line in a conversation that is not a message takes a [Marker](/docs/components/marker).

## Examples

### Tone

`tone` is the theme's `Tone`; a function is read where the badge is drawn, so a value the app changes follows.

```tsx
<Badge tone="neutral">Neutral</Badge>
<Badge tone="accent">Accent</Badge>
<Badge tone="info">Info</Badge>
<Badge tone="warn">Warn</Badge>
<Badge tone="destructive">Danger</Badge>
<Badge tone="up">Up</Badge>
<Badge tone="down">Down</Badge>
```

### Variant

`default` fills the capsule with the tone's tint; `outline` draws its edge in the tone's color instead.

```tsx
<Badge variant="outline">Draft</Badge>
<Badge tone="destructive" variant="outline">
  Failed
</Badge>
```

### Size

`default` is 20 points tall; `sm` is 18, for a chip beside a smaller row — a tool card's 32 pt tile, a list's second line. The label's size and the padding follow the height.

```tsx
<Badge size="sm" tone="info">
  Running
</Badge>
<Badge tone="info">Running</Badge>
```

The capsule's fill, edge, corner and ink are classes, so an app's `class` restyles them (`<Badge class="bg-destructive" />`); `style` wins over both.

## API

Gallery atom: no `nsh/base` counterpart. The children are the label, and the variant/tone/size axes follow the library's unified component conventions.

| Part    | Props                                                                                                                                                                                                    | Description                                                  |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `Badge` | `children` (a string, required); `tone`: `Tone \| (() => Tone)` (default `"neutral"`); `variant`: `BadgeVariant` (default `"default"`); `size`: `BadgeSize` (default `"default"`); every `nsh` view prop | A small capsule label in a neutral, toned, or outline style. |

### Badge

<!-- api:Badge -->

| Prop       | Type                     | Default     |
| ---------- | ------------------------ | ----------- |
| `children` | `string`                 |             |
| `tone`     | `Live<Tone>`             |             |
| `variant`  | `"default" \| "outline"` | `"default"` |
| `size`     | `"sm" \| "default"`      | `"default"` |

<!-- /api -->

The view props (`style`, `class`, `testID`, `role`, the accessibility ones) are spread on the capsule after the badge's own, so an app can name it to a screen reader or take it out of the layout without a wrapper.

`BadgeVariant` is `"default" | "outline"`: the two the capsule's look has. `BadgeSize` is `"sm" | "default"`: 18 points tall, or 20.
