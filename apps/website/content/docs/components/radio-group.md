---
title: Radio
description: A sunk ring that fills in citrus, with a dot growing in — alone or as a choice tile.
component: true
demo: radio-group
---

## Installation

```npm
npx shadcn-nsh@latest add radio-group
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { RadioGroup } from "shadcn-nsh/radio-group";
```

## Usage

```tsx
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
```

```tsx
<RadioGroup>
  <RadioGroupItem checked={plan() === "pro"} onCheckedChange={() => plan.set("pro")}>
    Pro
  </RadioGroupItem>
</RadioGroup>
```

Give a radio an `id` so a [Label](/docs/components/label) with `htmlFor` or a `FieldLabel` can
select it on press through its own change handler.

Where `nsh/mobile` haptics are available, a user change plays the platform's selection feedback; a value the app sets never does.

## Composition

Use the following composition to build a `RadioGroup`:

```text
RadioGroup
└── RadioGroupItem
    └── RadioRing
```

## Examples

### Size

```tsx
<RadioGroupItem size="sm">Small</RadioGroupItem>
<RadioGroupItem size="default">Regular</RadioGroupItem>
<RadioGroupItem size="lg">Large</RadioGroupItem>
```

`size` is `ChoiceSize` (`"sm" | "default" | "lg"`: 0.8, 1 or 1.25 times the page's control size), shared with `Checkbox`.

### Disabled

```tsx
<RadioGroupItem checked disabled>
  Team
</RadioGroupItem>
```

### Tile

```tsx
<RadioGroupItem variant="tile" checked={on()} onCheckedChange={() => on.set(true)}>
  Option A
</RadioGroupItem>
```

### Names for screen readers

A string child is the row's label and its name for screen readers; `accessibilityLabel` wins when it should differ. Children drawn as given are named by the texts inside them. Inside a `Field`, the group takes the field's `FieldLabel` as its name; each `RadioGroupItem` keeps its own.

## API

Every prop of [`nsh/base` Radio](https://nsh.dev/elements/radio) besides `onChange` passes through, and every prop of [`RadioGroup`](https://nsh.dev/elements/radio). Style props go over the look's. The row is the `group` the ring sinks with while pressed.

`RadioGroupItem` is controlled only (nsh/base): there is no `defaultChecked`, so the app owns `checked` and passes back what `onCheckedChange(checked, details)` reports; `details.reason` says why.

| Part             | Props                                                                                                                                                                                                                            | Description                                             |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `RadioGroupItem` | `id`: `string`, `onCheckedChange(checked, details)`, `variant` (`ChoiceVariant`, default `"default"`), `indicator` (`boolean`, default `true`), `size` (`ChoiceSize`, default `"default"`), `children` (`string \| JSX.Element`) | The ring of the theme's choice recipe, or a choice tile |
| `RadioGroup`     |                                                                                                                                                                                                                                  | Every prop of `nsh/base` RadioGroup passes through      |

### RadioGroup

<!-- api:RadioGroup -->

| Prop      | Type      | Default |
| --------- | --------- | ------- |
| `invalid` | `boolean` | `false` |

<!-- /api -->

### RadioGroupItem

<!-- api:RadioGroupItem -->

| Prop              | Type                                                 | Default     |
| ----------------- | ---------------------------------------------------- | ----------- |
| `id`              | `string`                                             |             |
| `onCheckedChange` | `(checked: boolean, details: ChangeDetails) => void` |             |
| `variant`         | `ChoiceVariant`                                      | `"default"` |
| `indicator`       | `boolean`                                            |             |
| `size`            | `ChoiceSize`                                         | `"default"` |
| `children`        | `string \| JSX.Element`                              |             |
| `invalid`         | `boolean`                                            | `false`     |

<!-- /api -->

`ChoiceVariant` is `"default"` (the sunk ring) or `"tile"` (the whole surface is the control, this library's own value), shared with `Checkbox`.
