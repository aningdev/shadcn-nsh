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

The chosen tab is a plate on the track — the theme's `plate`, a labelled block inside the well —
and a tab's own box is that plate's box, so the pointer's hover shade covers exactly where the pill
is. Where `nsh/mobile` haptics are available, a drawn trigger ticks only when the user changes the
selection; the app setting a value never ticks, and a system control keeps its own feedback.

On iOS with the Apple theme, a horizontal default `TabsList` (`systemControls`, see the theme
contract) whose triggers are plain string labels is drawn as one `UISegmentedControl`. The system
owns its look, motion, haptics and VoiceOver; the theme's track, plate, label and indicator values no
longer apply, and the control spans the list's width, so `fill` changes nothing there. `Tabs` still
holds the value, selecting a segment switches the panel, a disabled trigger becomes a disabled
segment, and the trigger's `onPress` still runs. Its `testID` is the control's; a press on a segment
plays the system's feedback, not the drawn strip's tick.

It stays drawn — as under every other theme, on macOS and on the web — when the list is vertical, or
`sm`, or the `line` variant, or has a `class`, `classList`, `style`, `indicatorClass`,
`indicatorStyle`, `accessibilityLabel`, `tooltip`, `onLayout` or `ref` of its own, and when any
trigger has a count, content of its own, a name or description, or a look override.
`SegmentedControl` exists on iOS alone, so a theme that lists `android` keeps the drawn strip there
too.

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

`size` belongs to the `default` variant: `default` uses `controlSize.tabs` (the theme's tallest
control), `sm` the theme's small control height with a smaller label. The `line` variant ignores
`size`. On iOS a `sm` list stays drawn.

```tsx
<Tabs defaultValue="left">
  <TabsList size="sm">
    <TabsTrigger value="left">Left</TabsTrigger>
    <TabsTrigger value="right">Right</TabsTrigger>
  </TabsList>
</Tabs>
```

### Count

A `count` sits in a capsule after the label. A counted trigger keeps the drawn strip on iOS, since
the system control has no count.

```tsx
<Tabs defaultValue="inbox">
  <TabsList>
    <TabsTrigger value="inbox" count={12}>
      Inbox
    </TabsTrigger>
  </TabsList>
</Tabs>
```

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
tabs, and on iOS the list stays drawn, since the system control is one row.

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
<Tabs value={view()} onValueChange={setView}>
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

| Part          | Props                                                       | Description                                                                                                                                                           |
| ------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tabs`        | `value`, `defaultValue`, `onValueChange`, `orientation`     | Holds the selected value and lays its list and panel out                                                                                                              |
| `TabsList`    | `variant`, `size`, `fill`, and every `nsh/base` Tabs prop   | The tablist: `default` the pill track of `tabsLook` (or a horizontal system segmented control on iOS), `line` the underlined strip; as wide as its tabs unless `fill` |
| `TabsTrigger` | `value`, `count`, and every `nsh/base` Tab prop             | One tab; a string child is its label, drawn with `TabTitle`, with an optional count                                                                                   |
| `TabsContent` | `value`                                                     | The panel for one value, hidden (not unmounted) while another is selected                                                                                             |
| `TabTitle`    | `name`, `selected`, `count`, `icon`, `underline`, `onWidth` | The label to pair with a tab: the icon's two tints crossing over, a count in a capsule                                                                                |

### Tabs

<!-- api:Tabs -->

| Prop            | Type                                           | Default |
| --------------- | ---------------------------------------------- | ------- |
| `value`         | `string`                                       |         |
| `defaultValue`  | `string`                                       |         |
| `onValueChange` | `(value: string) => void`                      |         |
| `orientation`   | `"horizontal" \| "vertical"`                   |         |
| `children`      | `JSX.Element`                                  |         |
| `class`         | `string \| null`                               |         |
| `classList`     | `Record<string, boolean \| null \| undefined>` |         |
| `style`         | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

### TabsList

<!-- api:TabsList -->

| Prop      | Type                  | Default     |
| --------- | --------------------- | ----------- |
| `variant` | `"default" \| "line"` |             |
| `size`    | `"sm" \| "default"`   | `"default"` |
| `fill`    | `Live<boolean>`       |             |

<!-- /api -->

### TabsTrigger

<!-- api:TabsTrigger -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `value`    | `string`                |         |
| `count`    | `number`                |         |
| `children` | `string \| JSX.Element` |         |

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
