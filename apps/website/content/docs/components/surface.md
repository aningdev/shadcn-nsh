---
title: Surface
description: "A view painted as one of the theme's surfaces: a card or an inset in the page, or a layer over it with its material."
component: true
demo: surface
---

## Installation

```npm
npx shadcn-nsh@latest add surface
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Surface } from "shadcn-nsh/surface";
```

## Usage

For the panels an app draws itself. The library's own components (Card, Dialog, Popover, Menu) already
wear their surfaces. A surface takes its fill or material, edge, corners and shadow from the theme and
follows a theme switch; it has no padding of its own.

```tsx
import { Surface } from "@/components/ui/surface";
```

```tsx
<Surface style={{ padding: 16 }}>
  <Text>On a card</Text>
</Surface>
```

## Examples

### In the page

`role` is `card` unless set. Neither has a material.

| `role`  | For                            |
| ------- | ------------------------------ |
| `card`  | Content, as in a `Card`        |
| `inset` | A well sunk into what holds it |

```tsx
<Surface style={{ padding: 16 }}>
  <Surface role="inset" style={{ padding: 12 }}>
    <Text>Sunk into the card</Text>
  </Surface>
</Surface>
```

### Over the page

`layer` names where the panel sits, and with it the look. It does not float the view: place it yourself.

| `layer`   | For                                               |
| --------- | ------------------------------------------------- |
| `chrome`  | The window's frame: a sidebar, a title bar        |
| `dock`    | Controls over a picture, as a `Carousel`'s arrows |
| `modal`   | `Dialog` and `Sheet`                              |
| `popover` | `Menu`, `Select`, `Popover`                       |
| `toast`   | `Toast`                                           |
| `tooltip` | `Tooltip`                                         |

```tsx
<Surface layer="dock" style={{ position: "absolute", bottom: 16, padding: 8 }}>
  <Text>Over a photo</Text>
</Surface>
```

### Material

A layer draws the material the theme gives it. `material` names another from the theme's table
(`theme/materials.ts`):

| `material`      | What it is                                   |
| --------------- | -------------------------------------------- |
| `clear`         | The thinnest system blur                     |
| `regular`       | The system blur most panels take             |
| `thick`         | The thickest blur, for a large panel         |
| `glass`         | System glass                                 |
| `glass-clear`   | The clearest glass                           |
| `glass-tinted`  | Glass with some of the card's colour         |
| `glass-frosted` | Glass with the most of it, for dense content |
| `glass-bar`     | Glass for a bar along an edge                |

The three blurs differ on iOS; on macOS each is the layer's own system material. System glass is for `chrome` and `dock`, on iOS 26, macOS 26 and Android 13 and later; elsewhere a glass
material draws the system blur. Where the system draws neither (the web, Linux, a view on Windows) the
layer's opaque fill shows, so the demo above looks the same for all eight in a browser. A material inside
another glass surface is opaque too.

```tsx
<Surface layer="dock" material="glass-clear" style={{ padding: 8 }}>
  <Text>Clear glass</Text>
</Surface>
```

### In an Overlay

An anchored `Overlay` is a window of its own on the desktops. `popup` gives the panel in it the system's
popup material, which reads what is behind the window.

```tsx
<Overlay anchor={anchor()} placement="bottom">
  <Surface layer="popover" popup style={{ padding: 8 }}>
    <Text>Slash menu</Text>
  </Surface>
</Overlay>
```

### Pressable glass

`interactive` lets system glass answer a press by itself, on iOS 26, macOS 27 and Android 13 and later.
It changes nothing elsewhere and does not make the view pressable: give it `onPress`.

```tsx
<Surface
  layer="dock"
  interactive
  accessibilityRole="button"
  accessibilityLabel="Play"
  onPress={play}
  style={{ padding: 12 }}
>
  <Icon icon={Play} size={20} />
</Surface>
```

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through but `role`, which is the
surface's own: the view's role for screen readers is `accessibilityRole`. `class` and `style` go over the
surface's.

| Part      | Props                                                                                             | Description                          |
| --------- | ------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `Surface` | `role`, `layer`, `material`, `popup`, `interactive`, `elevation`, `accessibilityRole`, `children` | A view painted as a theme's surface. |

### Surface

<!-- api:Surface -->

| Prop                | Type                        | Default  |
| ------------------- | --------------------------- | -------- |
| `role`              | `ViewSurfaceRole`           | `"card"` |
| `layer`             | `SurfaceLayerName`          |          |
| `material`          | `MaterialName`              |          |
| `popup`             | `boolean`                   | `false`  |
| `interactive`       | `boolean`                   | `false`  |
| `elevation`         | `boolean`                   | `true`   |
| `accessibilityRole` | `AccessibilityRole \| null` |          |
| `style`             | `StyleProp<ViewStyle>`      |          |
| `children`          | `JSX.Element`               |          |

<!-- /api -->
