---
title: Toggle
description: A two-state button, in two variants and three sizes, and a group of them.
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

Where `nsh/mobile` haptics are available, a user change plays the platform's selection feedback; a value the app sets never does.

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
```

### Size

```tsx
<Toggle size="sm">Small</Toggle>
<Toggle size="default">Default</Toggle>
<Toggle size="lg">Large</Toggle>
```

A size is a step of the theme's own scales: its `side` the three heights (`dimension.size.height`),
its `icon` the three icons (`dimension.icon`), its label the `detail`, `body` and `label` type roles.
The NSH Gallery theme's heights are 24 / 28 / 32 points with a pointer and 32 / 40 / 48 on a touch
screen, where a hit slop makes the target 44 points.

### Disabled

`disabled` on a `Toggle` locks that one. `disabled` on a `ToggleGroup` locks every toggle in it —
the base bar hands its lock down, so no child needs its own `disabled`. A disabled toggle takes no
press, leaves the arrow keys' walk and reads as disabled to screen readers; it dims to 50%
(`disabledStyle`).

```tsx
<Toggle disabled>Bold</Toggle>
<ToggleGroup disabled>
  <Toggle pressed={bold()}>B</Toggle>
  <Toggle pressed={italic()}>I</Toggle>
</ToggleGroup>
```

### Group

A group is one toolbar for screen readers: one stop of the keyboard focus, arrow keys between its toggles. The default wears the inset track.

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

`inset={false}` skips the track when a parent `Toolbar` already wears it.

### Chips

A row of single-select capsules is a recipe, not a part. shadcn/ui has no capsule axis on `ToggleGroup`; where it wants one it puts `rounded-full` on the items. Here the same call-site `style` does it: `inset={false}` drops the track, `gap` spaces the chips, and `borderRadius: 999` makes the capsule. A capsule is geometry, not a theme role (`shape.control` is the corner of a badge), so the radius is the full one. The base group holds no value: the app presses the chip asked for and keeps the chosen one pressed. For a row that scrolls, put the group in a horizontal `Scroll`.

```tsx
<ToggleGroup inset={false} style={{ gap: 8, flexWrap: "wrap", maxWidth: "100%" }}>
  <Toggle
    variant="outline"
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

`icon` draws the toggle's glyph before its label: `toggleGlyph`'s size, in the label's color while
pressed and `mutedForeground`'s while not, for a lucide `IconNode` or an image source (a set's SVG
`data:` URI). With a string child the row is icon then label, and `text` is already on; with no
child the toggle is square, and `accessibilityLabel` names it. The terminal draws no icon: an
icon-only toggle shows its `accessibilityLabel` there instead.

```tsx
<Toggle pressed={pinned()} icon={Pin} onPressedChange={(pressed) => pinned.set(pressed)}>
  Pin
</Toggle>
<Toggle pressed={bold()} icon={Bold} accessibilityLabel="Bold" onPressedChange={(pressed) => bold.set(pressed)} />
```

### Names for screen readers

A string child is the toggle's name for screen readers, and `accessibilityLabel` wins when it should differ from the visible label. An `icon` is not a name: an icon-only toggle needs `accessibilityLabel`. Children drawn as given are named by the texts inside them.

## API

Every prop of [`nsh/base` Toggle](https://nsh.dev/elements/toggle) besides `onChange`, and every prop of ToggleGroup, passes through. `style`, `hoverStyle`, `activeStyle`, `focusVisibleStyle`, `pressedStyle` and `disabledStyle` go over the look's.

`Toggle` and `ToggleGroup` are controlled only (nsh/base): there is no `defaultPressed`, so the app owns `pressed` and passes back what `onPressedChange(pressed, details)` reports; `details.reason` says why.

| Part          | Props                                                                                                                                | Description                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `Toggle`      | `variant`, `size`, `icon`, `children`, and every `nsh/base` Toggle prop (`pressed`, `disabled`), `onPressedChange(pressed, details)` | A two-state button; a string child is its name for screen readers        |
| `ToggleGroup` | `orientation`, `inset`, and every `nsh/base` ToggleGroup prop                                                                        | The inset track of `toolbarTrack` holding a row (or column) of `Toggle`s |

### Toggle

<!-- api:Toggle -->

| Prop              | Type                                                 | Default     |
| ----------------- | ---------------------------------------------------- | ----------- |
| `variant`         | `"default" \| "outline"`                             | `"default"` |
| `size`            | `"sm" \| "default" \| "lg"`                          | `"default"` |
| `text`            | `boolean`                                            |             |
| `icon`            | `IconSource`                                         |             |
| `children`        | `string \| JSX.Element`                              |             |
| `onPressedChange` | `(pressed: boolean, details: ChangeDetails) => void` |             |

<!-- /api -->

### ToggleGroup

<!-- api:ToggleGroup -->

| Prop          | Type                         | Default        |
| ------------- | ---------------------------- | -------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` |
| `inset`       | `boolean`                    | `true`         |

<!-- /api -->

`toggleLabel` and `toggleGlyph` are the label and glyph of a toggle of the same options, for text and
an icon you draw yourself (`<Icon {...toggleGlyph(pressed)} />`). The label's type is all `toggleLabel`
sets: its ink and weight are the toggle's own, classes the label inherits, so `<Toggle class="text-brand">`
restyles it in both states and `<Toggle class="aria-pressed:text-brand">` only while pressed. `toggleSizes` is the table a size
reads — `side`, `icon` and `text` from the theme's height, icon and type scales, its `pad` the
toggle's own (compact with a pointer, roomier on a touch screen) — and stays exported for a
container that measures its own tools (`Toolbar` budgets its folding by the default side). The look
itself is private: `Toggle` wears it.
