---
title: SegmentedControl
description: A track of segments with the theme's plate sliding under the chosen one, its ground the indicator's.
component: true
demo: segmented-control
---

## Installation

```npm
npx shadcn-nsh@latest add segmented-control
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { SegmentedControl } from "shadcn-nsh/segmented-control";
```

## Usage

```tsx
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
```

```tsx
<SegmentedControl
  accessibilityLabel="Calendar view"
  value={view()}
  onValueChange={(next) => view.set(next)}
>
  <SegmentedControlItem value="day">Day</SegmentedControlItem>
  <SegmentedControlItem value="week">Week</SegmentedControlItem>
  <SegmentedControlItem value="month">Month</SegmentedControlItem>
</SegmentedControl>
```

A segmented control picks one of a few options, all of them visible, and the plate slides to the
one chosen: a calendar's view, a list or a grid, the small size across the room. For an option set
too long for one track, use a [Select](/docs/components/select); for a page's views, a
[Tabs](/docs/components/tabs) whose panels follow it.

The control owns which segment is chosen: each item carries its `value`, and the control reports
the chosen one through `onValueChange(value, details)`. Leave `value` out and the control keeps it,
starting from `defaultValue`. `details.reason` is `"itemPress"` for a press, and `"none"` when only
`nsh/base` reported the change (an arrow key while the track holds the keys); `details.cancel()` in
`onValueChange` keeps the old value. A user change plays the platform's selection feedback.

## Composition

Use the following composition to build a `SegmentedControl`:

```text
SegmentedControl
└── SegmentedControlItem
```

## Examples

### Size

```tsx
<SegmentedControl size="sm">…</SegmentedControl>
<SegmentedControl size="default">…</SegmentedControl>
```

### Disabled

```tsx
<SegmentedControl disabled>…</SegmentedControl>
<SegmentedControlItem value="documents" disabled>
  Documents
</SegmentedControlItem>
```

### Icon and label

```tsx
<SegmentedControlItem value="list" icon={LayoutList}>
  List
</SegmentedControlItem>
```

### Icon only

```tsx
<SegmentedControlItem value="list" icon={LayoutList} accessibilityLabel="List" />
```

### Fill

```tsx
<SegmentedControl fill>…</SegmentedControl>
```

## API

Every prop of [`nsh/base` Radio](https://nsh.dev/elements/radio) passes through, its group's and
each item's, except `checked`, `onChange` and `children`; style props go over the look's. Give the control an `accessibilityLabel`: a track
of segments has no visible name to take one from. Inside a
[Field](/docs/components/field) the control takes the field's `FieldLabel` and reports an invalid
state for the field.

| Part                   | Props                                                                                                                                                                                                                                   | Description                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `SegmentedControl`     | `value`: `string \| null`, `defaultValue`: `string`, `onValueChange(value, details)`, `size` (`"sm" \| "default"`, default `"default"`), `fill`: `boolean`, `disabled`: `boolean`, `accessibilityLabel`: `string`, `testID`, `children` | The track that owns which segment is chosen |
| `SegmentedControlItem` | `value`: `string`, `icon` (`IconSource`), `accessibilityLabel`: `string`, `disabled`: `boolean`, `testID`, `children` (`string \| JSX.Element`)                                                                                         | A segment: its label, its icon, or both     |

### SegmentedControl

<!-- api:SegmentedControl -->

| Prop            | Type                                                                            | Default     |
| --------------- | ------------------------------------------------------------------------------- | ----------- |
| `value`         | `string \| null`                                                                |             |
| `defaultValue`  | `string`                                                                        |             |
| `onValueChange` | `(value: string, details: ChangeDetails<SegmentedControlChangeReason>) => void` |             |
| `size`          | `Live<SegmentedControlSize>`                                                    | `"default"` |
| `fill`          | `Live<boolean>`                                                                 | `false`     |
| `disabled`      | `boolean`                                                                       | `false`     |
| `children`      | `JSX.Element`                                                                   |             |

<!-- /api -->

### SegmentedControlItem

<!-- api:SegmentedControlItem -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `value`    | `string`                |         |
| `icon`     | `IconSource`            |         |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

The track is the theme's control recipe at its small height (`controlHeight`), its corners the
`CAPSULE_RADIUS` tier, its edge and sunken ground the theme's track (`control`); the plate is the
theme's indicator (`control` indicator: its face, its edge and its shadow) and its glide the theme's
motion (`motion.indicatorGlide`), kept off under a reduced-motion setting. `size` is the control's
height and its label's type role (13, or 12 at `sm`). Without `fill` each segment is as wide as its
content; with it they share the track's inside, the plate the chosen one's share. A segment with
an `icon` and no children is a square as wide as the control is high, its icon the only thing in
it; with both, the icon leads at 6 points before the label and its ink follows the selection
(`mutedForeground` to `foreground`, the label 0.5 — the tint the theme's selected states are).
