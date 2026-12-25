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

`Button` takes a label; `IconButton` and `RoundButton` take an icon alone. A main action with a menu of its variants in one control is a [Button group](/components/button-group) used as a split button.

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

Returning a Promise from `onPress` makes the button `pending` until it settles, rejection included; an explicit `pending` wins over the Promise. A rejection only ends the wait, so show the error yourself.

### Stays on? Use a Toggle

```tsx
<Toggle variant="outline" pressed={pinned()} onPressedChange={(pressed) => pinned.set(pressed)}>
  Pinned
</Toggle>
```

A button never stays on: for an on/off control (bold, pin, favorite, a filter) use a [Toggle](/components/toggle), and for one choice among several use [ToggleGroup](/components/toggle) or [SegmentedControl](/components/segmented-control).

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
| `variant`  | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"default"` |
| `size`     | `"sm" \| "md" \| "lg"`                                              | `"md"`      |
| `children` | `string \| JSX.Element`                                             |             |
| `onPress`  | `() => unknown`                                                     |             |
| `icon`     | `IconSource` (`IconNode` or an image source)                        |             |
| `pending`  | `boolean`                                                           | `false`     |

<!-- /api -->

A string child is the label and the button's name for screen readers; drawn children are named by the texts inside them, and `accessibilityLabel` wins. A test finds a string label as `role:button[Retry]`, and `buttonLabel` and `buttonGlyph` give drawn children the button's type and icon size.

- `pending` disables the button and keeps the label.
- When `onPress` returns a Promise the button is pending until it settles, rejection included; an explicit `pending` wins over that. `IconButton` and `RoundButton` do the same.
- `sm`, `md` and `lg` are the whole scale: 24 / 28 / 32 points with a pointer and 32 / 40 / 48 on a touch screen, where a hit slop makes the target 44. A pixel size is a geometry prop (`width`, `diameter`), not a size.
- `expanded` sets `aria-expanded`.

### IconButton

<!-- api:IconButton -->

| Prop                 | Type                                                   | Default   |
| -------------------- | ------------------------------------------------------ | --------- |
| `variant`            | `"ghost" \| "secondary" \| "outline" \| "destructive"` | `"ghost"` |
| `size`               | `"sm" \| "md" \| "lg"`                                 | `"md"`    |
| `onPress`            | `() => unknown`                                        |           |
| `icon`               | `IconSource` (`IconNode` or an image source)           |           |
| `pending`            | `boolean`                                              | `false`   |
| `accessibilityLabel` | `string` (required: an icon names nothing)             |           |
| `children`           | `JSX.Element`                                          |           |

<!-- /api -->

Pass an icon of your own as `children` and spread `iconButtonGlyph` on it. Sizes: 24 / 28 / 32 across with a pointer and 32 / 40 / 48 on a touch screen, where a hit slop makes the target 44. A bare square is `IconButton` at `size="sm"` and a bare text button is `Button` at `size="sm"`; there is no separate bare variant.

### RoundButton

<!-- api:RoundButton -->

| Prop                 | Type                                         | Default     |
| -------------------- | -------------------------------------------- | ----------- |
| `variant`            | `"default" \| "secondary"`                   | `"default"` |
| `size`               | `"sm" \| "md" \| "lg"`                       | `"md"`      |
| `diameter`           | `number`                                     |             |
| `onPress`            | `() => unknown`                              |             |
| `icon`               | `IconSource` (`IconNode` or an image source) |             |
| `pending`            | `boolean`                                    | `false`     |
| `accessibilityLabel` | `string` (required: an icon names nothing)   |             |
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

A string child wears a `Button` and takes its `variant`; anything else presses where it lies.
