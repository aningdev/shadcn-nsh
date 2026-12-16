---
title: SystemSwitch
description: The platform's own switch on iOS and Android, this library's Switch everywhere else.
component: true
demo: system-switch
---

## Installation

Adding it copies the component and a `lib/ui/nsh-system-controls.tsx` stand-in into the app, adds `nsh-system-controls` (`"targets": ["ios", "android"]`) into `nsh.json`, and aliases `nsh-system-controls` to that stand-in for macOS, Windows, Linux and the web so desktop, web and headless tests do not compile Rust; mobile builds link the native crate (`nsh-system-controls`).

```npm
npx shadcn-nsh@latest add system-switch
```

There is no TSX-module install: `shadcn-nsh` does not export `SystemSwitch`, because a TSX install
carries no `nshm` for the platform's control to draw. Copy the file in with the CLI, or keep the
library's [`Switch`](/docs/components/switch).

## Usage

```tsx
import { SystemSwitch } from "@/components/ui/system-switch";
```

```tsx
<Field orientation="horizontal">
  <FieldLabel>Wi-Fi</FieldLabel>
  <SystemSwitch
    accessibilityLabel="Wi-Fi"
    checked={on()}
    onCheckedChange={(checked) => on.set(checked)}
  />
</Field>
```

The platform's own switch on iOS and Android, this library's [`Switch`](/docs/components/switch)
everywhere else (a terminal on iOS or Android included), behind one set of props. Which one is drawn is decided once, when the module is
read, so an app writes one import and keeps its code.

It takes no children: a switch draws no label of its own. Its words go in a `FieldLabel` beside it
on every platform, and its `accessibilityLabel` says what it sets.

## Examples

### Size

The platform's switch has its own size, so `size` draws the library's switch only.

```tsx
<SystemSwitch size="sm" checked={on()} onCheckedChange={(checked) => on.set(checked)} />
<SystemSwitch size="default" checked={on()} onCheckedChange={(checked) => on.set(checked)} />
<SystemSwitch size="lg" checked={on()} onCheckedChange={(checked) => on.set(checked)} />
```

### Disabled and checked

```tsx
<SystemSwitch checked={wifi()} onCheckedChange={(checked) => wifi.set(checked)} />
<Field orientation="horizontal">
  <FieldLabel>Ask to join networks</FieldLabel>
  <SystemSwitch accessibilityLabel="Ask to join networks" checked={false} disabled />
</Field>
```

### A settings row

```tsx
<Field orientation="horizontal">
  <FieldContent>
    <FieldLabel>Wi-Fi</FieldLabel>
    <FieldDescription>Join networks you have used before.</FieldDescription>
  </FieldContent>
  <SystemSwitch
    accessibilityLabel="Wi-Fi"
    checked={wifi()}
    onCheckedChange={(checked) => wifi.set(checked)}
  />
</Field>
```

### Alone

```tsx
<SystemSwitch
  accessibilityLabel="Bluetooth"
  checked={bluetooth()}
  onCheckedChange={(checked) => bluetooth.set(checked)}
/>
```

## API

| Part           | Props                                                                                                                                                                                                | Description                                                                     |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `SystemSwitch` | `checked`, `defaultChecked`, `onCheckedChange(checked, details)`, `disabled`, `accessibilityLabel`, plus the drawn switch's `size`, `invalid`, `id`, `accessibilityHint`, `accessibilityDescribedBy` | An on / off switch: the platform's on iOS and Android, this library's elsewhere |

Every platform takes `checked`, `defaultChecked`, `onCheckedChange`, `disabled`, `accessibilityLabel` and the host props (`style`, `class`, `classList`, `testID`). The rest are the drawn switch's alone, and the platform's ignores them: `size`, `invalid`, `id`, `accessibilityHint`, `accessibilityDescribedBy`, and — because the platform's switch starts off until it is pressed — `defaultChecked` too, which `checked` alone sets there. A screen with two platforms therefore styles the row, not the switch, and keeps a name in `accessibilityLabel`. The system's switch draws no label of its own, so the name goes in a `FieldLabel` beside it, and a tint of the app's goes on `style` as `accentColor` — unset, the system's own colour stands.

### SystemSwitch

<!-- api:SystemSwitch -->

| Prop                       | Type                                                                     | Default     |
| -------------------------- | ------------------------------------------------------------------------ | ----------- |
| `checked`                  | `boolean`                                                                |             |
| `defaultChecked`           | `boolean`                                                                | `false`     |
| `onCheckedChange`          | `(checked: boolean, details: ChangeDetails<SwitchChangeReason>) => void` |             |
| `disabled`                 | `boolean`                                                                |             |
| `size`                     | `"sm" \| "default" \| "lg"`                                              | `"default"` |
| `invalid`                  | `boolean`                                                                | `false`     |
| `accessibilityLabel`       | `string \| null`                                                         |             |
| `accessibilityHint`        | `string \| null`                                                         |             |
| `accessibilityDescribedBy` | `ViewRef \| null`                                                        |             |
| `id`                       | `string`                                                                 |             |
| `class`                    | `string`                                                                 |             |
| `classList`                | `Record<string, boolean \| null \| undefined>`                           |             |
| `style`                    | `StyleProp<ViewStyle>`                                                   |             |
| `testID`                   | `string`                                                                 |             |

<!-- /api -->
