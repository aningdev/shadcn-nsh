---
title: Skeleton
description: The shape of content that is still coming.
related: [spinner]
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

A skeleton is the shape of content that is still coming; a [Spinner](/components/spinner)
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

### While a resource loads

`nsh` already ships `<Loading>` with `resource()`; use it as the boundary and let `Skeleton` draw the fallback. Do not build a second Suspense wrapper.

```tsx
import { resource } from "nsh";

import { Skeleton } from "@/components/ui/skeleton";
import { Swap } from "@/lib/ui/motion";

const rows = resource(() => fetchRows());

<Swap
  value={rows.state() === "ready" ? "content" : "skeleton"}
  fromScale={1}
  items={{
    skeleton: <Skeleton style={{ width: 240, height: 14 }} />,
    content: <Rows rows={rows} />,
  }}
/>;
```

Use the `Loading` boundary when a subtree owns one or more resources and should stay mounted after
its first load (later refreshes keep the content shown):

```tsx
import { Loading, resource } from "nsh";

import { Skeleton } from "@/components/ui/skeleton";

const rows = resource(() => fetchRows());

<Loading fallback={<Skeleton style={{ width: 240, height: 14 }} />}>
  <Rows rows={rows} />
</Loading>;
```

`Swap` with `fromScale={1}` fades the skeleton out and the content in with opacity only, so
nothing jumps.

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through (`style`,
`accessibilityLabel`, …); `style` goes over the look's.

| Part       | Props       | Description                                                           |
| ---------- | ----------- | --------------------------------------------------------------------- |
| `Skeleton` | `ViewProps` | The block; its box, corners and breathing are the look's and `style`. |

### Skeleton

It has one look — the theme's accent fill at the theme's control corners — and draws no text and takes no presses. It breathes unless the user asks for less motion, and a terminal draws it still. `class` restyles the fill and corners; the breathing stays a style.
