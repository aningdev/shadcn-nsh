---
title: TitleBar
description: The bar that drags a desktop window, the window buttons a frameless one draws for itself, and the edges that resize it.
component: true
demo: title-bar
---

## Installation

```npm
npx shadcn-nsh@latest add title-bar
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { TitleBar } from "shadcn-nsh/title-bar";
```

## Usage

```tsx
import { Text } from "nsh";

import {
  TITLE_BAR_HEIGHT,
  TitleBar,
  WindowControls,
  WindowResizeEdges,
} from "@/components/ui/title-bar";
```

A desktop window with `titleBar: { style: "hidden" }` keeps the system's window buttons and leaves
the rest of the bar to the app: `TitleBar` draws it, drags the window, double clicks to zoom or
maximize, and keeps its children clear of the system's buttons. It draws on desktop windows; where
the app has no window of its own — a browser page, a phone — it draws nothing, and `WindowControls`
are inert. A window with
`frame: "none"` has no title bar and no border of its own: the app draws the bar, the buttons and
the edges, which is what `WindowControls` and `WindowResizeEdges` are for.

```tsx
<TitleBar>
  {/* the app's own: a logo, the document's name, a search field, a button */}
  <Text style={{ flex: 1 }}>Notes.nsh</Text>
</TitleBar>
```

## Composition

Use the following composition to build a `TitleBar`:

```text
TitleBar
├── WindowControls
└── WindowResizeEdges
```

## Examples

### Variant

```tsx
<TitleBar contentStyle={{ paddingEnd: 0 }}>
  <Text style={{ flex: 1 }}>Notes.nsh</Text>
  <WindowControls variant="caption" />
</TitleBar>
```

### A frameless window

```tsx
<View style={{ flex: 1 }}>
  <TitleBar>
    <WindowControls />
    <Text style={{ flex: 1 }}>Time sheet.nsh</Text>
  </TitleBar>
  <View style={{ flex: 1 }}>{document}</View>
  <WindowResizeEdges />
</View>
```

### Your own window controls

```tsx
<View
  desktop={{ windowControl: "close" }}
  role="button"
  accessibilityLabel="Close"
  style={{
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  }}
  hoverStyle={{ backgroundColor: "#FF5F57" }}
>
  <Icon icon={X} size={12} />
</View>
```

## API

`TitleBar` wraps [`nsh/base` TitleBar](https://nsh.dev/elements/title-bar); pass inner padding on
`contentStyle` rather than `style` so the automatic window-control padding is preserved. Every prop
of [`nsh` View](https://nsh.dev/elements/view) passes through on `WindowControls` and
`WindowResizeEdges`.

| Part                | Props                                                                                                                                                                                | Description                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| `TitleBar`          | every [`nsh/base` TitleBar](https://nsh.dev/elements/title-bar) prop; `class` and `style` over the outer bar, after the look's; `contentClass` and `contentStyle` over the inner row | The bar that drags the window               |
| `WindowControls`    | `variant`; every `nsh` View prop; `style` over the controls                                                                                                                          | The window's own buttons                    |
| `WindowResizeEdges` |                                                                                                                                                                                      | The edges and corners of a frameless window |

### TitleBar

<!-- api:TitleBar -->

| Prop           | Type                   | Default     |
| -------------- | ---------------------- | ----------- |
| `contentStyle` | `StyleProp<ViewStyle>` | `undefined` |
| `contentClass` | `string`               | `undefined` |

<!-- /api -->

### WindowControls

<!-- api:WindowControls -->

| Prop      | Type                            | Default            |
| --------- | ------------------------------- | ------------------ |
| `variant` | `"traffic-lights" \| "caption"` | `"traffic-lights"` |

<!-- /api -->

`WindowControls` puts the platform's own buttons: 12-point discs at the leading end, in macOS's own
hues whatever the theme, their glyphs half-black and shown while the pointer is over the lights,
the discs washed with the ink while the window is in the background; or, with `variant="caption"`,
46-point cells filling the bar's height at the trailing end, the close cell washing the destructive
tint while the pointer is on it. `WindowResizeEdges` draws eight strips at the window's border — 5
points along the edges, 12-point corners — as the last child of the window's root. The bar's
children start 12 points after the system's buttons.

`TitleBar` is at least `TITLE_BAR_HEIGHT` (40 points) tall, or the height the system's title bar
has. A bar the app lays out itself takes `desktop={{ windowDrag: true }}` and pads by
`titleBar().left` and `titleBar().right` so its content clears the system's buttons.
