---
title: Button
description: A button, an icon button, and a round button.
related: [button-group, segmented-control, toggle]
component: true
demo: button
---

## Installation

```npm
npx shadcn-nsh@latest add button
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Button } from "shadcn-nsh/button";
```

## Usage

A button presses to act: `Button` for a label, `IconButton` and `RoundButton` for an icon alone. A
main action with the menu of its variants in one control is a [Button group](/components/button-group) used as
a split button.

```tsx
import { Button, IconButton, RoundButton } from "@/components/ui/button";
import { Icon } from "@/lib/ui/icons";
```

```tsx
<Button onPress={save}>Save</Button>
```

`IconButton` and `RoundButton` will not compile without an `accessibilityLabel`.

## Examples

### Variant

```tsx
<Button variant="default">Save</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Skip</Button>
<Button variant="destructive">Delete</Button>
```

### Size

```tsx
<Button variant="secondary" size="sm">
  Small
</Button>
<Button variant="secondary" size="md">
  Regular
</Button>
<Button variant="secondary" size="lg">
  Large
</Button>
```

### Disabled

```tsx
<Button disabled>Save</Button>
```

### Loading

Return a Promise from `onPress` and the button shows `pending` — a spinner in the icon's place, busy,
and no second press — until it settles. A rejection only ends the wait: there is no error look, so
show the error yourself.

```tsx
<Button
  icon={Save}
  onPress={async () => {
    await save();
  }}
>
  Save
</Button>
```

The leading icon and spinner cross-fade through `Swap`, so an interrupted pending state continues
from where it is instead of restarting. An explicit `pending` still wins (`pending={false}` forces
it off) for work the button does not start.

### Stays on? Use a Toggle

A button only acts: its states are hover, press, focus, `disabled`, `pending` and `expanded`. It has no `selected` or `pressed` look and never stays on. A control that stays on or off (bold, pin, favorite, a filter) is a [Toggle](/components/toggle), and one choice among several is a [ToggleGroup](/components/toggle) or [SegmentedControl](/components/segmented-control):

```tsx
<Toggle variant="outline" pressed={pinned()} onPressedChange={(pressed) => pinned.set(pressed)}>
  Pinned
</Toggle>
```

### Expanded

```tsx
<Button variant="outline" expanded={open()}>
  Filters
</Button>
```

### With an icon

```tsx
import { Plus } from "lucide";

<Button variant="secondary" icon={Plus} onPress={add}>
  New file
</Button>;
```

### Any content

```tsx
<Button variant="secondary">
  <Badge>3</Badge>
  <Text style={buttonLabel()}>Updates</Text>
</Button>
```

### Icon button

```tsx
<IconButton accessibilityLabel="Search" icon={Search} onPress={search} />
<IconButton accessibilityLabel="Delete" icon={Trash} variant="destructive" onPress={remove} />
<IconButton accessibilityLabel="Bold" icon={Bold} size="lg" onPress={bold} />
```

### Round button

```tsx
<RoundButton accessibilityLabel="Play" icon={Play} onPress={play} />
<RoundButton accessibilityLabel="Plus" variant="secondary" icon={Plus} onPress={add} />
```

## API

Every prop of [`nsh/base` Button](https://nsh.dev/elements/button) passes through. `style`,
`hoverStyle`, `activeStyle`, `focusVisibleStyle` and `disabledStyle` go over the look's.

| Part          | Props                                                                              | Description                                                                     |
| ------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `Button`      | `variant`, `size`, `icon`, `pending`, `expanded`, `accessibilityLabel`, `children` | A press that acts; a string child is the label and its name for screen readers. |
| `IconButton`  | `variant`, `size`, `icon`, `pending`, `accessibilityLabel`, `children`             | A square icon-only button; it will not compile without an `accessibilityLabel`. |
| `RoundButton` | `variant`, `size`, `diameter`, `icon`, `pending`, `accessibilityLabel`, `children` | A round icon-only button; `diameter` is an exact size where the scale is off.   |
| `Action`      | `children`, `variant`, `disabled`, `onPress`, `accessibilityLabel`                 | A press that is a `Button` for a string child, and presses where it lies else.  |

### Button

<!-- api:Button -->

| Prop       | Type                                                                | Default     |
| ---------- | ------------------------------------------------------------------- | ----------- |
| `onPress`  | `() => unknown`                                                     |             |
| `variant`  | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"default"` |
| `size`     | `"sm" \| "md" \| "lg"`                                              | `"md"`      |
| `icon`     | `IconSource` (`IconNode` or an image source)                        |             |
| `pending`  | `boolean`                                                           | `false`     |
| `children` | `string \| JSX.Element`                                             |             |

<!-- /api -->

`secondary` is a neutral fill, raised with an edge and a shadow in NSH Gallery, and `outline` an edge with no fill.

A string child is the label and the button's name for screen readers; drawn children are named by
the texts inside them, and `accessibilityLabel` wins — a test finds a string label as
`role:button[Retry]`. `buttonLabel` and `buttonGlyph` give drawn children the button's type and icon
size; the label's ink and weight are the button's classes, which it inherits, so `class="text-primary-ink"`
restyles it, and a disabled button's ink wins while it is
disabled. `pending` draws a spinner in the icon's place, takes no second press and does not dim the
button. When `onPress` returns a Promise the button is pending until it settles, rejection included;
an explicit `pending` wins over that. `IconButton` and `RoundButton` do the same. `icon` is sized
and tinted by the variant, the size and the state; the terminal draws no
icon. `sm`, `md` and `lg` are the whole scale — 24 / 28 / 32 points with a pointer and 32 / 40 /
48 on a touch screen, where a hit slop makes the target 44 — because a pixel size is a geometry prop
(`width`, `diameter`), not a size. `expanded` keeps the hover fill while the button's popup is open —
on `secondary`, `outline` and `ghost`; `default` and `destructive` keep their rest look — and reads
as `aria-expanded`.

### IconButton

<!-- api:IconButton -->

| Prop                 | Type                                                   | Default   |
| -------------------- | ------------------------------------------------------ | --------- |
| `onPress`            | `() => unknown`                                        |           |
| `variant`            | `"ghost" \| "secondary" \| "outline" \| "destructive"` | `"ghost"` |
| `size`               | `"sm" \| "md" \| "lg"`                                 | `"md"`    |
| `accessibilityLabel` | `string` (required: an icon names nothing)             |           |
| `icon`               | `IconSource` (`IconNode` or an image source)           |           |
| `pending`            | `boolean`                                              | `false`   |
| `children`           | `JSX.Element`                                          |           |

<!-- /api -->

`icon` is drawn in the look's size and tint: the danger tone as `destructive`, the text's ink
otherwise. Pass an icon of your own as `children` and spread `iconButtonGlyph` on it; the
square is the theme's control height at `size` — 24 / 28 / 32 across with a pointer and 32 / 40
/ 48 on a touch screen, where a hit slop makes the target 44. A bare square is `IconButton` at
`size="sm"` and a bare text button is `Button` at `size="sm"`; there is no separate bare variant,
and in the terminal the `accessibilityLabel` is its text.

### RoundButton

<!-- api:RoundButton -->

| Prop                 | Type                                         | Default     |
| -------------------- | -------------------------------------------- | ----------- |
| `onPress`            | `() => unknown`                              |             |
| `variant`            | `"default" \| "secondary"`                   | `"default"` |
| `size`               | `"sm" \| "md" \| "lg"`                       | `"md"`      |
| `diameter`           | `number`                                     |             |
| `icon`               | `IconSource` (`IconNode` or an image source) |             |
| `accessibilityLabel` | `string` (required: an icon names nothing)   |             |
| `pending`            | `boolean`                                    | `false`     |
| `children`           | `JSX.Element`                                |             |

<!-- /api -->

`size` is the scale; `diameter` sets an exact size. A filled or custom icon is a `children` icon,
spread with `roundButtonGlyph`.

### Action

<!-- api:Action -->

| Prop                 | Type                                                                | Default       |
| -------------------- | ------------------------------------------------------------------- | ------------- |
| `children`           | `string \| JSX.Element`                                             |               |
| `accessibilityLabel` | `string \| null`                                                    |               |
| `accessibilityHint`  | `string \| null`                                                    |               |
| `role`               | `ViewProps["role"] \| null`                                         |               |
| `variant`            | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"secondary"` |
| `disabled`           | `boolean`                                                           |               |
| `onPress`            | `() => unknown`                                                     |               |

<!-- /api -->

A string child wears a `Button` and takes its `variant`; anything else presses where it lies, which
is what a popup's trigger needs.
