---
title: SystemSegmentedControl
description: The platform's segmented control on iOS, this library's SegmentedControl elsewhere.
component: true
demo: system-segmented-control
---

## Installation

Adding it copies the component and a `lib/ui/nsh-system-controls.tsx` stand-in into the app, adds `nsh-system-controls` (`"targets": ["ios"]`, merged when another system control needs `"android"`) into `nsh.json`, and aliases `nsh-system-controls` to that stand-in elsewhere so desktop, web and headless tests do not compile Rust; iOS builds link the native crate (`nsh-system-controls`).

```npm
npx shadcn-nsh@latest add system-segmented-control
```

There is no TSX-module install: `shadcn-nsh` does not export `SystemSegmentedControl`, because a TSX
install carries no `nshm` for the platform's control to draw. Copy the file in with the CLI, or use
[`SegmentedControl`](/docs/components/segmented-control) directly.

## Usage

```tsx
import { SystemSegmentedControl } from "@/components/ui/system-segmented-control";
```

```tsx
<SystemSegmentedControl
  items={[
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
  ]}
  value={view()}
  onValueChange={(value) => view.set(value)}
/>
```

The platform's control on iOS, [`SegmentedControl`](/docs/components/segmented-control) everywhere
else (Android has no system one), behind one `items` and one `value`. Which one is drawn is decided
once, when the module is read. Leave `value` out and `defaultValue` decides the segment chosen at
first; the control then keeps it.

## Examples

### Size

```tsx
<SystemSegmentedControl items={sections} value={view()} size="sm" />
<SystemSegmentedControl items={sections} value={view()} size="default" />
```

### Disabled

```tsx
<SystemSegmentedControl
  items={[
    { value: "all", label: "All" },
    { value: "photos", label: "Photos" },
    { value: "documents", label: "Documents", disabled: true },
  ]}
  value={filter()}
  onValueChange={(value) => filter.set(value)}
/>
<SystemSegmentedControl items={sections} value={view()} disabled />
```

### Fill the row

```tsx
<SystemSegmentedControl items={sections} value={view()} fill />
```

### A name for screen readers

```tsx
<SystemSegmentedControl items={sections} value={view()} accessibilityLabel="Calendar view" />
```

### The segment chosen at first

```tsx
<SystemSegmentedControl items={sections} defaultValue="week" />
```

## API

| Part                     | Props                                                                                                                                                                                                                      | Description                                                                       |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `SystemSegmentedControl` | `items`: `readonly SystemSegmentedItem[]`, `value`: `string \| null`, `defaultValue`: `string`, `onValueChange(value, details)`, `disabled`, `size`, `fill`, `accessibilityLabel`, `class`, `classList`, `style`, `testID` | One of a few values, as segments: the platform's on iOS, this library's elsewhere |

`SystemSegmentedItem` is `{ value: string, label: string, disabled?: boolean }`: `value` is what the
control reports, `label` the text on the segment. The platform's control honors `items`, `value`,
`onValueChange`, `disabled` and `accessibilityLabel`, and ignores `size` and `fill`, which draw the
library's list; a segment's `disabled` reaches both. Both draw the library's side, so
`onValueChange` reports `details.reason` as `"itemPress"` for a press and `"none"` when only
`nsh/base` reported the change; on the platform's control every report is `"none"`, and
`details.cancel()` does not stop a change the system has already made.

A disabled segment stays in the list and takes no press while its neighbours still do; a disabled
control takes no presses at all, and the platform draws it dimmed. `accessibilityLabel` names the
group, not a segment, and on the platform's control a segment's `label` is its `title`, which
VoiceOver reads. The platform's control is sized by the system and shares its own width among its
segments; where the library's control is drawn it is `SegmentedControl`, so the segments are one
`radiogroup` with one value chosen, the arrow keys move between segments, and a press reports once.

### SystemSegmentedControl

<!-- api:SystemSegmentedControl -->

| Prop                 | Type                                                                            | Default     |
| -------------------- | ------------------------------------------------------------------------------- | ----------- |
| `items`              | `readonly SystemSegmentedItem[]`                                                |             |
| `value`              | `string`                                                                        |             |
| `defaultValue`       | `string`                                                                        |             |
| `onValueChange`      | `(value: string, details: ChangeDetails<SegmentedControlChangeReason>) => void` |             |
| `disabled`           | `boolean`                                                                       |             |
| `size`               | `"sm" \| "default"`                                                             | `"default"` |
| `fill`               | `boolean`                                                                       |             |
| `accessibilityLabel` | `string \| null`                                                                |             |
| `class`              | `string`                                                                        |             |
| `classList`          | `Record<string, boolean \| null \| undefined>`                                  |             |
| `style`              | `StyleProp<ViewStyle>`                                                          |             |
| `testID`             | `string`                                                                        |             |

<!-- /api -->
