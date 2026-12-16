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

A pill track or an underlined row of tabs, with a plate that travels to the selected one. For the
platform's own segmented control on iOS, use
[`SystemSegmentedControl`](/docs/components/system-segmented-control).

## Composition

Use the following composition to build a `Tabs`:

```text
Tabs
├── TabsList
│   └── TabsTrigger
└── TabsContent
```

## Examples

### Variant

```tsx
<Tabs defaultValue="overview">
  <TabsList variant="default">
    <TabsTrigger value="overview">Overview</TabsTrigger>
  </TabsList>
</Tabs>

<Tabs defaultValue="overview">
  <TabsList variant="line">
    <TabsTrigger value="overview">Overview</TabsTrigger>
  </TabsList>
</Tabs>
```

### Size

```tsx
<Tabs defaultValue="left">
  <TabsList size="sm">
    <TabsTrigger value="left">Left</TabsTrigger>
    <TabsTrigger value="right">Right</TabsTrigger>
  </TabsList>
</Tabs>
<Tabs defaultValue="left">
  <TabsList size="lg">
    <TabsTrigger value="left">Left</TabsTrigger>
    <TabsTrigger value="right">Right</TabsTrigger>
  </TabsList>
</Tabs>
```

### Count

A count is the app's own [`Badge`](./badge) after the label: the words stay the tab's label, and
the badge follows them in the row with its own look.

```tsx
<Tabs defaultValue="inbox">
  <TabsList>
    <TabsTrigger value="inbox">
      Inbox
      <Badge size="sm">12</Badge>
    </TabsTrigger>
  </TabsList>
</Tabs>
```

### Icons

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

### Spanning the row

```tsx
<TabsList fill>
  <TabsTrigger value="overview">Overview</TabsTrigger>
  <TabsTrigger value="activity">Activity</TabsTrigger>
</TabsList>
```

### Vertical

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

```tsx
<Tabs value={view()} onValueChange={(value) => setView(value)}>
  <TabsList size="sm" fill>
    <TabsTrigger value="list">
      List
      <Badge size="sm">12</Badge>
    </TabsTrigger>
    <TabsTrigger value="board">Board</TabsTrigger>
    <TabsTrigger value="calendar" disabled>
      Calendar
    </TabsTrigger>
  </TabsList>
</Tabs>
```

## API

Every prop of [`nsh/base` Tabs / `Tab`](https://nsh.dev/elements/tabs) passes through on the list and triggers.

| Part          | Props                                                                   | Description                                                                                           |
| ------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `Tabs`        | `value`, `defaultValue`, `onValueChange(value, details)`, `orientation` | Holds the selected value and lays its list and panel out                                              |
| `TabsList`    | `variant`, `size`, `fill`, `ruleClass`, and every `nsh/base` Tabs prop  | The tablist: `default` the pill track, `line` the underlined strip; as wide as its tabs unless `fill` |
| `TabsTrigger` | `value`, `icon`, and every `nsh/base` Tab prop                          | One tab; its words are its label, drawn with `TabTitle`, and the elements after them follow it        |
| `TabsContent` | `value`                                                                 | The panel for one value, hidden (not unmounted) while another is selected                             |
| `TabTitle`    | `name`, `selected`, `icon`, `underline`, `onWidth`, `children`          | The label to pair with a tab: the icon's two tints crossing over, its children after the label        |

A `TabTitle` reports its label's width without the icon (`onWidth`), so one number serves whether the
icon shows or not: the room an icon takes is `TAB_ICON_ROOM`, which a row of tabs adds to that width.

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

A `vertical` list stacks the tabs and puts the panel beside them; Up and Down move between its tabs
and Left and Right are left to the page.

When the selected trigger leaves the tree — it is removed by an `If` or a list — `Tabs` moves to
the next enabled trigger in order, or to the previous enabled one when no later tab is enabled, and
reports the move through `onValueChange` with `details.reason === "itemRemoved"`. A controlled
`Tabs` only receives the proposed value; it keeps showing the value its app passes until the app
changes it.

### TabsList

<!-- api:TabsList -->

| Prop        | Type                        | Default     |
| ----------- | --------------------------- | ----------- |
| `variant`   | `"default" \| "line"`       |             |
| `size`      | `"sm" \| "default" \| "lg"` | `"default"` |
| `fill`      | `Live<boolean>`             |             |
| `ruleClass` | `string \| null`            |             |

<!-- /api -->

`size` belongs to the `default` track: `sm` is the theme's small control height, `default` its medium
one, and `lg` `controlHeight.lg` with the theme's label role; the `line` variant ignores all of it,
including `lg`, and keeps the default geometry. A touch screen spans the row
whether or not `fill` is set. The plate is the list's part: `indicatorClass` comes after the strip's
own classes, so it wins over the theme's fill in either variant.

### TabsTrigger

<!-- api:TabsTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `value`    | `string`                |         |
| `icon`     | `IconSource`            |         |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

`icon` takes a lucide node or an image source (a set's SVG `data:` URI). An icon with no children is
the whole segment — a square the height of the plate — so give the tab an `accessibilityLabel`:
nothing on screen names it. An app's `class` on a trigger restyles the label the theme draws,
`selected:` variants included (`selected:font-bold`), and a `selected:` class there reaches the plate
too, since a tab's box is exactly the plate's box. Where `nsh/mobile` haptics are available, a press
on a trigger ticks only when it changes the selection; a value the app sets never ticks.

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
