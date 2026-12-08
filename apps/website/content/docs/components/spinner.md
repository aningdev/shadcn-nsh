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

```tsx
import { Spinner } from "@/components/ui/spinner";
```

```tsx
<Spinner size="default" tint={colors.brand} />
```

## Examples

### Size

`size` is the theme's icon tier, so the ring follows the pointer: 12, 16 and 20 points with a
pointer, 16, 20 and 24 on a touch screen. `diameter` takes an exact size in points where the scale's
does not fit.

```tsx
<Spinner size="sm" tint={colors.mutedForeground} />
<Spinner size="default" tint={colors.brand} />
<Spinner size="lg" tint={colors.brand} />
<Spinner diameter={14} tint={colors.mutedForeground} />
```

### In a button

`Button`'s `pending` state draws the ring before the label and blocks a second press.

```tsx
<Button pending={saving()} onPress={save}>
  Save
</Button>
```

The ring's stroke and both of its colors are classes, so an app's `class` restyles them, over the `tint` (`<Spinner tint={colors.brand} class="border-t-destructive" />`); the diameter and the turn stay styles.

## API

A ring with its top arc in `tint`, turning once every 800 ms; its stroke is an eighth of its diameter, at least 1.5 points.
Whether a groove shows behind the arc is the theme's `spinner` recipe: the rest of the ring is `tint` at
`trackOpacity` where the theme states a value, and there is no ring at `0`.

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
