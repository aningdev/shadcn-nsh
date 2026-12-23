---
title: Radio
description: A sunk ring that fills in citrus, with a dot growing in — alone or as a choice tile.
related: [label, select]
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
<RadioGroup value={plan()} onValueChange={(value) => plan.set(value)}>
  <RadioGroupItem value="starter">Starter</RadioGroupItem>
  <RadioGroupItem value="pro">Pro</RadioGroupItem>
  <RadioGroupItem value="team">Team</RadioGroupItem>
</RadioGroup>
```

For a long list, use a [`Select`](/components/select). The group owns the value: each item has a `value`, `onValueChange(value, details)` reports it, and `defaultValue` starts an uncontrolled group. A radio needs an `id` for a [`Label`](/components/label) with `htmlFor` or a `FieldLabel` to select it on press.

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
<RadioGroupItem size="md">Regular</RadioGroupItem>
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

`RadioGroupItem` takes `nsh/base` Radio props except `checked`, `onChange` and `children`.

The group owns the value: changing an enabled unchecked radio moves it and reports `onValueChange(value, details)`, with `reason: "itemPress"` for a label press and `"none"` when only `nsh/base` reported it. Reporting precedes writing the group's value, so `details.cancel()` keeps the old one. An item's `checked` is read from the group, and is only for a radio with no group around it. The row carries `group`, so `group-active:` variants reach your own ring.

| Part             | Props                                                                                                                                                                                                                                                                    | Description                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `RadioGroup`     | `value`: `string \| null`, `defaultValue`: `string`, `onValueChange(value, details)`, `invalid`                                                                                                                                                                          | The set that owns which option is checked |
| `RadioGroupItem` | `value`: `string`, `id`: `string`, `checked`, `disabled`, `variant` (`ChoiceVariant`, default `"default"`), `indicator` (`boolean`, default `true`), `size` (`ChoiceSize`, default `"md"`), `invalid` (`boolean`, default `false`), `children` (`string \| JSX.Element`) | An option: a radio or a choice tile       |

### RadioGroup

<!-- api:RadioGroup -->

| Prop            | Type                                                                      | Default |
| --------------- | ------------------------------------------------------------------------- | ------- |
| `value`         | `string \| null`                                                          |         |
| `defaultValue`  | `string`                                                                  |         |
| `onValueChange` | `(value: string, details: ChangeDetails<RadioGroupChangeReason>) => void` |         |
| `invalid`       | `boolean`                                                                 | `false` |

<!-- /api -->

### RadioGroupItem

<!-- api:RadioGroupItem -->

| Prop        | Type                    | Default     |
| ----------- | ----------------------- | ----------- |
| `value`     | `string`                |             |
| `id`        | `string`                |             |
| `checked`   | `boolean`               |             |
| `variant`   | `ChoiceVariant`         | `"default"` |
| `indicator` | `boolean`               |             |
| `size`      | `ChoiceSize`            | `"md"`      |
| `children`  | `string \| JSX.Element` |             |
| `invalid`   | `boolean`               | `false`     |

<!-- /api -->

`size` is 0.8, 1 or 1.25 of the control size; `variant` is `"default"` or `"tile"`, shared with `Checkbox`. A string child names the row for sight and screen readers; children drawn as given are named by their texts; `accessibilityLabel` wins. Inside a `Field` the group takes the field's `FieldLabel`, while each item keeps its own.
