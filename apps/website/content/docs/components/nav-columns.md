---
title: NavColumns
description: An app's top-level destinations in a sidebar, the chosen one's stack beside it.
related: [adaptive-nav, nav-drawer, nav-tabs, split-view]
component: true
demo: nav-columns
---

## Installation

```npm
npx shadcn-nsh@latest add nav-columns
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { NavColumns } from "shadcn-nsh/nav-columns";
```

## Usage

The destinations [`NavTabs`](/components/nav-tabs) shows as tabs (`NavDestination`), listed in a
sidebar with the chosen one beside it: [`SplitView`](/components/split-view)'s two columns,
`UISplitViewController` on an iPad and a Mac, columns the app lays out on the other desktops, the
web and an Android tablet. The detail column is one `NavStack`, as the platforms expect, so only
the chosen destination's content is mounted; keep a stack state per destination and it shows its
pages again when chosen again. Every `SplitView` prop passes through.

```tsx
import { NavColumns } from "@/components/ui/nav-columns";
import { createNavStack, NavStack } from "@/components/ui/nav-stack";
```

```tsx
<NavColumns
  destinations={destinations}
  value={shown()}
  onValueChange={(id) => shown.set(id)}
  sidebarTitle="Mail"
>
  {(destination) => (
    <NavStack state={stacks[destination.id]}>{(route) => <Page route={route} />}</NavStack>
  )}
</NavColumns>
```

## Examples

### A header of your own

```tsx
<NavColumns
  destinations={destinations}
  sidebarTitle="Mail"
  sidebarHeader={<ColumnHeader column="sidebar" title="Mail" />}
>
  {(destination) => <Section id={destination.id} />}
</NavColumns>
```

### Folding the sidebar

```tsx
<NavColumns
  destinations={destinations}
  columnVisibility={narrow() ? "detailOnly" : "automatic"}
  onColumnVisibilityChange={(next) => chosen.set(next)}
>
  {(destination) => <Section id={destination.id} />}
</NavColumns>
```

### Controlled

```tsx
const shown = signal("home");
<NavColumns destinations={destinations} value={shown()} onValueChange={(id) => shown.set(id)}>
  {(destination) => <Section id={destination.id} />}
</NavColumns>;
```

## API

Every prop of [`SplitView`](/components/split-view) passes through but its columns.

| Part         | Props                                                                                 | Description                                                            |
| ------------ | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `NavColumns` | `destinations`, `value`, `onValueChange`, `sidebarTitle`, `sidebarHeader`, `children` | The destinations in a sidebar; `children` makes the chosen one's stack |

### NavDestinationList

<!-- api:NavDestinationList -->

| Prop           | Type                                                       | Default |
| -------------- | ---------------------------------------------------------- | ------- |
| `destinations` | `readonly NavDestination[]`                                |         |
| `value`        | `string`                                                   |         |
| `onSelect`     | `(id: string, details: { source?: ChangeSource }) => void` |         |
| `testID`       | `string`                                                   |         |

<!-- /api -->

### NavColumns

<!-- api:NavColumns -->

| Prop            | Type                                                                    | Default                 |
| --------------- | ----------------------------------------------------------------------- | ----------------------- |
| `destinations`  | `readonly NavDestination[]`                                             |                         |
| `value`         | `string`                                                                |                         |
| `defaultValue`  | `string`                                                                | `the first destination` |
| `onValueChange` | `(value: string, details: ChangeDetails<NavDestinationReason>) => void` |                         |
| `sidebarTitle`  | `string`                                                                |                         |
| `sidebarHeader` | `JSX.Element`                                                           |                         |
| `children`      | `(destination: NavDestination) => JSX.Element`                          |                         |

<!-- /api -->

`onValueChange` reports `details.reason: "rowPress"`, or `"reselect"` for the row already shown,
with the pointer or the keyboard as its source. [`AdaptiveNav`](/components/adaptive-nav) takes
the stack back to its first page on a reselect.
