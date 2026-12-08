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

Where `nsh/mobile` haptics are available, a user change plays the platform's selection feedback; a value the app sets never does.

## Examples

### Variant

`variant="tile"` makes the whole surface the control: the box sits at the card's end and the
children are the card's content.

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

`size` multiplies the page's control size: `sm` 0.8, `default` 1, `lg` 1.25 (`ChoiceSize`).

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

### Checked and indeterminate

```tsx
<Checkbox
  checked={some() ? "indeterminate" : all()}
  onCheckedChange={(checked) => selectAll(checked)}
>
  Back up everything
</Checkbox>
```

### Names for screen readers

A string child is the row's label and its name for screen readers, so the box and its text are one control to a reader; `accessibilityLabel` wins when it should differ. Children drawn as given are named by the texts inside them. Inside a `Field`, the field's `FieldLabel` names it the same way, and its `FieldDescription` and `FieldError` describe it.

## API

Every prop of [`nsh/base` Checkbox](https://nsh.dev/elements/checkbox) except `checked`, `indeterminate` and `onChange` passes through. `indicatorClass` and `indicatorStyle` go over the look's. The row is the `group` the box sinks with while pressed.

`Checkbox` is controlled only (nsh/base): there is no `defaultChecked`, so the app owns `checked` and passes back what `onCheckedChange(checked, details)` reports; `checked` is `boolean | "indeterminate"`, and `details.reason` says why.

| Part           | Props                                                                                                                                                                                                                                                      | Description                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `Checkbox`     | `id`: `string`, `checked`: `boolean \| "indeterminate"`, `onCheckedChange(checked, details)`, `variant`: `ChoiceVariant` (default `"default"`), `size`: `ChoiceSize` (default `"default"`), `round` (default `false`), `children`: `string \| JSX.Element` | The box of the theme's choice recipe, filling as it is checked, or a choice card; the row is the group it sinks with. |
| `CheckboxMark` | `mark`: `"check" \| "dash" \| null`, `scale`, `round`                                                                                                                                                                                                      | The check or the dash that springs in, drawn into the look's `indicator`.                                             |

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

`ChoiceVariant` is `"default"` (a box beside the label) or `"tile"` (the whole surface is the
control), shared with `RadioGroupItem`. `ChoiceSize` is `"sm" | "default" | "lg"`: 0.8, 1 or 1.25 times
the page's control size, shared with `RadioGroupItem`. The table is `choiceScales` in `lib/choice`.
