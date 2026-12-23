---
title: SegmentedControl
description: A track of segments with the theme's plate sliding under the chosen one, its ground the indicator's.
related: [field, select, tabs]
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

A segmented control picks one of a few options; for a longer option set use a [Select](/components/select), and for a page's views [Tabs](/components/tabs). The control owns the chosen segment (`value` or `defaultValue`) and reports changes through `onValueChange(value, details)`, where `details.reason` is always `"none"` and `details.cancel()` keeps the old value.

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
<SegmentedControl size="md">…</SegmentedControl>
<SegmentedControl size="lg">…</SegmentedControl>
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

`SegmentedControl` and `SegmentedControlItem` take [`nsh/base` Radio](https://nsh.dev/elements/radio)
props except `checked`, `onChange` and `children`. Give the control an `accessibilityLabel`, and inside
a [Field](/components/field) it takes the field's `FieldLabel` and reports an invalid state for the
field.

| Part                   | Props                                                                                                                                                                                                                                 | Description                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `SegmentedControl`     | `value`: `string \| null`, `defaultValue`: `string`, `onValueChange(value, details)`, `size` (`"sm" \| "md" \| "lg"`, default `"md"`), `fill`: `boolean`, `disabled`: `boolean`, `accessibilityLabel`: `string`, `testID`, `children` | The track that owns which segment is chosen |
| `SegmentedControlItem` | `value`: `string`, `icon` (`IconSource`), `accessibilityLabel`: `string`, `disabled`: `boolean`, `testID`, `children` (`string \| JSX.Element`)                                                                                       | A segment: its label, its icon, or both     |

### SegmentedControl

<!-- api:SegmentedControl -->

| Prop            | Type                                              | Default |
| --------------- | ------------------------------------------------- | ------- |
| `value`         | `string \| null`                                  |         |
| `defaultValue`  | `string`                                          |         |
| `onValueChange` | `(value: string, details: ChangeDetails) => void` |         |
| `size`          | `Live<SegmentedControlSize>`                      | `"md"`  |
| `fill`          | `Live<boolean>`                                   | `false` |
| `disabled`      | `boolean`                                         | `false` |
| `children`      | `JSX.Element`                                     |         |

<!-- /api -->

### SegmentedControlItem

<!-- api:SegmentedControlItem -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `value`    | `string`                |         |
| `icon`     | `IconSource`            |         |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->
