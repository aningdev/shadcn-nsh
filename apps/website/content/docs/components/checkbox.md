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
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox";
```

```tsx
<Checkbox checked={on()} onCheckedChange={(checked) => on.set(checked)}>
  Photos
</Checkbox>
```

Give the box an `id` so a [Label](/docs/components/label) with `htmlFor` or a `FieldLabel` can
toggle it on press through its own change handler. Leave `checked` out and the box keeps its own
value, starting from `defaultChecked`.

Several boxes that choose from one set are a `CheckboxGroup`:

```tsx
<CheckboxGroup value={chosen()} onValueChange={(value) => chosen.set(value)} allValues={kinds}>
  <Checkbox parent>Every kind</Checkbox>
  {kinds.map((kind) => (
    <Checkbox value={kind}>{kind}</Checkbox>
  ))}
</CheckboxGroup>
```

The group owns the chosen values: a box with a `value` is checked while the group's value holds it,
and a press adds it or takes it out. A `parent` box stands for every `allValues`: checked when all
of them are chosen, a dash while some are, and a press chooses all of them, or none.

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

### Checked at first

```tsx
<Checkbox defaultChecked>Remember the window size</Checkbox>
```

## API

Every prop of [`nsh/base` Checkbox](https://nsh.dev/elements/checkbox) except `checked`,
`defaultChecked`, `indeterminate` and `onChange` passes through. `indicatorClass` and
`indicatorStyle` go over the look's.

| Part            | Props                                                                                                                                                                                                                                                                         | Description                                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `CheckboxGroup` | `value`: `string[]`, `defaultValue`: `string[]`, `onValueChange(value, details)`, `allValues`: `string[]`, `disabled`, `accessibilityLabel`, `children`                                                                                                                       | The set that owns the chosen values; a view read as a group                                                           |
| `Checkbox`      | `id`, `checked`: `boolean \| "indeterminate"`, `defaultChecked`, `onCheckedChange(checked, details)`, `value`, `parent`, `variant`: `"default"` (a box beside the label) or `"tile"` (the whole surface), `size`: `"sm"` 0.8, `"default"` 1, `"lg"` 1.25, `round`, `children` | The box of the theme's choice recipe, filling as it is checked, or a choice card; the row is the group it sinks with. |
| `CheckboxMark`  | `mark`: `"check" \| "dash" \| null`, `scale`, `round`                                                                                                                                                                                                                         | The check or the dash that cross-fades with a slight scale into a box you draw yourself (`@/lib/ui/choice`).          |

### CheckboxGroup

<!-- api:CheckboxGroup -->

| Prop                       | Type                                                                      | Default |
| -------------------------- | ------------------------------------------------------------------------- | ------- |
| `value`                    | `string[]`                                                                |         |
| `defaultValue`             | `string[]`                                                                | `[]`    |
| `onValueChange`            | `(value: string[], details: ChangeDetails<CheckboxChangeReason>) => void` |         |
| `allValues`                | `string[]`                                                                |         |
| `disabled`                 | `boolean`                                                                 |         |
| `accessibilityLabel`       | `string \| null`                                                          |         |
| `accessibilityDescribedBy` | `ViewRef \| null`                                                         |         |
| `children`                 | `JSX.Element`                                                             |         |

<!-- /api -->

### Checkbox

<!-- api:Checkbox -->

| Prop              | Type                                                                       | Default     |
| ----------------- | -------------------------------------------------------------------------- | ----------- |
| `id`              | `string`                                                                   |             |
| `checked`         | `boolean \| "indeterminate"`                                               |             |
| `defaultChecked`  | `boolean \| "indeterminate"`                                               | `false`     |
| `onCheckedChange` | `(checked: boolean, details: ChangeDetails<CheckboxChangeReason>) => void` |             |
| `value`           | `string`                                                                   |             |
| `parent`          | `boolean`                                                                  |             |
| `variant`         | `ChoiceVariant`                                                            | `"default"` |
| `size`            | `ChoiceSize`                                                               | `"default"` |
| `round`           | `boolean`                                                                  |             |
| `children`        | `string \| JSX.Element`                                                    |             |

<!-- /api -->

A string child is the row's label and the box's name for screen readers, unless `accessibilityLabel`
says otherwise, and drawn children are named by the texts inside them; inside a `Field`, its
`FieldLabel` names it and its `FieldDescription` and `FieldError` describe it. Leave `checked` out
and the box keeps its own state, starting from `defaultChecked`; a press turns `"indeterminate"`
into checked. `details.reason` is `"itemPress"` for a label press and `"none"` when only
`nsh/base` reported the change (the row's own press, a key, a controller). In a `tile` the box sits at the row's end and the `children` are the card's
content. `variant` and `size` are `ChoiceVariant` and `ChoiceSize`, shared with `RadioGroupItem`. A
user change plays the platform's selection haptic where there is one, and a value the app sets does
not.

A box in a `CheckboxGroup` reports through the group's `onValueChange(value, details)`, not its own
`onCheckedChange`; the group's `disabled` takes every box, a box's own `disabled` just itself.
`allValues` is what the `parent` box stands for, in its order, so the group can hold values the
parent does not cover. A disabled box is left out of the parent: pressing the parent toggles only
enabled boxes, the parent's checked and indeterminate state follows enabled boxes only, and a
disabled box keeps its own state.
The group reports before it writes its own value, so `details.cancel()` in `onValueChange` keeps the
old selection; a box with no group does the same for its own `onCheckedChange`.
