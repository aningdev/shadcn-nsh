---
title: RefreshIndicator
description: The round chip a pull to refresh draws over a scroll view, traveling in with the pull and spinning while it refreshes.
component: true
demo: refresh-indicator
---

## Installation

```npm
npx shadcn-nsh@latest add refresh-indicator
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { RefreshIndicator } from "shadcn-nsh/refresh-indicator";
```

## Usage

```tsx
import { RefreshIndicator } from "@/components/ui/refresh-indicator";
```

```tsx
const pull = createAnimatedValue(0);

<View style={{ flex: 1 }}>
  <Scroll
    refreshing={refreshing()}
    onRefresh={refresh}
    pullValue={pull}
    refreshIndicator={{ height: 72 }}
  >
    {rows}
  </Scroll>
  <RefreshIndicator pull={pull} refreshing={refreshing()} />
</View>;
```

A chip over a scroll view's top for a pull to refresh. The scroll view or `List` owns the pull —
`onRefresh`, `refreshing`, `pullValue` and `refreshIndicator` — and the chip draws the value it
feeds, its opacity, travel and scale following it on the UI thread. Pass the same `height` to both,
and leave `pullValue` and `refreshIndicator` off to keep the platform's own spinner. Pull to
refresh is a touch gesture: a phone or tablet pulls with a finger, while a desktop's mouse cannot
pull and only a rubber-banding touchpad can, so offer another way to refresh there.

## Examples

### Pull to refresh

```tsx
const refreshing = signal(false);
const pull = createAnimatedValue(0);
const refresh = () => {
  refreshing.set(true);
  reload().then(() => refreshing.set(false));
};

<View style={{ flex: 1 }}>
  <Scroll
    style={{ flex: 1 }}
    refreshing={refreshing()}
    onRefresh={refresh}
    pullValue={pull}
    refreshIndicator={{ height: 72 }}
  >
    <ItemGroup>
      <Each of={rows}>{(row) => <Item>…</Item>}</Each>
    </ItemGroup>
  </Scroll>
  <RefreshIndicator pull={pull} refreshing={refreshing()} />
</View>;
```

### The system spinner

```tsx
<Scroll refreshing={refreshing()} onRefresh={refresh}>
  {rows}
</Scroll>
```

## API

`RefreshIndicator` is a [`nsh` View](https://nsh.dev/elements/view) in the library's look; every
prop of View passes through but `children`, and `style` goes over the look's. `testID` names the
chip, not the strip around it; the strip takes no presses, so it sits over the scroll view without
blocking it. `chipClass` restyles the chip's face, edge and corners; its place, size, fade and
travel stay styles. On the scroll view, `refreshIndicator={{ height }}` hides the platform's
spinner, makes a pull refresh once it reaches `height` and keeps that much room above the content
while refreshing.

| Part               | Props                                                                                                                                                    | Description                                                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `RefreshIndicator` | `pull`: `AnimatedValue`; `refreshing`: `boolean`; `height`: `number` (default 72, `REFRESH_INDICATOR_HEIGHT`); `testID`: `string`; `chipClass`: `string` | The chip over the top of a scroll view. `height` is the scroll view's `refreshIndicator` height, read once when the chip is made. |

### RefreshIndicator

<!-- api:RefreshIndicator -->

| Prop         | Type            | Default |
| ------------ | --------------- | ------- |
| `pull`       | `AnimatedValue` |         |
| `refreshing` | `boolean`       |         |
| `height`     | `number`        | `72`    |
| `testID`     | `string`        |         |
| `chipClass`  | `string`        |         |

<!-- /api -->

The arrow turns over across the second half of the pull, from half `height` to `height`; while
`refreshing` it gives way to a ring that spins. Reduced motion stops the ring's spin; the chip still
follows the pull.
