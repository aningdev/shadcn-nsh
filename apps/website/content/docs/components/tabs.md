---
title: Tabs
description: A pill track or underlined row with a traveling indicator.
component: true
demo: tabs
---

## Installation

```npm
npx shadcn-nsh@latest add tabs
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Tabs } from "shadcn-nsh/tabs";
```

## Usage

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
```

```tsx
<Tabs defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">…</TabsContent>
</Tabs>
```

The pill track is as wide as its tabs, the tabs as wide as their labels; an underline is as wide as
its labels and its rule. A touch screen always spans the row, and `fill` spans it with a pointer.
With `orientation="vertical"` the list is a column and the plate spans the selected tab's width.

The chosen tab is a plate on the track — the theme's `tabs.indicator`, a labelled block inside the well —
and a tab's own box is that plate's box, so the pointer's hover shade covers exactly where the pill
is. Where `nsh/mobile` haptics are available, a trigger ticks only when the user changes the
selection; the app setting a value never ticks.

Every platform draws the control. An app that wants exactly the system's control on iOS or
Android adds [`nsh-system-controls`](https://github.com/longbridge/nsh-system-controls) itself
(`nsh add nsh-system-controls`) and picks it by platform, drawing this one elsewhere.

## Composition

Use the following composition to build a `Tabs`:

```text
Tabs
├── TabsList
│   └── TabsTrigger
└── TabsContent
```

## Examples

### Size

`size` belongs to the `default` variant: `default` uses `controlSize.tabs` (the theme's medium
control height), `sm` the theme's small control height with a smaller label. The `line` variant
ignores `size`.

```tsx
<Tabs defaultValue="left">
  <TabsList size="sm">
    <TabsTrigger value="left">Left</TabsTrigger>
    <TabsTrigger value="right">Right</TabsTrigger>
  </TabsList>
</Tabs>
```

### Count

A `count` sits in a capsule after the label.

```tsx
<Tabs defaultValue="inbox">
  <TabsList>
    <TabsTrigger value="inbox" count={12}>
      Inbox
    </TabsTrigger>
  </TabsList>
</Tabs>
```

### Icons

`icon` takes a lucide node (or an image source) before the label. With no children it is the whole
segment: a square the height of the plate, for a strip of views. Nothing on screen names an
icon-only tab, so give it an `accessibilityLabel`.

```tsx
<Tabs value={view()} onValueChange={setView}>
  <TabsList>
    <TabsTrigger value="list" icon={LayoutList} accessibilityLabel="List" />
    <TabsTrigger value="grid" icon={Grid} accessibilityLabel="Grid" />
    <TabsTrigger value="calendar" icon={Calendar}>
      Calendar
    </TabsTrigger>
  </TabsList>
</Tabs>
```

The label's ink and weight are the tab's, as classes: `class="selected:font-bold"` on a trigger
restyles the label the theme draws, and the classes only apply while the tab is selected. The plate
behind the selected tab is a part of the strip's (`indicatorClass` on the list, after the strip's own
class, so it wins over the theme's fill in either variant), and a `selected:` class on a trigger
restyles it too: a tab's box is exactly that plate's box.

### Underline

```tsx
<TabsList variant="line">
  <TabsTrigger value="inbox">Inbox</TabsTrigger>
</TabsList>
```

### Spanning the row

```tsx
<TabsList fill>
  <TabsTrigger value="overview">Overview</TabsTrigger>
  <TabsTrigger value="activity">Activity</TabsTrigger>
</TabsList>
```

### Vertical

`orientation="vertical"` stacks the list and puts the panel beside it; Up and Down move between the
tabs, while Left and Right are left to the page.

```tsx
<Tabs orientation="vertical" defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="activity">Activity</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">…</TabsContent>
</Tabs>
```

### Tabs as a value picker (no TabsContent)

The root holds the value; an app can use the list without any panels and read the value itself.

```tsx
<Tabs value={view()} onValueChange={(value) => setView(value)}>
  <TabsList size="sm" fill>
    <TabsTrigger value="list" count={12}>
      List
    </TabsTrigger>
    <TabsTrigger value="board">Board</TabsTrigger>
    <TabsTrigger value="calendar" disabled>
      Calendar
    </TabsTrigger>
  </TabsList>
</Tabs>
```

## API

| Part          | Props                                                                   | Description                                                                                           |
| ------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `Tabs`        | `value`, `defaultValue`, `onValueChange(value, details)`, `orientation` | Holds the selected value and lays its list and panel out                                              |
| `TabsList`    | `variant`, `size`, `fill`, and every `nsh/base` Tabs prop               | The tablist: `default` the pill track, `line` the underlined strip; as wide as its tabs unless `fill` |
| `TabsTrigger` | `value`, `count`, `countClass`, `icon`, and every `nsh/base` Tab prop   | One tab; a string child is its label, drawn with `TabTitle`, with an optional count and icon          |
| `TabsContent` | `value`                                                                 | The panel for one value, hidden (not unmounted) while another is selected                             |
| `TabTitle`    | `name`, `selected`, `count`, `icon`, `underline`, `onWidth`             | The label to pair with a tab: the icon's two tints crossing over, a count in a capsule                |

A `TabTitle` reports its label's width without the icon (`onWidth`), so one number serves whether the
icon shows or not; the room an icon takes, `TAB_ICON_ROOM`, is what a row of tabs adds to it while it
shows its icons whenever every title fits its share.

### Tabs

<!-- api:Tabs -->

| Prop            | Type                                              | Default        |
| --------------- | ------------------------------------------------- | -------------- |
| `value`         | `string`                                          |                |
| `defaultValue`  | `string`                                          |                |
| `onValueChange` | `(value: string, details: ChangeDetails) => void` |                |
| `orientation`   | `"horizontal" \| "vertical"`                      | `"horizontal"` |
| `children`      | `JSX.Element`                                     |                |
| `class`         | `string \| null`                                  |                |
| `classList`     | `Record<string, boolean \| null \| undefined>`    |                |
| `style`         | `StyleProp<ViewStyle>`                            |                |

<!-- /api -->

### TabsList

<!-- api:TabsList -->

| Prop        | Type                  | Default     |
| ----------- | --------------------- | ----------- |
| `variant`   | `"default" \| "line"` |             |
| `size`      | `"sm" \| "default"`   | `"default"` |
| `fill`      | `Live<boolean>`       |             |
| `ruleClass` | `string \| null`      |             |

<!-- /api -->

### TabsTrigger

<!-- api:TabsTrigger -->

| Prop         | Type                    | Default |
| ------------ | ----------------------- | ------- |
| `value`      | `string`                |         |
| `count`      | `number`                |         |
| `countClass` | `string \| null`        |         |
| `icon`       | `IconSource`            |         |
| `children`   | `string \| JSX.Element` |         |

<!-- /api -->

### TabsContent

<!-- api:TabsContent -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `value`     | `string`                                       |         |
| `children`  | `JSX.Element`                                  |         |
| `class`     | `string \| null`                               |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

Every prop of [`nsh/base` Tabs / `Tab`](https://nsh.dev/elements/tabs) passes through on the list and triggers.
