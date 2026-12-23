---
title: CollapsingHeader
description: A page's header that shrinks into a bar as the page scrolls, its picture sliding under the title.
component: true
demo: collapsing-header
---

## Installation

```npm
npx shadcn-nsh@latest add collapsing-header
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { CollapsingHeader } from "shadcn-nsh/collapsing-header";
```

## Usage

```tsx
import { createAnimatedValue } from "nsh";

import {
  CollapsingHeader,
  CollapsingHeaderBackdrop,
  CollapsingHeaderBar,
  CollapsingHeaderDescription,
  CollapsingHeaderTitle,
} from "@/components/ui/collapsing-header";
```

```tsx
const scroll = createAnimatedValue(0);

<Scroll scrollValue={scroll} style={{ flex: 1 }}>
  <CollapsingHeader scroll={scroll} expandedHeight={220} collapsedHeight={56}>
    <CollapsingHeaderBackdrop>{picture}</CollapsingHeaderBackdrop>
    <CollapsingHeaderDescription>160 entries, by week</CollapsingHeaderDescription>
    <CollapsingHeaderBar>
      <CollapsingHeaderTitle>Recent</CollapsingHeaderTitle>
    </CollapsingHeaderBar>
  </CollapsingHeader>
  {rows}
</Scroll>;
```

Expands to `expandedHeight` at the top, down to `collapsedHeight` once scrolled `expandedHeight - collapsedHeight`, and sticks there. `scroll` is the scroll view's `scrollValue`, and the header is its first child.

## Composition

Use the following composition to build a `CollapsingHeader`:

```text
CollapsingHeader
├── CollapsingHeaderBackdrop
├── CollapsingHeaderDescription
└── CollapsingHeaderBar
    └── CollapsingHeaderTitle
```

## Examples

### A week's page

```tsx
const OPEN = desktop ? 168 : 220;
const BAR = desktop ? 44 : 56;
const bar = signal(BAR);

const scroll = createAnimatedValue(0);

<Scroll scrollValue={scroll} style={{ flex: 1 }}>
  <CollapsingHeader
    scroll={scroll}
    expandedHeight={OPEN}
    collapsedHeight={BAR}
    onHeightsChange={(heights) => bar.set(heights.bar)}
  >
    <CollapsingHeaderBackdrop>
      <Each of={[1, 2, 3, 4]}>
        {(n) => <View style={ring(n())} />}
      </Each>
    </CollapsingHeaderBackdrop>
    <CollapsingHeaderDescription>18 entries, by week</CollapsingHeaderDescription>
    <CollapsingHeaderBar>
      <CollapsingHeaderTitle>Recent</CollapsingHeaderTitle>
    </CollapsingHeaderBar>
  </CollapsingHeader>
  <List
    viewport="parent"
    each={rows}
    estimatedItemSize={density.row}
    stickyHeaderIndices={weeks}
    stickyHeaderOffset={bar()}
  >
    {(row) => (row().week ? <Heading … /> : <Row … />)}
  </List>
</Scroll>;
```

### An action in the bar

```tsx
const starred = signal(false);

<CollapsingHeader scroll={scroll} expandedHeight={168} collapsedHeight={BAR}>
  <CollapsingHeaderBar>
    <CollapsingHeaderTitle>Inbox</CollapsingHeaderTitle>
    <Button
      size="sm"
      variant={starred() ? "default" : "secondary"}
      onPress={() => starred.set(!starred())}
    >
      {starred() ? "Starred" : "Star"}
    </Button>
  </CollapsingHeaderBar>
</CollapsingHeader>;
```

### A header with no picture

```tsx
<CollapsingHeader scroll={scroll} expandedHeight={96} collapsedHeight={44}>
  <CollapsingHeaderDescription>12 drafts, waiting</CollapsingHeaderDescription>
  <CollapsingHeaderBar>
    <CollapsingHeaderTitle>Drafts</CollapsingHeaderTitle>
  </CollapsingHeaderBar>
</CollapsingHeader>
```

## API

A string child of `CollapsingHeaderDescription` is drawn as its text.

| Part                          | Props                                                                                                                                                                       | Description                                                                             |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `CollapsingHeader`            | `scroll`: `AnimatedValue`; `expandedHeight`: `number`; `collapsedHeight`: `number`; `onHeightsChange`: `(heights: CollapsingHeaderHeights, details: ChangeDetails) => void` | The page header; sticks to the top of the scroll view and reports the heights it draws. |
| `CollapsingHeaderBackdrop`    | —                                                                                                                                                                           | The picture behind the header.                                                          |
| `CollapsingHeaderDescription` | `children`                                                                                                                                                                  | The line above the title.                                                               |
| `CollapsingHeaderBar`         | —                                                                                                                                                                           | The header's bottom row; holds actions beside the title.                                |
| `CollapsingHeaderTitle`       | —                                                                                                                                                                           | The page's title.                                                                       |

### CollapsingHeaderBackdrop

<!-- api:CollapsingHeaderBackdrop -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

Leave the backdrop out and the header still collapses.

### CollapsingHeaderDescription

<!-- api:CollapsingHeaderDescription -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### CollapsingHeaderBar

<!-- api:CollapsingHeaderBar -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

### CollapsingHeaderTitle

<!-- api:CollapsingHeaderTitle -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### CollapsingHeader

<!-- api:CollapsingHeader -->

| Prop              | Type                                                                 | Default |
| ----------------- | -------------------------------------------------------------------- | ------- |
| `scroll`          | `AnimatedValue`                                                      |         |
| `expandedHeight`  | `number`                                                             |         |
| `collapsedHeight` | `number`                                                             |         |
| `onHeightsChange` | `(heights: CollapsingHeaderHeights, details: ChangeDetails) => void` |         |

<!-- /api -->

`onHeightsChange` reports the heights the header draws — `open`, `bar` and the `range` it collapses over — once, when the header is made (`reason: "none"`). A list sticking its headings under the bar takes the reported `bar` for its `stickyHeaderOffset` rather than the `collapsedHeight` it passed in. Reduced motion drops the backdrop's travel and stretch.
