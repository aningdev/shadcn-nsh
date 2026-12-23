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

The room around the line is the caller's.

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

| Part        | Props                                                                                                          | Description             |
| ----------- | -------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `Separator` | `orientation` (`"horizontal" \| "vertical"`, default `"horizontal"`), `decorative` (`boolean`, default `true`) | A line between content. |

### Separator

<!-- api:Separator -->

| Prop          | Type                         | Default        |
| ------------- | ---------------------------- | -------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` |
| `decorative`  | `boolean`                    | `true`         |

<!-- /api -->

Set `decorative={false}` to keep the line in the accessibility tree as a `role="group"`, and give it an `accessibilityLabel`. A vertical line takes its height from the row, so the row needs a height.
