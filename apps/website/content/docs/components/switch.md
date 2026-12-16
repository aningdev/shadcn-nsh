---
title: Switch
description: An on / off switch whose thumb springs across a sunk track.
component: true
demo: switch
---

## Installation

```npm
npx shadcn-nsh@latest add switch
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Switch } from "shadcn-nsh/switch";
```

## Usage

A switch takes effect at once; a [Checkbox](/docs/components/checkbox) is a choice confirmed with a
form.

```tsx
import { Switch } from "@/components/ui/switch";
```

```tsx
<Switch checked={on()} onCheckedChange={(checked) => on.set(checked)}>
  Wi-Fi
</Switch>
```

Give the switch an `id` so a [Label](/docs/components/label) with `htmlFor` or a `FieldLabel` can
toggle it on press.

## Examples

### Size

```tsx
<Switch size="sm" checked={on()} onCheckedChange={(checked) => on.set(checked)} />
<Switch size="default" checked={on()} onCheckedChange={(checked) => on.set(checked)} />
<Switch size="lg" checked={on()} onCheckedChange={(checked) => on.set(checked)} />
```

### Disabled

```tsx
<Switch checked={false} disabled>
  <Text>Ask to join networks</Text>
</Switch>
```

### Thumb content

```tsx
<Switch checked={on()} onCheckedChange={(checked) => on.set(checked)} thumbContent="✓" />
<Switch
  checked={on()}
  onCheckedChange={(checked) => on.set(checked)}
  thumbContent={<Icon icon={Check} size={10} tint={colors.foreground} />}
/>
```

`thumbContent` takes a string or an element drawn on the thumb; it travels with the thumb whose
size the switch's `size` sets.

### In a row

```tsx
function WifiRow() {
  const row = listRow({ style: { flexDirection: "row-reverse" } });
  return (
    <Switch checked={wifi()} onCheckedChange={(checked) => wifi.set(checked)} {...row}>
      <RowDivider row={row} />
      <RowLabel label="Wi-Fi" />
    </Switch>
  );
}

<RowGroup>
  <WifiRow />
</RowGroup>;
```

### A settings row

```tsx
<Field orientation="horizontal">
  <FieldContent>
    <FieldLabel>Extract text from images</FieldLabel>
    <FieldDescription>Read the text in a screenshot you paste or open.</FieldDescription>
  </FieldContent>
  <Switch
    accessibilityLabel="Extract text from images"
    checked={extract()}
    onCheckedChange={(checked) => extract.set(checked)}
  />
</Field>
```

### Alone

```tsx
<Switch
  accessibilityLabel="Bluetooth"
  checked={bluetooth()}
  onCheckedChange={(checked) => bluetooth.set(checked)}
/>
```

## API

Every prop of [`nsh/base` Switch](https://nsh.dev/elements/switch) passes through. `trackClass`,
`trackStyle` and `thumbStyle` go over the look's, so an app's `class` restyles the track under its
own states while the thumb keeps the theme's travel.

`Switch` keeps its own value when `checked` is left out, starting from `defaultChecked`; a press or a tap on its label sets it and reports it in `onCheckedChange(checked, details)`, whose `details.reason` is `"itemPress"` for a label press and `"none"` when only `nsh/base` reported the change (the switch's own press, a key, a controller). It reports before it writes its own value, so `details.cancel()` keeps the old one while `checked` is not set.

| Part     | Props                                                                                                                                                                                               | Description                                                                                                                       |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `Switch` | `id`: `string`, `checked`, `defaultChecked`, `onCheckedChange(checked, details)`, `size`, `disabled`, `children`, `thumbContent`, `accessibilityLabel`, `hitSlop`, and every `nsh/base` Switch prop | An on / off switch; alone it fills the touch target's height with a hit slop, with children it is a row whose label is the target |

### Switch

<!-- api:Switch -->

| Prop              | Type                                                                     | Default     |
| ----------------- | ------------------------------------------------------------------------ | ----------- |
| `id`              | `string`                                                                 |             |
| `size`            | `"sm" \| "default" \| "lg"`                                              | `"default"` |
| `children`        | `string \| JSX.Element`                                                  |             |
| `thumbContent`    | `string \| JSX.Element`                                                  |             |
| `checked`         | `boolean`                                                                |             |
| `defaultChecked`  | `boolean`                                                                | `false`     |
| `onCheckedChange` | `(checked: boolean, details: ChangeDetails<SwitchChangeReason>) => void` |             |
| `invalid`         | `boolean`                                                                | `false`     |

<!-- /api -->

With children the whole row is the target and the label is read there; alone, the track is the
target, raised to 44 points on a touch screen (no slop is added to a row: it would reach into the
one next to it).

The track, its travel and its hover and press growth are the theme's `switch.*` slots — travel and
growth are classes paced by `motion.indicatorGlide`, so nothing on the page moves while they play —
and it is read as a switch that is on or off, set by the control itself.

A change a user makes plays the platform's selection feedback where `nsh/mobile` haptics are
available; a value the app sets never does. A disabled one fades to the theme's disabled opacity,
or, where the theme replaces the face instead, takes its disabled surface and ink — and an `invalid`
one turns its edge only: a switch has no invalid variant, and an open one keeps its destructive edge
rather than its checked one.

In the terminal the track is the character grid's: five columns by one row.

An app that wants the platform's own switch on iOS or Android adds
[`SystemSwitch`](/docs/components/system-switch) instead: it draws the system control where there
is one and this switch elsewhere, behind the same props.
