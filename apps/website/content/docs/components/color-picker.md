---
title: ColorPicker
description: Area, sliders, joined fields, swatches, and a popover trigger.
component: true
demo: color-picker
---

## Installation

```npm
npx shadcn-nsh@latest add color-picker
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { ColorPanel } from "shadcn-nsh/color-picker";
```

## Usage

```tsx
import { ColorPicker, ColorPanel } from "@/components/ui/color-picker";
```

```tsx
<ColorPicker defaultValue="#3b82f6ff" onValueChange={({ value }) => save(value)}>
  <ColorPanel name="Fill color" alpha swatches={PRESETS} />
</ColorPicker>
```

`onValueChange` fires while a drag moves, `onValueCommit` when it ends, and `onFormatChange` when the format's menu is picked. `ColorPanel` holds the panel parts, `ColorPopover` puts the panel behind a field trigger with `ColorPicker` inside, and a custom layout puts `ColorArea`, `ColorSlider` and `ColorFields` inside `ColorPicker`.

## Examples

### Panel

```tsx
<ColorPicker defaultValue="#3b82f6ff">
  <ColorPanel name="Fill color" />
</ColorPicker>
```

### Alpha

```tsx
<ColorPicker defaultValue="#3b82f6ff">
  <ColorPanel name="Fill color" alpha />
</ColorPicker>
```

### Swatches

```tsx
<ColorPicker defaultValue="#3b82f6ff">
  <ColorPanel name="Fill color" swatches={["#ef4444", "#22c55e", "#3b82f6", "#8b5cf6"]} />
</ColorPicker>
```

### Format

```tsx
<ColorPicker defaultValue="#3b82f6ff" format={format()} onFormatChange={(next) => format.set(next)}>
  <ColorPanel name="Fill color" />
</ColorPicker>
```

### Popover

```tsx
<ColorPopover
  name="Accent color"
  defaultValue="#2563ebff"
  onFormatChange={(next) => setFormat(next)}
  onValueCommit={({ formatted }) => log(formatted)}
/>
```

### Custom layout

```tsx
<ColorPicker defaultValue="#3b82f6ff">
  <View style={{ gap: 8 }}>
    <ColorArea accessibilityLabel="Fill color saturation and brightness" />
    <ColorSlider channel="hue" accessibilityLabel="Fill color hue" />
    <ColorSlider channel="alpha" accessibilityLabel="Fill color opacity" />
  </View>
</ColorPicker>
```

## API

Parts: `ColorPicker`, `ColorPanel`, `ColorPopover`, `ColorFields`, `ColorTrigger`, `ColorArea`,
`ColorSlider`, `ColorSwatches`, `ColorCopy`, `ColorDropper`; `formatColor` writes a color in a format
and `inkOn` names the ink that reads on it. Behavior stays in [`nsh/base`
ColorPicker](https://nsh.dev/elements/color-picker) parts.

| Part            | Props                                                                                                                                                                                              | Description                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `ColorPicker`   | `value`, `defaultValue`, `format`, `defaultFormat`, `disabled`, `onValueChange`, `onValueCommit`, `onFormatChange`                                                                                 | The color and the format its parts read.                   |
| `ColorFields`   | `name`, `alpha`                                                                                                                                                                                    | The fields of the color, with the format's menu.           |
| `ColorArea`     | every `nsh/base` `ColorArea` prop                                                                                                                                                                  | The saturation and brightness area.                        |
| `ColorSlider`   | every `nsh/base` `ColorSlider` prop                                                                                                                                                                | A slider of one channel.                                   |
| `ColorPanel`    | `name`, `alpha`, `swatches`                                                                                                                                                                        | The area, the fields and the swatches in a column.         |
| `ColorPopover`  | `name`, `value`, `defaultValue`, `format`, `defaultFormat`, `alpha`, `disabled`, `class`, `classList`, `style`, `testID`, `accessibilityState`, `onValueChange`, `onFormatChange`, `onValueCommit` | The panel behind a field trigger.                          |
| `ColorTrigger`  | `open`, `value`, `disabled`, `class`, `classList`, `testID`, `style`, `accessibilityState`                                                                                                         | The field that shows the color and opens the panel.        |
| `ColorSwatches` | `colors`                                                                                                                                                                                           | The row of swatches, one of them chosen.                   |
| `ColorCopy`     | `name`                                                                                                                                                                                             | Copies the value, written as the format.                   |
| `ColorDropper`  | `name`                                                                                                                                                                                             | The system eyedropper, hidden where the platform has none. |

### ColorTrigger

<!-- api:ColorTrigger -->

| Prop                 | Type                                           | Default     |
| -------------------- | ---------------------------------------------- | ----------- |
| `open`               | `boolean`                                      |             |
| `value`              | `string`                                       |             |
| `disabled`           | `boolean`                                      |             |
| `size`               | `FieldSize`                                    | `"md"`      |
| `variant`            | `FieldVariant`                                 | `"default"` |
| `invalid`            | `boolean`                                      |             |
| `testID`             | `string`                                       |             |
| `class`              | `string`                                       |             |
| `classList`          | `Record<string, boolean \| null \| undefined>` |             |
| `style`              | `StyleProp<ViewStyle>`                         |             |
| `accessibilityState` | `AccessibilityState`                           |             |

<!-- /api -->

### ColorPicker

<!-- api:ColorPicker -->

| Prop             | Type                                                        | Default       |
| ---------------- | ----------------------------------------------------------- | ------------- |
| `value`          | `string`                                                    |               |
| `defaultValue`   | `string`                                                    | `"#000000ff"` |
| `format`         | `ColorFormat`                                               |               |
| `defaultFormat`  | `ColorFormat`                                               | `"hex"`       |
| `disabled`       | `boolean`                                                   |               |
| `size`           | `FieldSize`                                                 | `"md"`        |
| `children`       | `JSX.Element`                                               |               |
| `class`          | `string`                                                    |               |
| `classList`      | `Record<string, boolean \| null \| undefined>`              |               |
| `style`          | `StyleProp<ViewStyle>`                                      |               |
| `onValueChange`  | `(value: ColorPickerColor, details: ChangeDetails) => void` |               |
| `onValueCommit`  | `(value: ColorPickerColor, details: ChangeDetails) => void` |               |
| `onFormatChange` | `(format: ColorFormat, details: ChangeDetails) => void`     |               |

<!-- /api -->

### ColorCopy

<!-- api:ColorCopy -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `name`      | `string`                                       |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

### ColorDropper

<!-- api:ColorDropper -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `name`      | `string`                                       |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

### ColorSwatches

<!-- api:ColorSwatches -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `colors`    | `readonly string[]`                            |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

### ColorArea

<!-- api:ColorArea -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

### ColorSlider

<!-- api:ColorSlider -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

### ColorFields

<!-- api:ColorFields -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `name`      | `string`                                       |         |
| `alpha`     | `boolean`                                      |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

`format` is one of `hex`, `rgb`, `hsl`, `hsb` and `oklch`; the fields' menu writes a pick in the picker's format and reports it through `onFormatChange` when the app holds `format`, with `details.reason` `"none"`.

### ColorPanel

<!-- api:ColorPanel -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `name`      | `string`                                       |         |
| `alpha`     | `boolean`                                      |         |
| `swatches`  | `readonly string[]`                            |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

Outside a `ColorPicker` a part throws `ColorPicker parts must be used within <ColorPicker>`.

### ColorPopover

<!-- api:ColorPopover -->

| Prop                 | Type                                                        | Default       |
| -------------------- | ----------------------------------------------------------- | ------------- |
| `name`               | `string`                                                    |               |
| `value`              | `string`                                                    |               |
| `defaultValue`       | `string`                                                    | `"#000000ff"` |
| `format`             | `ColorFormat`                                               |               |
| `defaultFormat`      | `ColorFormat`                                               | `"hex"`       |
| `alpha`              | `boolean`                                                   |               |
| `swatches`           | `readonly string[]`                                         |               |
| `disabled`           | `boolean`                                                   |               |
| `size`               | `FieldSize`                                                 | `"md"`        |
| `variant`            | `FieldVariant`                                              | `"default"`   |
| `class`              | `string`                                                    |               |
| `classList`          | `Record<string, boolean \| null \| undefined>`              |               |
| `style`              | `StyleProp<ViewStyle>`                                      |               |
| `testID`             | `string`                                                    |               |
| `accessibilityState` | `AccessibilityState`                                        |               |
| `onValueChange`      | `(value: ColorPickerColor, details: ChangeDetails) => void` |               |
| `onFormatChange`     | `(format: ColorFormat, details: ChangeDetails) => void`     |               |
| `onValueCommit`      | `(value: ColorPickerColor, details: ChangeDetails) => void` |               |

<!-- /api -->

`value` and `format` are controlled; left out, the popover keeps its own from `defaultValue` and `defaultFormat`. `onValueChange` and `onValueCommit` hand `{ value, formatted }` while `onFormatChange` takes the format alone, and every one reports `reason: "none"`. `disabled` on the popover or on `ColorTrigger` prevents it opening.
