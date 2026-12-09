---
title: Button
description: A button, an icon button, and a round button.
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

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/lib/ui/icons";
```

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](../icons) for adding it and picking a size and color.

```tsx
<Button onPress={save}>Save</Button>
```

A main action and the menu of its variants, in one control, is a [Button group](./button-group) used as a split button.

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
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
```

A size is the theme's control height: 24 / 28 / 32 points with a pointer and 32 / 40 / 48 on a touch screen (Apple's 32 / 44 / 56), where a hit slop makes the target 44 points. `sm`, `default` and `lg` are the only values: a pixel size is a geometry prop (`width`, `diameter`), not a scale.

### Disabled

```tsx
<Button disabled>Save</Button>
```

### Selected

```tsx
<Button variant="secondary" selected={open()} onPress={toggle}>
  Filters
</Button>
```

### Expanded

A popup's trigger keeps the fill a pointer would add while the popup is open. `secondary`,
`outline` and `ghost` light; `default` and `destructive` keep their rest look, as in shadcn.
`PopoverTrigger` and `MenuTrigger` set this from their open state for a string child, and you
can set it on a `Button` you use as a trigger yourself. It is `nsh/base`'s prop: screen readers
hear the state as `aria-expanded`, and the look follows it.

```tsx
<Button variant="outline" expanded={open()}>
  Filters
</Button>
```

### With an icon

`icon` takes an icon — a lucide node, or an image source such as an `nsh-icon` set's — and draws it before the label, sized and tinted by the variant, the size and the state (a disabled filled button's icon dims with its label). The terminal draws no icons, so there it is the label alone.

```tsx
import { Plus } from "lucide";

<Button variant="secondary" icon={Plus} onPress={add}>
  New file
</Button>;
```

### Busy

A spinner in the icon's place (before the label when there is no icon), and no second press. A new icon, or the spinner, grows in on `motion.control`; with reduced motion it switches at once. The width follows the label at once: a layout animation would move every frame of the update, app-wide.

```tsx
<Button icon={Save} pending={saving()} onPress={save}>
  {saving() ? "Saving…" : "Save"}
</Button>
```

### Any content

A string is the label, and a child that changes (`{count()}` beside other children) is followed the same way. Anything else is drawn as given; `buttonLabel` and `buttonGlyph` give it the button's type and icon size. The label's ink and weight are the button's classes, which the label inherits: `<Button class="text-brand font-bold">` restyles it, `<Button selected class="selected:text-brand">` only while chosen, and a disabled button's label takes the theme's disabled ink the same way.

```tsx
<Button variant="secondary">
  <Badge>3</Badge>
  <Text style={buttonLabel()}>Updates</Text>
</Button>
```

### Names for screen readers

A string child is also the button's name for screen readers — they read the text it draws — so `<Button onPress={retry}>Retry</Button>` needs nothing else: a test finds it as `role:button[Retry]`. `accessibilityLabel` still wins when the name should differ from the visible text. Children drawn as given are named by the texts inside them; a button that draws no text needs the `accessibilityLabel` yourself, and an `IconButton` or `RoundButton` (an icon and no text) will not compile without one.

```tsx
<Button onPress={retry}>Retry</Button>
<IconButton accessibilityLabel="Retry the upload" icon={RotateCw} onPress={retry} />
```

### Icon button

A square icon-only button; `size` takes four: `xs` 20 points across with a pointer (32 on a touch
screen), `sm` 24 (36), `default` 28 (40) and `lg` 32 (44), where a hit slop makes the target 44
points and the icon grows with the square. `lg` is upstream's 32 pt tool square, for a rich text
toolbar; `xs` is a tab's close × beside a document's name. `selected` (a base prop) shows it as
chosen.

`icon` draws the icon (a lucide node, or an image source) in the look's size and tint: the chosen surface's ink while selected, the danger tone as
`destructive`; in the terminal, which draws no icons, the `accessibilityLabel` is its text. For an
icon of your own, pass it as `children` and spread `iconButtonGlyph` on it. A ghost icon button keeps the scale's metrics (28
points with 12 of padding at `default`, 32 and 16 at `lg`), so a bare square is `IconButton` with
`size="xs"`; a bare text button — a Dock header's Hide — is `size="sm"`; there is no separate bare
variant.

```tsx
<IconButton accessibilityLabel="Star" icon={Star} selected={starred()} onPress={toggle} />
<IconButton accessibilityLabel="Delete" icon={Trash} variant="destructive" onPress={remove} />
```

A tool in a rich text toolbar, at upstream's 32 pt:

```tsx
<IconButton accessibilityLabel="Bold" icon={Bold} size="lg" onPress={bold} />
```

### Round button

`size` is the scale (28 points at `default` with a pointer, 40 on a touch screen); `diameter` is an exact size where the scale is off.

```tsx
<RoundButton accessibilityLabel="Play" onPress={play}>
  <Icon icon={Play} fill {...roundButtonGlyph("default")} />
</RoundButton>
```

## API

| Part          | Props                                                                              | Description                                                                     |
| ------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `Button`      | `variant`, `size`, `icon`, `pending`, `expanded`, `accessibilityLabel`, `children` | A press that acts; a string child is the label and its name for screen readers. |
| `IconButton`  | `variant`, `size`, `icon`, `accessibilityLabel`, `children`                        | A square icon-only button; it will not compile without an `accessibilityLabel`. |
| `RoundButton` | `variant`, `size`, `diameter`, `icon`, `accessibilityLabel`, `children`            | A round icon-only button; `diameter` is an exact size where the scale is off.   |

### Button

<!-- api:Button -->

| Prop       | Type                                                                | Default     |
| ---------- | ------------------------------------------------------------------- | ----------- |
| `variant`  | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"default"` |
| `size`     | `"sm" \| "default" \| "lg"`                                         | `"default"` |
| `icon`     | `IconSource` (`IconNode` or an image source)                        |             |
| `pending`  | `boolean`                                                           | `false`     |
| `children` | `string \| JSX.Element`                                             |             |

<!-- /api -->

Every prop of [`nsh/base` Button](https://nsh.dev/elements/button) passes through. `style`, `hoverStyle`, `activeStyle`, `focusVisibleStyle` and `disabledStyle` go over the look's.

### IconButton

<!-- api:IconButton -->

| Prop                 | Type                                                   | Default     |
| -------------------- | ------------------------------------------------------ | ----------- |
| `variant`            | `"ghost" \| "secondary" \| "outline" \| "destructive"` | `"ghost"`   |
| `size`               | `"xs" \| "sm" \| "default" \| "lg"`                    | `"default"` |
| `accessibilityLabel` | `string` (required: an icon names nothing)             |             |
| `icon`               | `IconSource` (`IconNode` or an image source)           |             |
| `children`           | `JSX.Element`                                          |             |

<!-- /api -->

`selected` (a base prop) shows it as chosen. The square is the theme's control heights — 20 / 24 / 28 / 32 points across with a pointer, 28 / 32 / 40 / 48 on a touch screen (Apple's middle and large steps are 44 / 56) — and the icon grows with it.

### RoundButton

<!-- api:RoundButton -->

| Prop                 | Type                                         | Default     |
| -------------------- | -------------------------------------------- | ----------- |
| `variant`            | `"default" \| "secondary"`                   | `"default"` |
| `size`               | `"sm" \| "default" \| "lg"`                  | `"default"` |
| `diameter`           | `number`                                     |             |
| `icon`               | `IconSource` (`IconNode` or an image source) |             |
| `accessibilityLabel` | `string` (required: an icon names nothing)   |             |
| `children`           | `JSX.Element`                                |             |

<!-- /api -->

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
| `onPress`            | `() => void`                                                        |               |

<!-- /api -->
