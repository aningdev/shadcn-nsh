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

A radio group picks one of a few options, all of them visible; for a long list, use a
[Select](/docs/components/select). Give a radio an `id` so a [Label](/docs/components/label) with
`htmlFor` or a `FieldLabel` can select it on press.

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

## API

Every prop of [`nsh/base` Radio](https://nsh.dev/elements/radio) except `onChange` and `children`
passes through, and every prop of
[`RadioGroup`](https://nsh.dev/elements/radio); style props go over the look's.

`RadioGroupItem` is controlled only (nsh/base): there is no `defaultChecked`, so the app owns
`checked` and passes back what `onCheckedChange(checked, details)` reports; `details.reason` says
why. A change to an enabled, unchecked item plays the platform's selection feedback, from a press on
the row or from any change `nsh/base` reports. The row carries `group` and the ring sinks with it
while pressed (`group-active`), so `group-active:` variants reach a ring you draw yourself.

| Part             | Props                                                                                                                                                                                                                                                                                           | Description                                             |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `RadioGroupItem` | `id`: `string`, `checked`, `disabled`, `onCheckedChange(checked, details)`, `variant` (`ChoiceVariant`, default `"default"`), `indicator` (`boolean`, default `true`), `size` (`ChoiceSize`, default `"default"`), `invalid` (`boolean`, default `false`), `children` (`string \| JSX.Element`) | The ring of the theme's choice recipe, or a choice tile |
| `RadioGroup`     |                                                                                                                                                                                                                                                                                                 | Every prop of `nsh/base` RadioGroup passes through      |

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

`size` is 0.8, 1 or 1.25 of the control size, and `variant` is `"default"` (the sunk ring) or
`"tile"` (the whole surface is the control); both are shared with `Checkbox`. A string child is the
row's label and its name for screen readers, children drawn as given are named by the texts inside
them, `accessibilityLabel` wins when it should differ, and inside a `Field` the group takes the
field's `FieldLabel` while each item keeps its own.
