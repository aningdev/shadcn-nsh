---
title: Carousel
description: Snapping slides with arrows and a traveling dot pill.
component: true
demo: carousel
---

## Installation

```npm
npx shadcn-nsh@latest add carousel
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Carousel } from "shadcn-nsh/carousel";
```

## Usage

A carousel scrolls its slides, snapping each into place; arrows and a dot pill move between them.

```tsx
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPrevious,
} from "@/components/ui/carousel";
```

```tsx
<Carousel>
  <CarouselContent>
    <CarouselItem>…</CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

## Composition

Use the following composition to build a `Carousel`:

```text
Carousel
├── CarouselContent
│   └── CarouselItem
├── CarouselPrevious
├── CarouselPagination
│   └── CarouselPaginationItem
│       └── CarouselDot
└── CarouselNext
```

## Examples

### Slides

```tsx
<Carousel index={index()} onChange={setIndex} accessibilityLabel="Photos">
  <CarouselContent style={{ height: 120 }}>
    <CarouselItem>
      <Text>Harbor</Text>
    </CarouselItem>
    <CarouselItem>
      <Text>Dunes</Text>
    </CarouselItem>
    <CarouselItem>
      <Text>Glacier</Text>
    </CarouselItem>
  </CarouselContent>
</Carousel>
```

### Caption over a photo

```tsx
<View style={{ backgroundImage: `url(${photo})`, justifyContent: "flex-end" }}>
  <View
    style={{
      backgroundImage: `linear-gradient(to top, ${alpha(token("scrim"), 0.9)}, transparent)`,
    }}
  >
    <Text style={{ color: MEDIA_INK, fontWeight: "700" }}>{title}</Text>
  </View>
</View>
```

### Arrows

```tsx
<CarouselPrevious accessibilityLabel="Previous slide" />
<CarouselNext accessibilityLabel="Next slide" />
```

### Pagination

```tsx
<CarouselPagination accessibilityLabel="Choose a slide">
  {SLIDES.map((_, i) => (
    <CarouselPaginationItem index={i} accessibilityLabel={`Slide ${i + 1}`}>
      <CarouselDot />
    </CarouselPaginationItem>
  ))}
</CarouselPagination>
```

### Autoplay

```tsx
import { Pause, Play } from "lucide";
import { cleanup, effect, reduceMotion, signal } from "nsh";

import { IconButton } from "@/components/ui/button";
import { Icon } from "@/lib/ui/icons";

function rotation(count: number, ms: number) {
  const index = signal(0);
  const playing = signal(true);
  const hovered = signal(false);
  const focused = signal(false);
  const dragging = signal(false);
  const running = () => playing() && !hovered() && !focused() && !dragging() && !reduceMotion();
  effect(() => {
    index();
    if (!running()) return;
    const timer = setInterval(() => index.set((index() + 1) % count), ms);
    cleanup(() => clearInterval(timer));
  });
  return {
    index,
    playing,
    hover: {
      onMouseEnter: () => hovered.set(true),
      onMouseLeave: () => hovered.set(false),
    },
    carousel: {
      onFocus: () => focused.set(true),
      onBlur: () => focused.set(false),
      onDragStart: () => dragging.set(true),
      onDragEnd: () => dragging.set(false),
    },
  };
}

const roll = rotation(3, 4000);

<View {...roll.hover}>
  <Carousel
    looping
    index={roll.index()}
    accessibilityLabel="Announcements"
    onChange={(next) => roll.index.set(next)}
    {...roll.carousel}
  >
    <CarouselContent>{/* one CarouselItem per announcement */}</CarouselContent>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <IconButton
        accessibilityLabel={roll.playing() ? "Pause announcements" : "Play announcements"}
        onPress={() => roll.playing.set(!roll.playing())}
      >
        <Icon icon={roll.playing() ? Pause : Play} size={14} />
      </IconButton>
      <CarouselPagination accessibilityLabel="Choose an announcement">
        {/* one CarouselPaginationItem and CarouselDot per announcement */}
      </CarouselPagination>
    </View>
  </Carousel>
</View>;
```

## API

`CarouselDot` draws each dot's circle; every prop of each part's
[`nsh/base` Carousel](https://nsh.dev/elements/carousel) element passes through. The arrows' and the dots' fill, edge, corner and ink are classes, so an app's
`class` (or `indicatorClass` on the pagination) restyles them; `style` wins over both, and the
arrows' hover and press stay whole styles. A slide that holds a photograph draws its caption itself:
the theme has no text role that reads over an arbitrary picture, so the ink is `MEDIA_INK` — white in
every theme, in both appearances — over a `scrim` veil, where a role such as `foreground` flips with
the appearance and leaves the caption unreadable in one of them.

| Part                     | Props                                             | Description                                                                                  |
| ------------------------ | ------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Carousel`               | —                                                 | The carousel over [`nsh/base` Carousel](https://nsh.dev/elements/carousel).                  |
| `CarouselContent`        | —                                                 | The snap viewport the slides scroll in.                                                      |
| `CarouselItem`           | —                                                 | One slide: one per view unless the app gives it a width.                                     |
| `CarouselPrevious`       | `glass`, `diameter`                               | The arrow back: `glass` and `diameter` shape its look, an arrow unless given a child.        |
| `CarouselNext`           | `glass`, `diameter`                               | The arrow forward, as the previous one.                                                      |
| `CarouselPagination`     | —                                                 | The dot row, with the pill that travels to the slide shown.                                  |
| `CarouselPaginationItem` | `children` (a `CarouselDot`; nothing without one) | One slide's dot, named `Slide 1`, `Slide 2`, …                                               |
| `CarouselDot`            | —                                                 | A quiet circle that brightens under the pointer and hides under the pill on the slide shown. |

### Carousel

<!-- api:Carousel -->

| Prop       | Type                                              | Default |
| ---------- | ------------------------------------------------- | ------- |
| `onChange` | `(index: number, details: ChangeDetails) => void` |         |

<!-- /api -->

`index` names the slide shown, and the app owns it: a swipe, a control or a key reports the next one
through `onChange`, and the carousel scrolls to the `index` passed back; without it the carousel
keeps its own, from `defaultIndex`. `CarouselPaginationItem` draws nothing without a child, so pass
the `CarouselDot`. The item is selected while its slide shows (`nsh/base` keeps that state), and the
dot follows it through `group-selected:`: no index travels down to a dot, so a row the app redraws
stays right on its own. The carousel holds no timer: a slide that moves on by itself is the app's.
