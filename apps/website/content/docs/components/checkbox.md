---
title: Checkbox
description: A sunk box that fills in citrus, with a check or a dash springing in.
component: true
demo: checkbox
---

## Installation

```npm
npx shadcn-nsh@latest add checkbox
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Checkbox } from "shadcn-nsh/checkbox";
```

## Usage

A checkbox is a choice confirmed with a form; a [Switch](/docs/components/switch) takes effect at
once.

```tsx
import { Checkbox } from "@/components/ui/checkbox";
```

```tsx
<Checkbox checked={on()} onCheckedChange={(checked) => on.set(checked)}>
  Photos
</Checkbox>
```

Give the box an `id` so a [Label](/docs/components/label) with `htmlFor` or a `FieldLabel` can
toggle it on press through its own change handler.

## Examples

### Variant

```tsx
<Checkbox variant="tile" checked={on()} onCheckedChange={(checked) => on.set(checked)}>
  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
    <Text style={{ fontWeight: "600" }}>Photos</Text>
    <Text>2,418 items · 6.1 GB</Text>
  </View>
</Checkbox>
```

### Size

```tsx
<Checkbox size="sm">Small</Checkbox>
<Checkbox size="default">Regular</Checkbox>
<Checkbox size="lg">Large</Checkbox>
```

### Disabled

```tsx
<Checkbox checked disabled>
  System settings
</Checkbox>
```

### Round

```tsx
<Checkbox round checked>
  Round
</Checkbox>
```

### Indeterminate

```tsx
<Checkbox
  checked={some() ? "indeterminate" : all()}
  onCheckedChange={(checked) => selectAll(checked)}
>
  Back up everything
</Checkbox>
```

## API

Every prop of [`nsh/base` Checkbox](https://nsh.dev/elements/checkbox) except `checked`,
`indeterminate` and `onChange` passes through. `indicatorClass` and `indicatorStyle` go over the
look's.

| Part           | Props                                                                                                                                                                                                                                            | Description                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `Checkbox`     | `id`, `checked`: `boolean \| "indeterminate" \| null`, `onCheckedChange(checked, details)`, `variant`: `"default"` (a box beside the label) or `"tile"` (the whole surface), `size`: `"sm"` 0.8, `"default"` 1, `"lg"` 1.25, `round`, `children` | The box of the theme's choice recipe, filling as it is checked, or a choice card; the row is the group it sinks with. |
| `CheckboxMark` | `mark`: `"check" \| "dash" \| null`, `scale`, `round`                                                                                                                                                                                            | The check or the dash that springs into a box you draw yourself (`@/lib/ui/choice`).                                  |

### Checkbox

<!-- api:Checkbox -->

| Prop              | Type                                                                    | Default     |
| ----------------- | ----------------------------------------------------------------------- | ----------- |
| `id`              | `string`                                                                |             |
| `checked`         | `boolean \| "indeterminate" \| null`                                    |             |
| `onCheckedChange` | `(checked: boolean \| "indeterminate", details: ChangeDetails) => void` |             |
| `variant`         | `ChoiceVariant`                                                         | `"default"` |
| `size`            | `ChoiceSize`                                                            | `"default"` |
| `round`           | `boolean`                                                               |             |
| `children`        | `string \| JSX.Element`                                                 |             |

<!-- /api -->

A string child is the row's label and the box's name for screen readers, unless `accessibilityLabel`
says otherwise, and drawn children are named by the texts inside them; inside a `Field`, its
`FieldLabel` names it and its `FieldDescription` and `FieldError` describe it. Leave `checked` out
and the box keeps its own state; a press turns `"indeterminate"` into checked. `details.reason` is
`"item-press"` for a press on the row and `"none"` when only `nsh/base` reported it. In a `tile`
the box sits at the row's end and the `children` are the card's content. `variant` and `size` are
`ChoiceVariant` and `ChoiceSize`, shared with `RadioGroupItem`. A user change plays the platform's
selection haptic where there is one, and a value the app sets does not.
