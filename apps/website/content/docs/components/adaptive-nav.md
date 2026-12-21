---
title: AdaptiveNav
description: "An app's top-level destinations in the frame that fits the window: a sidebar, tabs, or a drawer."
related: [nav-columns, nav-drawer, nav-tabs]
component: true
demo: adaptive-nav
---

## Installation

```npm
npx shadcn-nsh@latest add adaptive-nav
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { AdaptiveNav } from "shadcn-nsh/adaptive-nav";
```

## Usage

One list of destinations (`NavDestination`) and each one's content, shown in the frame the window
calls for. The frame follows the platform's size class: UIKit's on iOS, and on the other platforms
compact below 600 points across.

- A regular window gets [`NavColumns`](/components/nav-columns): the destinations in a
  sidebar, the chosen one's stack beside it.
- A compact window gets `compact`'s frame: [`NavTabs`](/components/nav-tabs) (the default),
  or [`NavDrawer`](/components/nav-drawer).
- A desktop app's own window has no tab bar of its platform's, so a compact one gets the drawer.

The frame changes as the window is resized, turned or split, and the destination's content is made
again in the new frame: keep each destination's pages in a `NavStackState` the app holds, and give
them to `stackOf`. With it, choosing the destination already shown takes its stack back to its first
page.

```tsx
import { AdaptiveNav } from "@/components/ui/adaptive-nav";
import { NavStack } from "@/components/ui/nav-stack";
```

```tsx
<AdaptiveNav
  destinations={destinations}
  value={shown()}
  onValueChange={(id) => shown.set(id)}
  stackOf={stackOf}
  sidebarTitle="Mail"
>
  {(destination) => (
    <NavStack state={stackOf(destination.id)}>{(route) => <Page route={route} />}</NavStack>
  )}
</AdaptiveNav>
```

### The frame's button

A stack's first page gets the frame's button before its title (`NavRootItem`), where a back button
stands on the pages above it:

| Frame   | iOS                                         | Android, desktops, the web |
| ------- | ------------------------------------------- | -------------------------- |
| Sidebar | The system's sidebar button                 | `SplitViewTrigger`         |
| Drawer  | A bar button, SF Symbol `line.3.horizontal` | A menu `IconButton`        |
| Tabs    | None                                        | None                       |

`NavPage` places it in the system header on iOS and Android and in its drawn header elsewhere. A
header of the app's own reads it from the page's slot, `slot.leading()`.

## Examples

### A drawer on a phone

```tsx
<AdaptiveNav
  destinations={destinations}
  stackOf={stackOf}
  compact="drawer"
  drawer={{ footer: <AccountRow /> }}
>
  {(destination) => <Section id={destination.id} />}
</AdaptiveNav>
```

On iOS the drawer also opens with a drag from the start edge while the stack shows its first page
(`drawer.edgeSwipe`, `"auto"` by default); above it the edge stays the system's swipe back.

### One frame

`form` pins a frame whatever the window: for a test, a preview, or a rule of the app's own.

```tsx
<AdaptiveNav destinations={destinations} form="columns">
  {(destination) => <Section id={destination.id} />}
</AdaptiveNav>
```

### Reading the frame

A page reads the frame it stands in from `AdaptiveNavContext`, an accessor:

```tsx
const form = AdaptiveNavContext();
<Text>{form?.() === "columns" ? "Beside the sidebar" : "Full width"}</Text>;
```

`adaptiveNavForm(compact)` gives the frame the size class calls for, outside the component.

## API

| Part          | Props                                                                                       | Description                             |
| ------------- | ------------------------------------------------------------------------------------------- | --------------------------------------- |
| `AdaptiveNav` | `destinations`, `value`, `compact`, `form`, `stackOf`, `sidebarTitle`, `drawer`, `children` | The destinations in the frame that fits |

### AdaptiveNav

<!-- api:AdaptiveNav -->

| Prop            | Type                                                                    | Default                 |
| --------------- | ----------------------------------------------------------------------- | ----------------------- |
| `destinations`  | `readonly NavDestination[]`                                             |                         |
| `value`         | `string`                                                                |                         |
| `defaultValue`  | `string`                                                                | `the first destination` |
| `onValueChange` | `(value: string, details: ChangeDetails<NavDestinationReason>) => void` |                         |
| `compact`       | `"tabs" \| "drawer"`                                                    | `"tabs"`                |
| `form`          | `"columns" \| "tabs" \| "drawer"`                                       |                         |
| `stackOf`       | `(id: string) => Pick<NavStackState<unknown>, "routes" \| "popToRoot">` |                         |
| `sidebarTitle`  | `string`                                                                |                         |
| `sidebarHeader` | `JSX.Element`                                                           |                         |
| `drawer`        | `AdaptiveNavDrawerOptions`                                              |                         |
| `testID`        | `string`                                                                |                         |
| `children`      | `(destination: NavDestination) => JSX.Element`                          |                         |

<!-- /api -->

`drawer` takes `header`, `footer`, `edgeSwipe` (`true`, `false` or `"auto"`), `width` and `title`,
as [`NavDrawer`](/components/nav-drawer) does.
