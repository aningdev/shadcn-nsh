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

A toggle is a button that stays pressed while a mode is on; a [Button](/components/button)
acts once. A user change plays the platform's selection feedback where haptics are available; a
value the app sets does not.

A group turns toggles into a choice: it says which of them are pressed, whether several can be at
once, and whether a press can clear the one that is.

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

`ghost` (the default) has no fill and no edge while off and takes the chosen ground while on. A `tinted` toggle
is a chip: off it sits on a field's edge like an `outline`, on it takes a wash of the
theme's `primary` (`button.tinted.{face,edge}`) instead of the chosen ground, and its label keeps the
text's ink in both states so a color emoji in it stays a picture; its glyph takes the `primary`
while on. An app may restyle either with its own `class`.

### Tone

```tsx
<Toggle tone="success">Copied</Toggle>
<Toggle tone="primary" defaultPressed>Liked</Toggle>
```

`tone` gives the pressed state a semantic tone: its tint fills the toggle and its ink colours
the label and glyph while pressed, matching the theme's `Tone` palette (`neutral`, `primary`,
`info`, `success`, `warning`, `destructive`). Without it, pressed takes the theme's chosen ground
(`control("button").pressed`). The off state keeps the variant's look.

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

Inside a group a toggle is pressed when the group's `value` names it, so it carries only its
`value`; `pressed` is the toggle's own and the group does not read it.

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

`iconFill` fills the icon in its own ink while pressed, so one glyph draws both states — a star
outlined until it is on — rather than two icons.

## API

Every prop of [`nsh/base` Toggle](https://nsh.dev/elements/toggle) besides `onChange`, and every
prop of ToggleGroup besides `axis`, passes through. Both are controlled and uncontrolled: a `Toggle`
takes `pressed` (or `defaultPressed` when it keeps its own state) and passes back what
`onPressedChange(pressed, details)` reports, while a
`ToggleGroup` takes `value` (or `defaultValue`) and reports the whole `value` through
`onValueChange`, so the app never assembles it. `details.reason` is `"none"`, and `style`,
`hoverStyle`, `activeStyle`, `focusVisibleStyle`, `pressedStyle` and `disabledStyle` go over the
look's.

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

With a string child the label is also the toggle's name for screen readers; `accessibilityLabel`
wins when it should differ, and an icon-only toggle needs it. With no child the toggle is square;
`text` gives a label drawn as children the padded row. `toggleLabel` and `toggleGlyph` give that
label and glyph to an icon or text you draw yourself; `toggleSizes` holds the side, icon and label a
size reads.

A size is a step of the theme's scales: its side the three control heights — 24 / 28 / 32 points
with a pointer and 32 / 40 / 48 on a touch screen, where a hit slop makes the target 44 — its icon
the theme's icon steps, its label the `detail`, `body` and `label` type roles. The ground, the
label's ink and its weight are the toggle's classes (`aria-pressed:` while on), which a label or an
icon drawn inside inherits, so an app's `class` overrides them: `text-primary-ink` in both states,
`aria-pressed:text-primary-ink` only while pressed. `icon` draws the glyph before a string label, in the
label's ink while pressed and muted while off; the terminal draws no icon, so an icon-only toggle
shows its `accessibilityLabel` there. `iconFill` fills that glyph (its `fill` while pressed) in
its own ink, so a pin or a star is one icon in two states. A disabled toggle takes no press or press feedback, dims to
the theme's disabled opacity (50% in the NSH Gallery theme) where the theme keeps its face, and
screen readers say it is dimmed.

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

A group is one keyboard stop, with the arrow keys between its toggles, and it holds the choice: a
toggle is pressed when `value` names it, one press of a `multiple` group adds or drops that value
and of the other kind replaces `value`; `deselectable` says whether a press can leave it empty.
`value` is controlled or `defaultValue` is not, and `onValueChange` reports the whole next value.
`inset={false}` drops the track inside a `Toolbar` that already has one. `disabled` on the group
disables every toggle in it, and a `Field`'s `disabled` does the same. A row of single-select
capsules is a call site, not a part: `inset={false}`, a `gap` and `borderRadius: 999` in each item's
`style`, in a horizontal `Scroll` where the row does not fit; the track's classes are the group's,
so an app's `class` recolours it.
