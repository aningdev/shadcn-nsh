---
title: NavDrawer
description: An app's top-level destinations in a drawer that slides in from the start edge over the page.
related: [adaptive-nav, nav-columns, nav-tabs, sheet]
component: true
demo: nav-drawer
---

## Installation

```npm
npx shadcn-nsh@latest add nav-drawer
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { NavDrawer } from "shadcn-nsh/nav-drawer";
```

## Usage

`NavDrawer` lists the [`NavTabs`](/components/nav-tabs) destinations (`NavDestination`) in a [`Sheet`](/components/sheet) at the left edge, modal on every platform: focus stays in it, and the backdrop, Escape, Android's back, a row choice or a drag toward the edge closes it. [`AdaptiveNav`](/components/adaptive-nav) puts a menu button on each stack's first page that opens it; on its own, the app opens it with `open`.

```tsx
import { NavDrawer } from "@/components/ui/nav-drawer";
```

```tsx
<NavDrawer
  destinations={destinations}
  value={shown()}
  onValueChange={(id) => shown.set(id)}
  open={open()}
  onOpenChange={(next) => open.set(next)}
>
  <Section id={shown()} />
</NavDrawer>
```

### Platforms

| Platform          | Width                                | Opens from                            |
| ----------------- | ------------------------------------ | ------------------------------------- |
| iOS               | The window's width less 56, ≤ 320 pt | The menu button; the edge, if allowed |
| Android           | The window's width less 56, ≤ 360 dp | The menu button; the edge, if asked   |
| Desktops, the web | 280 pt                               | The menu button                       |

A sheet is modal, so Android's predictive back closes the panel at once rather than following the
finger.

## Examples

### An account under the list

```tsx
<NavDrawer destinations={destinations} header={<AppName />} footer={<AccountRow />}>
  <Section id={shown()} />
</NavDrawer>
```

### Pulling it in from the edge

```tsx
<NavDrawer destinations={destinations} edgeSwipe={stack.routes().length === 1}>
  <Section id={shown()} />
</NavDrawer>
```

`edgeSwipe` lets a drag from the start edge pull the panel in; it is off by default, because on iOS a pushed page's edge is the system's swipe back and under Android's gesture navigation the edge is the system's back. Turn it on where neither applies, as `AdaptiveNav` does on iOS while a stack shows its first page.

## API

| Part        | Props                                                                        | Description                             |
| ----------- | ---------------------------------------------------------------------------- | --------------------------------------- |
| `NavDrawer` | `destinations`, `value`, `open`, `header`, `footer`, `edgeSwipe`, `children` | The page, with the destinations over it |

### NavDrawer

<!-- api:NavDrawer -->

| Prop            | Type                                                                    | Default                                                                            |
| --------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `destinations`  | `readonly NavDestination[]`                                             |                                                                                    |
| `value`         | `string`                                                                |                                                                                    |
| `defaultValue`  | `string`                                                                | `the first destination`                                                            |
| `onValueChange` | `(value: string, details: ChangeDetails<NavDestinationReason>) => void` |                                                                                    |
| `open`          | `boolean`                                                               |                                                                                    |
| `defaultOpen`   | `boolean`                                                               | `false`                                                                            |
| `onOpenChange`  | `(open: boolean, details: ChangeDetails<NavDrawerOpenReason>) => void`  |                                                                                    |
| `title`         | `string`                                                                | `"Navigation" in the app's language`                                               |
| `header`        | `JSX.Element`                                                           |                                                                                    |
| `footer`        | `JSX.Element`                                                           |                                                                                    |
| `edgeSwipe`     | `boolean`                                                               | `false`                                                                            |
| `width`         | `number`                                                                | `the window's width less 56, at most 320 on iOS and 360 on Android; 280 elsewhere` |
| `testID`        | `string`                                                                |                                                                                    |
| `children`      | `JSX.Element`                                                           |                                                                                    |

<!-- /api -->

`onValueChange` reports `details.reason: "rowPress"`, or `"reselect"` for the row already shown.
`onOpenChange` reports the sheet's reasons (the backdrop, Escape, back), `"rowPress"`, `"drag"` and
`"edgeSwipe"`. `navDrawerWidth(width)` is the panel's width on this platform, in a window `width`
points across.
