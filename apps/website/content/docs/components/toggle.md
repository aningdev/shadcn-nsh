---
title: Toggle
description: A two-state button, in three variants and three sizes, and a group of them.
related: [button]
component: true
demo: toggle
---

## Installation

```npm
npx shadcn-nsh@latest add toggle
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Toggle } from "shadcn-nsh/toggle";
```

## Usage

```tsx
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
```

```tsx
<Toggle pressed={on()} onPressedChange={(pressed) => on.set(pressed)}>
  Bold
</Toggle>
```

A toggle stays pressed while a mode is on; a [Button](/components/button) acts once. A user
change plays the platform's selection feedback where haptics are available; a value the app sets
does not.

```tsx
<ToggleGroup multiple value={marks()} onValueChange={(next) => marks.set(next)}>
  <Toggle value="bold">Bold</Toggle>
  <Toggle value="italic">Italic</Toggle>
</ToggleGroup>
```

## Composition

Use the following composition to build a `Toggle`:

```text
Toggle

ToggleGroup
└── Toggle
```

## Examples

### Variant

```tsx
<Toggle>Bold</Toggle>
<Toggle variant="outline">Bold</Toggle>
<Toggle variant="tinted">Bold</Toggle>
```

### Tone

```tsx
<Toggle tone="success">Copied</Toggle>
<Toggle tone="primary" defaultPressed>Liked</Toggle>
```

`tone` shows only while the toggle is pressed.

### Size

```tsx
<Toggle size="sm">Small</Toggle>
<Toggle size="md">md</Toggle>
<Toggle size="lg">Large</Toggle>
```

### Disabled

```tsx
<Toggle disabled>Bold</Toggle>
<ToggleGroup disabled multiple value={marks()} onValueChange={(next) => marks.set(next)}>
  <Toggle value="bold">B</Toggle>
  <Toggle value="italic">I</Toggle>
</ToggleGroup>
```

### Group

```tsx
<ToggleGroup
  deselectable={false}
  value={[align()]}
  onValueChange={(next) => next[0] && align.set(next[0])}
>
  <Toggle value="left">Left</Toggle>
  <Toggle value="center">Center</Toggle>
  <Toggle value="right">Right</Toggle>
</ToggleGroup>
```

In a group a toggle takes `value`; its own `pressed` is not read.

### Vertical

```tsx
<ToggleGroup
  orientation="vertical"
  value={[tool()]}
  onValueChange={(next) => next[0] && tool.set(next[0])}
>
  <Toggle value="pen">Pen</Toggle>
  <Toggle value="hand">Hand</Toggle>
</ToggleGroup>
```

### Inside a Toolbar

```tsx
import { Toolbar } from "@/components/ui/toolbar";

<Toolbar>
  <ToggleGroup inset={false} multiple value={marks()} onValueChange={(next) => marks.set(next)}>
    <Toggle value="bold">B</Toggle>
  </ToggleGroup>
</Toolbar>;
```

### Chips

```tsx
<ToggleGroup
  inset={false}
  deselectable={false}
  value={[chip()]}
  onValueChange={(next) => next[0] && chip.set(next[0])}
  style={{ gap: 8, flexWrap: "wrap", maxWidth: "100%" }}
>
  <Toggle value="Orbit" variant="tinted" size="lg" style={{ borderRadius: 999 }}>
    Orbit
  </Toggle>
</ToggleGroup>
```

### Pressed

```tsx
<Toggle pressed={on()} onPressedChange={(pressed) => on.set(pressed)}>
  Bold
</Toggle>
```

### Icon

```tsx
<Toggle pressed={pinned()} icon={Pin} onPressedChange={(pressed) => pinned.set(pressed)}>
  Pin
</Toggle>
<Toggle
  pressed={bold()}
  icon={Bold}
  accessibilityLabel="Bold"
  onPressedChange={(pressed) => bold.set(pressed)}
/>
<Toggle
  variant="tinted"
  text
  icon={Star}
  iconFill
  accessibilityLabel="Star"
  pressed={starred()}
  onPressedChange={(pressed) => starred.set(pressed)}
>
  {starred() ? "Starred" : "Star"}
</Toggle>
```

`iconFill` fills the icon while pressed.

## API

Every [`nsh/base` Toggle](https://nsh.dev/elements/toggle) prop except `onChange`, and every
ToggleGroup prop except `axis`, passes through. Both work controlled or uncontrolled: `Toggle`
takes `pressed` (or `defaultPressed`) and reports `onPressedChange(pressed, details)`;
`ToggleGroup` takes `value` (or `defaultValue`) and reports the whole value through
`onValueChange`. `details.reason` is `"none"`, and `style`, `hoverStyle`, `activeStyle`,
`focusVisibleStyle`, `pressedStyle` and `disabledStyle` override the component's styles.

| Part          | Props                                                                                                                                                                               | Description                                                            |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `Toggle`      | `variant`, `size`, `tone`, `icon`, `iconFill`, `value`, `children`, and every `nsh/base` Toggle prop (`pressed`, `disabled`), `defaultPressed`, `onPressedChange(pressed, details)` | A two-state button; a string child is its name for screen readers      |
| `ToggleGroup` | `value`, `defaultValue`, `multiple`, `deselectable`, `orientation`, `inset`, `onValueChange`, and every `nsh/base` ToggleGroup prop                                                 | The inset track of `toolbarTrack` holding a row (or column) of toggles |

### Toggle

<!-- api:Toggle -->

| Prop              | Type                                                 | Default     |
| ----------------- | ---------------------------------------------------- | ----------- |
| `defaultPressed`  | `boolean`                                            | `false`     |
| `variant`         | `"ghost" \| "outline" \| "tinted"`                   | `"ghost"`   |
| `size`            | `"sm" \| "md" \| "lg"`                               | `"md"`      |
| `tone`            | `Live<Tone \| undefined>`                            | `undefined` |
| `text`            | `boolean`                                            |             |
| `icon`            | `IconSource`                                         |             |
| `iconFill`        | `boolean`                                            | `false`     |
| `children`        | `string \| JSX.Element`                              |             |
| `onPressedChange` | `(pressed: boolean, details: ChangeDetails) => void` |             |
| `value`           | `string`                                             |             |

<!-- /api -->

- A string child is also the screen reader name; `accessibilityLabel` overrides it, and an icon-only toggle needs one.
- With no child the toggle is square; `text` gives a label drawn as children the padded row.
- `toggleLabel` and `toggleGlyph` give a label or icon you draw yourself the toggle's classes; `toggleSizes` holds the side, icon and label a size reads.
- `icon` draws the glyph before a string label.
- A disabled toggle takes no press or press feedback; screen readers report it as dimmed.

### ToggleGroup

<!-- api:ToggleGroup -->

| Prop            | Type                                                                         | Default        |
| --------------- | ---------------------------------------------------------------------------- | -------------- |
| `value`         | `string[]`                                                                   |                |
| `defaultValue`  | `string[]`                                                                   | `[]`           |
| `onValueChange` | `(value: string[], details: ChangeDetails<ToggleGroupChangeReason>) => void` |                |
| `multiple`      | `boolean`                                                                    | `false`        |
| `deselectable`  | `boolean`                                                                    | `true`         |
| `orientation`   | `"horizontal" \| "vertical"`                                                 | `"horizontal"` |
| `inset`         | `boolean`                                                                    | `true`         |

<!-- /api -->

- The group is one keyboard stop; arrow keys move between its toggles. A toggle is pressed when `value` names it.
- In a `multiple` group a press adds or drops the value; otherwise it replaces `value`. `deselectable` controls whether a press can leave the group empty.
- `value` is controlled or `defaultValue` is not; `onValueChange` reports the whole next value.
- `inset={false}` drops the track inside a `Toolbar` that already has one.
- `disabled` on the group disables every toggle in it; a `Field`'s `disabled` does the same.
