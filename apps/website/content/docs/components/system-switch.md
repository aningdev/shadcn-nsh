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
<SystemSwitch checked={on()} onCheckedChange={(checked) => on.set(checked)}>
  Wi-Fi
</SystemSwitch>
```

The platform's own switch on iOS and Android, this library's [`Switch`](/docs/components/switch)
everywhere else, behind one set of props. Which one is drawn is decided once, when the module is
read, so an app writes one import and keeps its code.

## Examples

### Size

```tsx
<SystemSwitch size="sm" checked={on()} onCheckedChange={(checked) => on.set(checked)} />
<SystemSwitch size="default" checked={on()} onCheckedChange={(checked) => on.set(checked)} />
```

### Disabled and checked

```tsx
<SystemSwitch checked={wifi()} onCheckedChange={(checked) => wifi.set(checked)} />
<SystemSwitch checked={false} disabled>
  Ask to join networks
</SystemSwitch>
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

| Part           | Props                                                                                                                                                           | Description                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `SystemSwitch` | every [`Switch`](/docs/components/switch) prop: `checked`, `disabled`, `children`, `size`, `invalid`, `accessibilityLabel`, `onCheckedChange(checked, details)` | An on / off switch: the platform's on iOS and Android, this library's elsewhere |

What the platform's switch honors is `checked`, `disabled`, `accessibilityLabel`, `accessibilityHint`, `accessibilityDescribedBy`, `onCheckedChange` and the host props (`style`, `class`, `testID`). The rest — `children`, `size`, `invalid`, `trackClass`, `trackStyle`, `thumbClass`, `thumbStyle`, `hitSlop`, `checkedStyle`, `focusVisibleStyle`, `disabledStyle` — draw the library's switch and are ignored where the platform draws its own. A screen with two platforms therefore styles the row, not the switch, and keeps a name in `accessibilityLabel`. The system's switch draws no label of its own, so the name goes in a `FieldLabel` beside it, and a tint of the app's goes on `style` as `accentColor` — unset, the system's own colour stands.

### SystemSwitch

<!-- api:SystemSwitch -->

<!-- /api -->
