---
title: Spinner
description: "A turning ring: work going on."
component: true
demo: spinner
---

## Installation

```npm
npx shadcn-nsh@latest add spinner
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Spinner } from "shadcn-nsh/spinner";
```

## Usage

A spinner says work is going on; a [Progress](/docs/components/progress) says how much of it is
left.

```tsx
import { Spinner } from "@/components/ui/spinner";
```

```tsx
<Spinner size="default" tint={colors.primaryInk} />
```

## Examples

### Size

```tsx
<Spinner size="sm" tint={colors.mutedForeground} />
<Spinner size="default" tint={colors.primaryInk} />
<Spinner size="lg" tint={colors.primaryInk} />
<Spinner diameter={14} tint={colors.mutedForeground} />
```

### In a button

```tsx
<Button pending={saving()} onPress={save}>
  Save
</Button>
```

## API

The ring turns once every 800 ms; its stroke is an eighth of its diameter, at least 1.5 points.
`size` follows the theme's icon tier and `diameter` takes an exact size in points.

| Part      | Props                                           | Description                                                                                                                                                              |
| --------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Spinner` | `size`, `diameter`, `tint`, and every view prop | The ring: `size` the icon tier (`sm`, `default`, `lg`) or `diameter` its size in points; `tint` its arc (the rest of the ring, behind it, that color at `trackOpacity`). |

### Spinner

<!-- api:Spinner -->

| Prop       | Type                        | Default     |
| ---------- | --------------------------- | ----------- |
| `size`     | `"sm" \| "default" \| "lg"` | `"default"` |
| `diameter` | `number`                    |             |
| `tint`     | `string`                    |             |

<!-- /api -->

`class` restyles the ring's stroke and colors, over `tint`; the diameter and the turn stay styles. It stands still when the user asks for less motion. The icon tiers are 12, 16 and 20 points with a pointer and 16, 20 and 24 on a touch screen; `diameter` takes an exact size where the scale's does not fit. In a `Button`, `pending` draws the ring before the label and blocks a second press.
