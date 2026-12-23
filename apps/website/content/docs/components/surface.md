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

For panels an app draws itself; the library's components already wear their surfaces. A surface has no padding of its own.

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

`role` defaults to `card`; neither role has a material.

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

`layer` names where the panel sits; it does not float the view, so place it yourself.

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

`material` names one from the theme's table (`theme/materials.ts`), or `null` for no material:

| `material` | What it is                                                               |
| ---------- | ------------------------------------------------------------------------ |
| `clear`    | The thinnest glass-class material; blur 4, saturate 1.25                 |
| `glass`    | Regular glass-class material; blur 12, saturate 1.33                     |
| `mist`     | Chilled glass tinted with the layer's own fill; blur 18, saturate 1.31   |
| `frosted`  | Dense glass with the most of that tint; blur 22, saturate 1.35           |
| `acrylic`  | Desktop acrylic; blur 24, saturate 1.36                                  |
| `smoked`   | Smoked desktop panel with an ink/background tint; blur 20, saturate 1.24 |
| `mica`     | Dense desktop panel; blur 36, saturate 1.20                              |

`material={null}` draws no material: the layer paints its own opaque background, the final **Solid** rung. Otherwise the runtime picks the strongest rung the platform draws: system window → system glass (iOS 26+, macOS 26+, Android 13+ on `chrome` / `dock`) → native platform material → CSS blur and tint → Solid. CSS draws on web and Windows views, Android 31+ views and Linux; Windows popups keep the native blur, Android ≤ 30 and iOS popups stay Solid. On Linux CSS draws the fill and glass highlight without `backdropFilter`, so every layer uses a higher opacity floor. CSS glass-class materials (`clear`, `glass`, `mist`, `frosted`) add a 135° highlight gradient and a top inner highlight; `acrylic`, `smoked` and `mica` do not. A material inside another material surface falls to Solid.

```tsx
<Surface layer="dock" material="glass" style={{ padding: 8 }}>
  <Text>Glass over a picture</Text>
</Surface>
```

### In an Overlay

An anchored `Overlay` is its own window on the desktops; `popup` gives the panel the system's popup material, which reads what is behind the window.

```tsx
<Overlay anchor={anchor()} placement="bottom">
  <Surface layer="popover" popup style={{ padding: 8 }}>
    <Text>Slash menu</Text>
  </Surface>
</Overlay>
```

### Pressable glass

`interactive` lets system glass answer a press by itself, on iOS 26, macOS 27 and Android 13 and later. It does nothing elsewhere and does not make the view pressable: give it `onPress`.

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

`role` is the surface's own; use `accessibilityRole` for the view's role for screen readers.

| Part      | Props                                                                                             | Description     |
| --------- | ------------------------------------------------------------------------------------------------- | --------------- |
| `Surface` | `role`, `layer`, `material`, `popup`, `interactive`, `elevation`, `accessibilityRole`, `children` | A themed panel. |

### Surface

<!-- api:Surface -->

| Prop                | Type                        | Default  |
| ------------------- | --------------------------- | -------- |
| `role`              | `ViewSurfaceRole`           | `"card"` |
| `layer`             | `SurfaceLayerName`          |          |
| `material`          | `MaterialName \| null`      |          |
| `popup`             | `boolean`                   | `false`  |
| `interactive`       | `boolean`                   | `false`  |
| `elevation`         | `boolean`                   | `true`   |
| `accessibilityRole` | `AccessibilityRole \| null` |          |
| `style`             | `StyleProp<ViewStyle>`      |          |
| `children`          | `JSX.Element`               |          |

<!-- /api -->
