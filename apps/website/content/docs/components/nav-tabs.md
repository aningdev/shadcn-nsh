---
title: NavTabs
description: An app's top-level destinations as tabs, each keeping its own stack, with the system tab bar on iOS and Android.
related: [adaptive-nav, nav-columns, nav-drawer, tabs]
component: true
demo: nav-tabs
---

## Installation

```npm
npx shadcn-nsh@latest add nav-tabs
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { NavTabs } from "shadcn-nsh/nav-tabs";
```

## Usage

An app's sections are data: a `NavDestination` is plain values (an id, a title, an icon, a badge),
so the list can be built, kept, or taken from an agent. `NavTabs` shows them as tabs at the foot of
the window: `nsh/mobile`'s `TabBar` on iOS (`UITabBar`, SF Symbols from `symbol` and
`selectedSymbol`) and Android (Material 3's navigation bar, the SVG of `icon`), and a bar in the
theme's look in a browser, which has no system bar. Each destination's content is made once and
kept while another tab shows. The same data in a sidebar is [`NavColumns`](/components/nav-columns);
tabs inside a page are [`Tabs`](/components/tabs).

| Platform      | The bar                                             | A destination's glyph      |
| ------------- | --------------------------------------------------- | -------------------------- |
| iOS           | `UITabBar`, the system's material                   | `symbol`, `selectedSymbol` |
| Android       | Material 3's navigation bar                         | `icon`, as SVG             |
| Web, desktops | Drawn in the theme, with the badge and a dimmed tab | `icon`                     |

```tsx
import { createNavStack, NavStack } from "@/components/ui/nav-stack";
import { NavTabs, type NavDestination } from "@/components/ui/nav-tabs";
```

```tsx
const destinations: NavDestination[] = [
  { id: "home", title: "Home", icon: House, symbol: "house", selectedSymbol: "house.fill" },
  { id: "inbox", title: "Inbox", icon: Inbox, symbol: "tray", badge: "3" },
];
const stacks = {
  home: createNavStack([{ name: "home" }]),
  inbox: createNavStack([{ name: "inbox" }]),
};
<NavTabs
  destinations={destinations}
  value={shown()}
  onValueChange={(id, details) => {
    if (details.reason === "reselect") stacks[id].popToRoot();
    else shown.set(id);
  }}
>
  {(destination) => (
    <NavStack state={stacks[destination.id]}>{(route) => <Page route={route} />}</NavStack>
  )}
</NavTabs>;
```

## Examples

### A badge and a disabled destination

```tsx
{ id: "inbox", title: "Inbox", icon: Inbox, symbol: "tray", badge: String(unread()) }
{ id: "archive", title: "Archive", icon: Archive, symbol: "archivebox", disabled: true }
```

The system bars have no dimmed tab, so they leave a disabled destination out; the drawn bar shows it
dimmed. `badge: ""` is a dot on the system bars.

### Icons only

```tsx
<NavTabs destinations={destinations} labelVisibility="hidden">
  {(destination) => <Section id={destination.id} />}
</NavTabs>
```

### Controlled

```tsx
const shown = signal("home");
<NavTabs destinations={destinations} value={shown()} onValueChange={(id) => shown.set(id)}>
  {(destination) => <Section id={destination.id} />}
</NavTabs>;
```

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through. `style` goes over the look's.

| Part      | Props                                                                   | Description                                                                        |
| --------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `NavTabs` | `destinations`, `value`, `onValueChange`, `labelVisibility`, `children` | The destinations as tabs; `children` makes each one's content, kept while it hides |

### NavTabs

<!-- api:NavTabs -->

| Prop              | Type                                                                    | Default                 |
| ----------------- | ----------------------------------------------------------------------- | ----------------------- |
| `destinations`    | `readonly NavDestination[]`                                             |                         |
| `value`           | `string`                                                                |                         |
| `defaultValue`    | `string`                                                                | `the first destination` |
| `onValueChange`   | `(value: string, details: ChangeDetails<NavDestinationReason>) => void` |                         |
| `labelVisibility` | `TabLabelVisibility`                                                    | `"visible"`             |
| `testID`          | `string`                                                                |                         |
| `children`        | `(destination: NavDestination) => JSX.Element`                          |                         |

<!-- /api -->

`onValueChange` reports `details.reason`: `"tabPress"` for another tab, `"reselect"` for a press on
the tab already shown (with the same id: the place to go back to the stack's first page).

### NavDestination

Plain values, shared with [`NavColumns`](/components/nav-columns).

| Field            | Type         | What it is                                                                 |
| ---------------- | ------------ | -------------------------------------------------------------------------- |
| `id`             | `string`     | What `value` and `onValueChange` name it by; unique among the destinations |
| `title`          | `string`     | The tab's label, the sidebar row's title, what screen readers say          |
| `icon`           | `IconSource` | Its glyph in the sidebar, the drawn bar and Android's bar (as SVG)         |
| `symbol`         | `string`     | Its SF Symbol in iOS's tab bar                                             |
| `selectedSymbol` | `string`     | Its SF Symbol while it is shown; `symbol` when left out                    |
| `badge`          | `string`     | A short count or word beside it; `""` for a dot on the system bars         |
| `disabled`       | `boolean`    | It cannot be chosen; the system bars leave it out, the drawn bar dims it   |
