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

| Part       | Props                                                      | Description         |
| ---------- | ---------------------------------------------------------- | ------------------- |
| `Kbd`      | `children`: `string \| JSX.Element`; every `nsh` View prop | A key of a shortcut |
| `KbdGroup` | every `nsh` View prop                                      | Keys side by side   |

### Kbd

<!-- api:Kbd -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on both parts (`style`, `accessibilityLabel`, …); `style` goes over the look's.

A key's name is a string; anything else, an icon, is drawn as given.

A cap stands one line high — 20 points with a pointer, one Cell row in a terminal — and at least
20 points wide, with the theme's control corners, a hairline edge and the muted fill; its name is
12 points, medium, in the muted ink, and a group puts keys 4 points apart. A terminal draws no
cap: the key is its name in the monospaced face, with no fill and no edge.

A cap is a view, not a span of a paragraph: in running text a `Text` and a `KbdGroup` sit in a
wrapping row.
