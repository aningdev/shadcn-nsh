---
title: Kbd
description: A key of a shortcut, alone or in a group.
component: true
demo: kbd
---

## Installation

```npm
npx shadcn-nsh@latest add kbd
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Kbd } from "shadcn-nsh/kbd";
```

## Usage

```tsx
import { Kbd, KbdGroup } from "@/components/ui/kbd";
```

```tsx
<Kbd>⌘</Kbd>
```

A key of a shortcut, or `KbdGroup` for the keys of one shortcut in a row.

## Composition

Use the following composition to build a `Kbd`:

```text
Kbd

KbdGroup
├── Kbd
└── Kbd
```

## Examples

### A group of keys

```tsx
<KbdGroup>
  <Kbd>⌘</Kbd>
  <Kbd>⇧</Kbd>
  <Kbd>⌥</Kbd>
  <Kbd>⌃</Kbd>
</KbdGroup>
```

### In a sentence

```tsx
<View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
  <Text>Press</Text>
  <KbdGroup>
    <Kbd>Ctrl</Kbd>
    <Kbd>B</Kbd>
  </KbdGroup>
  <Text>to open the sidebar.</Text>
</View>
```

### Beside a button's label

```tsx
<Button variant="secondary">
  Search
  <KbdGroup>
    <Kbd>⌘</Kbd>
    <Kbd>K</Kbd>
  </KbdGroup>
</Button>
```

## API

| Part       | Props                               | Description         |
| ---------- | ----------------------------------- | ------------------- |
| `Kbd`      | `children`: `string \| JSX.Element` | A key of a shortcut |
| `KbdGroup` |                                     | Keys side by side   |

### Kbd

<!-- api:Kbd -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A key's name is a string; anything else, an icon, is drawn as given.

A cap stands one line high (20 points with a pointer) and at least 20 points wide; a group puts keys 4 points apart.

A cap is a view, not a span of a paragraph: in running text, put a `Text` and a `KbdGroup` in a wrapping row.
