---
title: Toggle
description: A two-state button, in three variants and three sizes, and a group of them.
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

A toggle is a button that stays pressed while a mode is on; a [Button](/docs/components/button)
acts once. A user change plays the platform's selection feedback where haptics are available; a
value the app sets does not.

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
<Toggle variant="tint">Bold</Toggle>
```

A `tint` is a chip: off it sits on a field's edge like an `outline`, on it takes a wash of the
theme's `primary` (`button.tint.{face,edge}`) instead of the chosen ground, and its label keeps the
text's ink in both states so a color emoji in it stays a picture; its glyph takes the `primary`
while on. An app may restyle either with its own `class`.

### Size

```tsx
<Toggle size="sm">Small</Toggle>
<Toggle size="default">Default</Toggle>
<Toggle size="lg">Large</Toggle>
```

### Disabled

```tsx
<Toggle disabled>Bold</Toggle>
<ToggleGroup disabled>
  <Toggle pressed={bold()}>B</Toggle>
  <Toggle pressed={italic()}>I</Toggle>
</ToggleGroup>
```

### Group

```tsx
<ToggleGroup>
  <Toggle pressed={bold()} onPressedChange={(pressed) => bold.set(pressed)}>
    Bold
  </Toggle>
</ToggleGroup>
```

### Vertical

```tsx
<ToggleGroup orientation="vertical">
  <Toggle pressed={bold()}>Bold</Toggle>
</ToggleGroup>
```

### Inside a Toolbar

```tsx
import { Toolbar } from "@/components/ui/toolbar";

<Toolbar>
  <ToggleGroup inset={false}>
    <Toggle pressed={bold()}>B</Toggle>
  </ToggleGroup>
</Toolbar>;
```

### Chips

```tsx
<ToggleGroup inset={false} style={{ gap: 8, flexWrap: "wrap", maxWidth: "100%" }}>
  <Toggle
    variant="tint"
    size="lg"
    pressed={chip() === "Orbit"}
    style={{ borderRadius: 999 }}
    onPressedChange={(pressed) => pressed && chip.set("Orbit")}
  >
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
  variant="tint"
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
prop of ToggleGroup, passes through. Both are controlled only: there is no `defaultPressed`, so the
app owns `pressed` and passes back what `onPressedChange(pressed, details)` reports. `details.reason`
is `"none"`, and `style`, `hoverStyle`, `activeStyle`, `focusVisibleStyle`, `pressedStyle` and
`disabledStyle` go over the look's.

| Part          | Props                                                                                                                                            | Description                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `Toggle`      | `variant`, `size`, `icon`, `iconFill`, `children`, and every `nsh/base` Toggle prop (`pressed`, `disabled`), `onPressedChange(pressed, details)` | A two-state button; a string child is its name for screen readers        |
| `ToggleGroup` | `orientation`, `inset`, and every `nsh/base` ToggleGroup prop                                                                                    | The inset track of `toolbarTrack` holding a row (or column) of `Toggle`s |

### Toggle

<!-- api:Toggle -->

| Prop              | Type                                                 | Default     |
| ----------------- | ---------------------------------------------------- | ----------- |
| `variant`         | `"default" \| "outline" \| "tint"`                   | `"default"` |
| `size`            | `"sm" \| "default" \| "lg"`                          | `"default"` |
| `text`            | `boolean`                                            |             |
| `icon`            | `IconSource`                                         |             |
| `iconFill`        | `boolean`                                            | `false`     |
| `children`        | `string \| JSX.Element`                              |             |
| `onPressedChange` | `(pressed: boolean, details: ChangeDetails) => void` |             |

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
icon drawn inside inherits, so an app's `class` overrides them: `text-primary` in both states,
`aria-pressed:text-primary` only while pressed. `icon` draws the glyph before a string label, in the
label's ink while pressed and muted while off; the terminal draws no icon, so an icon-only toggle
shows its `accessibilityLabel` there. `iconFill` fills that glyph (its `fill` while pressed) in
its own ink, so a pin or a star is one icon in two states. A disabled toggle takes no press or press feedback, dims to
the theme's disabled opacity (50% in the NSH Gallery theme) where the theme keeps its face, and
screen readers say it is dimmed.

### ToggleGroup

<!-- api:ToggleGroup -->

| Prop          | Type                         | Default        |
| ------------- | ---------------------------- | -------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` |
| `inset`       | `boolean`                    | `true`         |

<!-- /api -->

A group is one keyboard stop, with the arrow keys between its toggles, and it holds no value: the
app keeps the pressed one. `inset={false}` drops the track inside a `Toolbar` that already has one.
`disabled` on the group disables every toggle in it, and a `Field`'s `disabled` does the same. A row
of single-select capsules is a call site, not a part: `inset={false}`, a `gap` and
`borderRadius: 999` in each item's `style`, in a horizontal `Scroll` where the row does not fit; the
track's classes are the group's, so an app's `class` recolours it.
