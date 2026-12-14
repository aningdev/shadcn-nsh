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
<RadioGroup value={plan()} onValueChange={(value) => plan.set(value)}>
  <RadioGroupItem value="starter">Starter</RadioGroupItem>
  <RadioGroupItem value="pro">Pro</RadioGroupItem>
  <RadioGroupItem value="team">Team</RadioGroupItem>
</RadioGroup>
```

A radio group picks one of a few options, all of them visible; for a long list, use a
[Select](/docs/components/select). The group owns which option is checked: each `RadioGroupItem`
carries its `value`, and the group reports the chosen one through `onValueChange(value, details)`.
Leave `value` out and the group keeps it, starting from `defaultValue`. Give a radio an `id` so a
[Label](/docs/components/label) with `htmlFor` or a `FieldLabel` can select it on press.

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

Every prop of [`nsh/base` Radio](https://nsh.dev/elements/radio) except `checked`, `onChange` and
`children` passes through, and every prop of
[`RadioGroup`](https://nsh.dev/elements/radio); style props go over the look's.

The group owns the value. A change of an enabled radio that is not checked yet moves the group's
value to that item's `value` and reports it in `onValueChange(value, details)`, whose
`details.reason` is `"itemPress"` for a label press and `"none"` when only `nsh/base` reported the
change (the row's own press, an arrow key). The group reports before it writes its own value, so `details.cancel()` in
`onValueChange` keeps the old one. The item's `checked` is read from the group; give it only for a
radio with no group around it. A user change plays the platform's selection feedback. The row carries `group`
and the ring sinks with it while pressed (`group-active`), so `group-active:` variants reach a ring
you draw yourself.

| Part             | Props                                                                                                                                                                                                                                                                         | Description                                             |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `RadioGroup`     | `value`: `string \| null`, `defaultValue`: `string`, `onValueChange(value, details)`, `invalid`                                                                                                                                                                               | The set that owns which option is checked               |
| `RadioGroupItem` | `value`: `string`, `id`: `string`, `checked`, `disabled`, `variant` (`ChoiceVariant`, default `"default"`), `indicator` (`boolean`, default `true`), `size` (`ChoiceSize`, default `"default"`), `invalid` (`boolean`, default `false`), `children` (`string \| JSX.Element`) | The ring of the theme's choice recipe, or a choice tile |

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
| `size`      | `ChoiceSize`            | `"default"` |
| `children`  | `string \| JSX.Element` |             |
| `invalid`   | `boolean`               | `false`     |

<!-- /api -->

`size` is 0.8, 1 or 1.25 of the control size, and `variant` is `"default"` (the sunk ring) or
`"tile"` (the whole surface is the control); both are shared with `Checkbox`. A string child is the
row's label and its name for screen readers, children drawn as given are named by the texts inside
them, `accessibilityLabel` wins when it should differ, and inside a `Field` the group takes the
field's `FieldLabel` while each item keeps its own.
