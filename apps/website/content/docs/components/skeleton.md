---
title: Skeleton
description: The shape of content that is still coming.
component: true
demo: skeleton
---

## Installation

```npm
npx shadcn-nsh@latest add skeleton
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Skeleton } from "shadcn-nsh/skeleton";
```

## Usage

A skeleton is the shape of content that is still coming; a [Spinner](/docs/components/spinner)
stands in where the shape is not known. It has no variant or size: the box is the caller's `style`.

```tsx
import { Skeleton } from "@/components/ui/skeleton";
```

```tsx
<Skeleton style={{ width: 250, height: 14 }} />
```

## Examples

### A line, an avatar

```tsx
<Skeleton style={{ width: 250, height: 14 }} />
<Skeleton style={{ width: 48, height: 48, borderRadius: 24 }} />
```

### A block of content

```tsx
<View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
  <Skeleton style={{ width: 48, height: 48, borderRadius: 24 }} />
  <View style={{ gap: 8 }}>
    <Skeleton style={{ width: 250, height: 14 }} />
    <Skeleton style={{ width: 200, height: 14 }} />
  </View>
</View>
```

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through (`style`,
`accessibilityLabel`, …); `style` goes over the look's.

| Part       | Props       | Description                                                           |
| ---------- | ----------- | --------------------------------------------------------------------- |
| `Skeleton` | `ViewProps` | The block; its box, corners and breathing are the look's and `style`. |

### Skeleton

It has one look — the theme's accent fill at the theme's control corners — and draws no text and takes no presses. It breathes unless the user asks for less motion, and a terminal draws it still. `class` restyles the fill and corners; the breathing stays a style.
