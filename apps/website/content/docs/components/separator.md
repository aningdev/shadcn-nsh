---
title: Separator
description: A hairline across the content, or down a row.
component: true
demo: separator
---

## Installation

```npm
npx shadcn-nsh@latest add separator
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Separator } from "shadcn-nsh/separator";
```

## Usage

```tsx
import { Separator } from "@/components/ui/separator";
```

```tsx
<Separator />
```

A line between groups of content, across the container or down a row. It is the line only: the room
around it is the caller's.

## Examples

### Orientation

```tsx
<Separator orientation="horizontal" />
<View style={{ flexDirection: "row", alignItems: "center", gap: 12, height: 20 }}>
  <Text>Blog</Text>
  <Separator orientation="vertical" />
  <Text>Docs</Text>
</View>
```

### Space around it

```tsx
<Separator style={{ marginVertical: 12 }} />
```

### Decorative or not

```tsx
<Separator decorative={false} accessibilityLabel="End of the account settings" />
```

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through (`style`, `role`,
`accessibilityLabel`, …); `style` goes over the look's.

| Part        | Props                                                                                                          | Description                              |
| ----------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `Separator` | `orientation` (`"horizontal" \| "vertical"`, default `"horizontal"`), `decorative` (`boolean`, default `true`) | A hairline in the theme's divider colour |

### Separator

<!-- api:Separator -->

| Prop          | Type                         | Default        |
| ------------- | ---------------------------- | -------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` |
| `decorative`  | `boolean`                    | `true`         |

<!-- /api -->

`decorative` defaults to `true`, which hides the line from screen readers; `decorative={false}`
keeps it in the accessibility tree as a `role="group"` boundary, so give it an `accessibilityLabel`
saying what it divides. A `vertical` line is as tall as its row, so the row needs a height.

The colour is a class, so an app's `class` (`bg-muted`, `opacity-50`) restyles the line; its hairline
and stretch stay styles.
