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

The top of a page: `expandedHeight` while the page is at its top, down to `collapsedHeight` once it
has scrolled `expandedHeight - collapsedHeight`, and holding there as the header sticks. `scroll` is
the scroll view's `scrollValue`, and the header is that scroll view's first child. It all runs in
interpolated styles off that value, so the collapse costs no JS per frame.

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

`CollapsingHeader` is a [`nsh` View](https://nsh.dev/elements/view) in the library's look; every
prop of View passes through, and `style` goes over the look's. `CollapsingHeaderBackdrop`,
`CollapsingHeaderDescription` and `CollapsingHeaderBar` take a View's too, and
`CollapsingHeaderTitle` a [`nsh` Text](https://nsh.dev/elements/text)'s; a string child of
`CollapsingHeaderDescription` is drawn as its text.

| Part                          | Props                                                                                                                                                                       | Description                                                                                                                                                                                 |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CollapsingHeader`            | `scroll`: `AnimatedValue`; `expandedHeight`: `number`; `collapsedHeight`: `number`; `onHeightsChange`: `(heights: CollapsingHeaderHeights, details: ChangeDetails) => void` | The page's header: sticks to the top of the scroll view, `expandedHeight` tall at the page's top, `collapsedHeight` once scrolled, the heights it draws reported through `onHeightsChange`. |
| `CollapsingHeaderBackdrop`    | every View prop                                                                                                                                                             | The picture, travelling at half the scroll and stretching on over-scroll, behind a cover that fades over it. `null` in a terminal.                                                          |
| `CollapsingHeaderDescription` | `children`, and every View prop                                                                                                                                             | The line above the title, gone by half the collapse.                                                                                                                                        |
| `CollapsingHeaderBar`         | every View prop                                                                                                                                                             | The strip at the header's bottom, `collapsedHeight` tall: a row, so it holds actions beside the title.                                                                                      |
| `CollapsingHeaderTitle`       | every Text prop                                                                                                                                                             | The page's title, shrinking into the bar's type as the header collapses.                                                                                                                    |

### CollapsingHeaderBackdrop

<!-- api:CollapsingHeaderBackdrop -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

Leave the backdrop out and the header still collapses: it is its fill, the description and the
title.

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

`onHeightsChange` reports the heights the header draws — `open`, `bar` and the `range` it collapses
over — once, when the header is made (`reason: "none"`: it is made, not changed), and a terminal
rounds them to whole rows, so a list sticking its headings under the bar takes the reported `bar`
for its `stickyHeaderOffset` rather than the `collapsedHeight` it passed in. The header is the
accent's fill under a hairline and everything on it reads in that fill's ink: the title is the
display type shrinking to the label's size, the description the detail's. The backdrop travels at
half the scroll and stretches over-scroll, the title shrinks into the bar's type and the description
fades out by half the collapse; in a terminal the backdrop draws nothing and the title does not
scale. Reduced motion drops the backdrop's travel and stretch, while the
cover, the title and the description still follow the scroll, since they are the collapse itself.
