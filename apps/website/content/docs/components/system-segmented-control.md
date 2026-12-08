---
title: SystemSegmentedControl
description: The platform's segmented control on iOS, this library's Tabs as a segmented list elsewhere.
component: true
demo: system-segmented-control
---

## Installation

Adding it copies the component and a `lib/ui/nsh-system-controls.tsx` stand-in into the app, adds `nsh-system-controls` (`"targets": ["ios"]`, merged when another system control needs `"android"`) into `nsh.json`, and aliases `nsh-system-controls` to that stand-in elsewhere so desktop, web and headless tests do not compile Rust; iOS builds link the native crate (`nsh-system-controls`).

```npm
npx shadcn-nsh@latest add system-segmented-control
```

As a TSX module, added once per app — nothing is copied into it, and nothing is added to `nsh.json` either, because the module cannot draw the platform's control:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { SystemSegmentedControl } from "shadcn-nsh/system-segmented-control";
```

`shadcn-nsh` does not export `SystemSegmentedControl`, and will not: a TSX install carries no `nshm`, so the platform's control is not in the build for it to draw. Copy the file in with the CLI, or use [`Tabs`](/docs/components/tabs).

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

Which control is drawn is decided once, when the module is first read: `platform.os` is `ios` and `nsh-system-controls` draws `UISegmentedControl`; anywhere else it is `null` and `Tabs` is drawn as a segmented list. Android has no system segmented control, so Android gets the drawn list too.

Both take items and a value, and both report `onValueChange(value, details)`, so the app's state does not change shape with the platform.

## Examples

### Size

`size="sm"` tightens the drawn list. The platform's control has one size, so `size` is the drawn list's alone.

```tsx
<SystemSegmentedControl items={sections} value={view()} size="sm" />
<SystemSegmentedControl items={sections} value={view()} size="default" />
```

### Disabled

A disabled item stays in the list and takes no press; the ones beside it still do. A disabled control takes no presses at all, and the platform draws it dimmed.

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

`fill` makes the drawn list share its container's width between its items. The platform's control always fills its row, so `fill` changes nothing on iOS.

```tsx
<SystemSegmentedControl items={sections} value={view()} fill />
```

### A name for screen readers

The control is a group, so its name is the group's: what the segments choose between.

```tsx
<SystemSegmentedControl items={sections} value={view()} accessibilityLabel="Calendar view" />
```

## API

| Part                     | Props                                                                                                                                                                                    | Description                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `SystemSegmentedControl` | `items`: `readonly SystemSegmentedItem[]`, `value`: `string`, `onValueChange(value, details)`, `disabled`, `size`, `fill`, `accessibilityLabel`, `class`, `classList`, `style`, `testID` | One of a few values, as segments: the platform's on iOS, this library's elsewhere |

`SystemSegmentedItem` is `{ value: string, label: string, disabled?: boolean }`. `value` is what the control reports and what selects a segment; `label` is the text on it and what VoiceOver reads on the platform's control (its `title`).

What the platform's control honors is `items`, `value`, `onValueChange`, `disabled` and `accessibilityLabel`. `size` and `fill` draw the library's list and are ignored on iOS. A segment's `disabled` reaches both.

### SystemSegmentedControl

<!-- api:SystemSegmentedControl -->

| Prop                 | Type                                              | Default     |
| -------------------- | ------------------------------------------------- | ----------- |
| `items`              | `readonly SystemSegmentedItem[]`                  |             |
| `value`              | `string`                                          |             |
| `onValueChange`      | `(value: string, details: ChangeDetails) => void` |             |
| `disabled`           | `boolean`                                         |             |
| `size`               | `"sm" \| "default"`                               | `"default"` |
| `fill`               | `boolean`                                         |             |
| `accessibilityLabel` | `string \| null`                                  |             |
| `class`              | `string`                                          |             |
| `classList`          | `Record<string, boolean \| null \| undefined>`    |             |
| `style`              | `StyleProp<ViewStyle>`                            |             |
| `testID`             | `string`                                          |             |

<!-- /api -->

### What the platform's control is

`nsh-system-controls`' `SegmentedControl` is a `UISegmentedControl` on iOS (and Mac Catalyst), with the platform's own look, animation and selection feedback. It is not on Android, macOS, Windows, Linux or the web: there it takes no room and shows nothing, and an app that drew it would show an empty strip. That is why the drawn list is the fallback on every other platform rather than a second copy built on the platform's control.

### What the drawn list is

Everywhere else, `SystemSegmentedControl` is [`Tabs`](/docs/components/tabs): a `TabsList` in its `default` variant is a sunken strip with the selected item on a raised plate, which is what a segmented control looks like, and it keeps what the platform's control keeps — one selected value, one tab stop, arrow keys between items, and a press that reports once. A `ToggleGroup` would not: its items are switches that can each be off, so a group with nothing selected, or two things selected, would be a state it allows and this control does not.
