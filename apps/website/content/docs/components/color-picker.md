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
<ColorPicker value={color()} onValueChange={({ value }) => color.set(value)}>
  <ColorPanel
    name="Fill color"
    value={color()}
    format="hex"
    onFormatChange={({ format }) => setFormat(format)}
    alpha
    swatches={PRESETS}
  />
</ColorPicker>
```

`ColorPopover` wraps the same panel in a field trigger. Its `value` and `format` are controlled; leave them out and it keeps its own from `defaultValue` and `defaultFormat`. `disabled` takes the theme's disabled field, where the theme states one, else the disabled opacity. Its callbacks take the standard's form: `onValueChange({ value, formatted }, details)`, `onValueCommit({ value, formatted }, details)` and `onFormatChange(format, details)`; the panel's fields report a format the same way. `details.reason` is `"none"`: `nsh/base` carries no reason for a change. For a layout of your own, put `ColorArea` and `ColorSlider` together inside `ColorPicker`: they wear the area's and the slider's look and take every `nsh/base` prop.

## Examples

### Panel

`ColorPanel` lays out the area, the sliders, the fields and the swatches. It has to sit
inside [`nsh/base`'s `ColorPicker`](https://nsh.dev/elements/color-picker): the panel's
parts look their picker up from that root, and outside it they log
`` `<part>` is outside a `ColorPicker`: its color goes nowhere `` and take no input.

```tsx
<ColorPicker value={fill()} onValueChange={({ value }) => fill.set(value)}>
  <ColorPanel
    name="Fill color"
    value={fill()}
    format={format()}
    onFormatChange={({ format }) => setFormat(format)}
  />
</ColorPicker>
```

### Alpha

```tsx
<ColorPicker value={fill()} onValueChange={({ value }) => fill.set(value)}>
  <ColorPanel name="Fill color" value={fill()} alpha />
</ColorPicker>
```

### Swatches

```tsx
<ColorPicker value={fill()} onValueChange={({ value }) => fill.set(value)}>
  <ColorPanel
    name="Fill color"
    value={fill()}
    swatches={["#ef4444", "#22c55e", "#3b82f6", "#8b5cf6"]}
  />
</ColorPicker>
```

### Format

`format` is one of `hex`, `rgb`, `hsl`, `hsb`, `oklch`; the fields' menu reports the reader's pick with `onFormatChange`.

```tsx
<ColorPicker value={fill()} onValueChange={({ value }) => fill.set(value)}>
  <ColorPanel
    name="Fill color"
    value={fill()}
    format={format()}
    onFormatChange={({ format }) => setFormat(format)}
  />
</ColorPicker>
```

### Popover

`ColorPopover` holds the value and the format itself when neither is passed; its callbacks report
the base shapes.

```tsx
<ColorPopover
  name="Accent color"
  defaultValue="#2563ebff"
  onFormatChange={({ format }) => setFormat(format)}
  onValueCommit={({ formatted }) => log(formatted)}
/>
```

### Custom layout

`ColorArea` and `ColorSlider` are the parts `ColorPanel` lays out, wearing the looks the panel gives them: put them in a layout of your own, inside `ColorPicker`.

```tsx
<ColorPicker value={fill()} onValueChange={({ value }) => fill.set(value)}>
  <View style={{ gap: 8 }}>
    <ColorArea accessibilityLabel="Fill color saturation and brightness" />
    <ColorSlider channel="hue" accessibilityLabel="Fill color hue" />
    {alpha ? <ColorSlider channel="alpha" accessibilityLabel="Fill color opacity" /> : null}
  </View>
</ColorPicker>
```

## API

Parts: `ColorFields`, `ColorArea`, `ColorSlider`, `ColorTrigger`, `ColorSwatches`, `ColorCopy`, `ColorDropper`; `formatColor` writes the value the user picked in a format, and `inkOn` names the ink that reads on it. Behavior stays in [`nsh/base` ColorPicker](https://nsh.dev/elements/color-picker) parts.

| Part            | Props                                                                                                                                                                        | Description                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `ColorFields`   | `value`, `name`, `format`, `onFormatChange`, `alpha`                                                                                                                         | The fields of a color, with the format's menu.                      |
| `ColorArea`     | every `nsh/base` `ColorArea` prop                                                                                                                                            | The saturation and brightness area, wearing its look.               |
| `ColorSlider`   | every `nsh/base` `ColorSlider` prop                                                                                                                                          | A slider of one channel, wearing its look.                          |
| `ColorPanel`    | every `ColorFields` prop, `swatches`                                                                                                                                         | The fields with a row of swatches under them; inside `ColorPicker`. |
| `ColorPopover`  | `name`, `value`, `defaultValue`, `format`, `defaultFormat`, `alpha`, `disabled`, `style`, `testID`, `accessibilityState`, `onValueChange`, `onFormatChange`, `onValueCommit` | The panel wrapped in a field trigger.                               |
| `ColorTrigger`  | `open`, `value`, `disabled`, `testID`, `style`, `accessibilityState`                                                                                                         | The field that shows the color and opens the panel.                 |
| `ColorSwatches` | `colors`                                                                                                                                                                     | The row of swatches, one of them chosen.                            |
| `ColorCopy`     | `name`, `text`                                                                                                                                                               | Copies the value; a check shows for a moment.                       |
| `ColorDropper`  | `name`                                                                                                                                                                       | The system eyedropper, hidden where the platform has none.          |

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

### ColorPanel

<!-- api:ColorPanel -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `swatches`  | `readonly string[]`                            |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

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
