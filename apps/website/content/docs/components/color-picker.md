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
import { ColorPicker } from "nsh/base";

import { ColorPanel, ColorPopover } from "@/components/ui/color-picker";
```

```tsx
<ColorPicker value={color()} onChange={({ value }) => color.set(value)}>
  <ColorPanel
    name="Fill color"
    value={color()}
    format={format()}
    onFormatChange={(next) => setFormat(next)}
    alpha
    swatches={PRESETS}
  />
</ColorPicker>
```

`ColorPanel` is the area, the sliders, the joined fields and the swatches, and it has to sit inside
[`nsh/base`'s ColorPicker](https://nsh.dev/elements/color-picker), whose context its parts read.
`ColorPopover` wraps the same panel in a field trigger and keeps `value` and `format` itself when
they are not passed. For a layout of your own, put `ColorArea` and `ColorSlider` together inside
`ColorPicker`.

## Examples

### Panel

```tsx
<ColorPicker value={fill()} onChange={({ value }) => fill.set(value)}>
  <ColorPanel
    name="Fill color"
    value={fill()}
    format={format()}
    onFormatChange={(next) => setFormat(next)}
  />
</ColorPicker>
```

### Alpha

```tsx
<ColorPicker value={fill()} onChange={({ value }) => fill.set(value)}>
  <ColorPanel
    name="Fill color"
    value={fill()}
    format={format()}
    onFormatChange={(next) => setFormat(next)}
    alpha
  />
</ColorPicker>
```

### Swatches

```tsx
<ColorPicker value={fill()} onChange={({ value }) => fill.set(value)}>
  <ColorPanel
    name="Fill color"
    value={fill()}
    format={format()}
    onFormatChange={(next) => setFormat(next)}
    swatches={["#ef4444", "#22c55e", "#3b82f6", "#8b5cf6"]}
  />
</ColorPicker>
```

### Format

```tsx
<ColorPicker value={fill()} onChange={({ value }) => fill.set(value)}>
  <ColorPanel
    name="Fill color"
    value={fill()}
    format={format()}
    onFormatChange={(next) => setFormat(next)}
  />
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
<ColorPicker value={fill()} onChange={({ value }) => fill.set(value)}>
  <View style={{ gap: 8 }}>
    <ColorArea accessibilityLabel="Fill color saturation and brightness" />
    <ColorSlider channel="hue" accessibilityLabel="Fill color hue" />
    {alpha ? <ColorSlider channel="alpha" accessibilityLabel="Fill color opacity" /> : null}
  </View>
</ColorPicker>
```

## API

Parts: `ColorPanel`, `ColorPopover`, `ColorFields`, `ColorArea`, `ColorSlider`, `ColorTrigger`,
`ColorSwatches`, `ColorCopy`, `ColorDropper`; `formatColor` writes a color in a format and `inkOn`
names the ink that reads on it. Behavior stays in [`nsh/base`
ColorPicker](https://nsh.dev/elements/color-picker) parts.

| Part            | Props                                                                                                                                                                                              | Description                                                         |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `ColorFields`   | `value`, `name`, `format`, `onFormatChange`, `alpha`                                                                                                                                               | The fields of a color, with the format's menu.                      |
| `ColorArea`     | every `nsh/base` `ColorArea` prop                                                                                                                                                                  | The saturation and brightness area, wearing its look.               |
| `ColorSlider`   | every `nsh/base` `ColorSlider` prop                                                                                                                                                                | A slider of one channel, wearing its look.                          |
| `ColorPanel`    | every `ColorFields` prop, `swatches`                                                                                                                                                               | The fields with a row of swatches under them; inside `ColorPicker`. |
| `ColorPopover`  | `name`, `value`, `defaultValue`, `format`, `defaultFormat`, `alpha`, `disabled`, `class`, `classList`, `style`, `testID`, `accessibilityState`, `onValueChange`, `onFormatChange`, `onValueCommit` | The panel wrapped in a field trigger.                               |
| `ColorTrigger`  | `open`, `value`, `disabled`, `class`, `classList`, `testID`, `style`, `accessibilityState`                                                                                                         | The field that shows the color and opens the panel.                 |
| `ColorSwatches` | `colors`                                                                                                                                                                                           | The row of swatches, one of them chosen.                            |
| `ColorCopy`     | `name`, `text`                                                                                                                                                                                     | Copies the value; a check shows for a moment.                       |
| `ColorDropper`  | `name`                                                                                                                                                                                             | The system eyedropper, hidden where the platform has none.          |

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

| Prop             | Type                                                    | Default |
| ---------------- | ------------------------------------------------------- | ------- |
| `value`          | `string`                                                |         |
| `name`           | `string`                                                |         |
| `format`         | `ColorFormat`                                           |         |
| `onFormatChange` | `(format: ColorFormat, details: ChangeDetails) => void` |         |
| `alpha`          | `boolean`                                               |         |
| `class`          | `string`                                                |         |
| `classList`      | `Record<string, boolean \| null \| undefined>`          |         |
| `style`          | `StyleProp<ViewStyle>`                                  |         |

<!-- /api -->

`format` is one of `hex`, `rgb`, `hsl`, `hsb` and `oklch`, the fields' menu reporting a pick through
`onFormatChange`, and `details.reason` is `"none"`: `nsh/base` carries no reason for a change.

### ColorPanel

<!-- api:ColorPanel -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `swatches`  | `readonly string[]`                            |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

Outside a `ColorPicker` a part logs `` `<part>` is outside a `ColorPicker`: its color goes nowhere ``
and its picks go nowhere.

### ColorPopover

<!-- api:ColorPopover -->

| Prop                 | Type                                                        | Default       |
| -------------------- | ----------------------------------------------------------- | ------------- |
| `name`               | `string`                                                    |               |
| `value`              | `string`                                                    |               |
| `defaultValue`       | `string`                                                    | `"#000000ff"` |
| `format`             | `ColorFormat`                                               | `"hex"`       |
| `defaultFormat`      | `ColorFormat`                                               | `"hex"`       |
| `alpha`              | `boolean`                                                   |               |
| `disabled`           | `boolean`                                                   |               |
| `class`              | `string`                                                    |               |
| `classList`          | `Record<string, boolean \| null \| undefined>`              |               |
| `style`              | `StyleProp<ViewStyle>`                                      |               |
| `testID`             | `string`                                                    |               |
| `accessibilityState` | `AccessibilityState`                                        |               |
| `onValueChange`      | `(value: ColorPickerColor, details: ChangeDetails) => void` |               |
| `onFormatChange`     | `(format: ColorFormat, details: ChangeDetails) => void`     |               |
| `onValueCommit`      | `(value: ColorPickerColor, details: ChangeDetails) => void` |               |

<!-- /api -->

`value` and `format` are controlled; left out, the popover keeps its own from `defaultValue` and
`defaultFormat`. `onValueChange` and `onValueCommit` hand `{ value, formatted }` — the color and it
written as `format` says — while `onFormatChange` takes the format alone, and every one of them
reports `reason: "none"`. `disabled` on the popover or on `ColorTrigger` takes the theme's disabled
field where the theme states one, else 50%.
