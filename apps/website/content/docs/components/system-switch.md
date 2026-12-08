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

As a TSX module, added once per app — nothing is copied into it, and nothing is added to `nsh.json` either, because the module cannot draw the platform's control:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { SystemSwitch } from "shadcn-nsh/system-switch";
```

`shadcn-nsh` does not export `SystemSwitch`, and will not: a TSX install carries no `nshm`, so the platform's control is not in the build for it to draw. Copy the file in with the CLI, or keep the library's `Switch`.

## Usage

```tsx
import { SystemSwitch } from "@/components/ui/system-switch";
```

```tsx
<SystemSwitch checked={on()} onCheckedChange={(checked) => on.set(checked)}>
  Wi-Fi
</SystemSwitch>
```

Which control is drawn is decided once, when the module is first read: `platform.os` is `ios` or `android` and `nsh-system-controls` draws the platform's switch; on macOS, Windows, Linux and the web it is `null` and the library's `Switch` is drawn instead. An app writes one import and one set of props, and the phone has the system's switch.

The props are the library [`Switch`](/docs/components/switch)'s, so the same code with either import behaves the same. The contract is the system's too — `checked` in, `onCheckedChange(checked, details)` out — so a value the app holds never needs translating per platform.

## Examples

### Size

`size` is the library's: `sm` and `default` change the drawn switch's geometry. The platform's switch has one size, and ignores it.

```tsx
<SystemSwitch size="sm" checked={on()} onCheckedChange={(checked) => on.set(checked)} />
<SystemSwitch size="default" checked={on()} onCheckedChange={(checked) => on.set(checked)} />
```

### Disabled and checked

`checked` and `disabled` reach the platform's control as they are.

```tsx
<SystemSwitch checked={wifi()} onCheckedChange={(checked) => wifi.set(checked)} />
<SystemSwitch checked={false} disabled>
  Ask to join networks
</SystemSwitch>
```

### A settings row

The row is a `Field` in a row, and the switch carries its name, as with the library switch.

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

With no children the drawn switch is the whole control, and the platform's switch is its own target.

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

What the platform's switch honors is `checked`, `disabled`, `accessibilityLabel`, `accessibilityHint`, `accessibilityDescribedBy`, `onCheckedChange` and the host props (`style`, `class`, `testID`). The rest — `children`, `size`, `invalid`, `trackClass`, `trackStyle`, `thumbClass`, `thumbStyle`, `hitSlop`, `checkedStyle`, `focusVisibleStyle`, `disabledStyle` — draw the library's switch and are ignored where the platform draws its own. A screen with two platforms therefore styles the row, not the switch, and keeps a name in `accessibilityLabel`.

### SystemSwitch

<!-- api:SystemSwitch -->

<!-- /api -->

### What the platform's switch is

`nsh-system-controls`' `Switch` is a `UISwitch` on iOS and a Material 3 switch on Android, with the platform's own size, colors, animation and hit target. Its colors come from `nsh-system-controls`' style `accentColor`, then the theme's `primary`, then the platform's color: an app that wants its own tint sets `accentColor` on the switch through `style`.

### What the drawn switch is

Everywhere else, `SystemSwitch` is `Switch` from this library, so the look, geometry and motion are the theme's — see [Switch](/docs/components/switch). The placement is fixed when the module is read, so a page that switches platform at run time does not lose the control; the demo on this page runs on the web and draws the fallback for that reason.
