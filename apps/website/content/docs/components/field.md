---
title: Field
description: "A set of fields under a legend: a label, its control, a description and errors that are read out."
related: [input, input-group, label]
component: true
demo: field
---

## Installation

```npm
npx shadcn-nsh@latest add field
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Field } from "shadcn-nsh/field";
```

## Usage

```tsx
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
```

```tsx
<FieldSet>
  <FieldLegend>Payment method</FieldLegend>
  <FieldDescription>All transactions are secure and encrypted.</FieldDescription>
  <FieldGroup>
    <Field>
      <FieldLabel>Name on card</FieldLabel>
      <Input placeholder="Evil Rabbit" />
    </Field>
  </FieldGroup>
</FieldSet>
```

`FieldSet` holds a legend and the fields under it, `FieldGroup` the fields themselves, 16 points
apart, and `Field` one label and its control. The set takes the legend's text as its accessible
name, so a screen reader says what the group is for; an `accessibilityLabel` of the app's own
stands instead. A control that carries its own label — a `Checkbox` or a `Switch` with children —
needs no `Field`.

## Composition

Use the following composition to build a `FieldSet`:

```text
FieldSet
├── FieldLegend
├── FieldDescription
└── FieldGroup
    ├── Field
    │   ├── FieldLabel
    │   ├── FieldContent
    │   │   ├── FieldTitle
    │   │   └── FieldDescription
    │   └── FieldError
    └── FieldSeparator
```

## Examples

### Invalid and disabled

```tsx
<Field invalid>
  <FieldLabel>Email</FieldLabel>
  <FieldDescription>Enter an address like name@example.com.</FieldDescription>
  <Input defaultValue="evil@rabbit" />
  <FieldError errors={[{ message: "Enter a valid email address." }]} />
</Field>

<Field disabled>
  <FieldLabel>Plan</FieldLabel>
  <FieldDescription>Available after checkout.</FieldDescription>
  <Input defaultValue="Team" />
</Field>
```

### Vertical and horizontal

```tsx
<Field>
  <FieldLabel>Name on card</FieldLabel>
  <Input placeholder="Evil Rabbit" />
</Field>

<Field orientation="horizontal">
  <FieldLabel>Email</FieldLabel>
  <FieldContent>
    <Input />
    <FieldError errors={[{ message: "Enter one address like name@example.com." }]} />
  </FieldContent>
</Field>
```

### Responsive

```tsx
<Field orientation="responsive">
  <FieldContent>
    <FieldTitle>Full name</FieldTitle>
    <FieldDescription>Provide your full name for identification.</FieldDescription>
  </FieldContent>
  <Input placeholder="Evil Rabbit" />
</Field>
```

### A group of choices

```tsx
<FieldSet>
  <FieldLegend variant="label">Show these items on the desktop</FieldLegend>
  <FieldDescription>Select the items you want to see there.</FieldDescription>
  <FieldGroup>
    <Checkbox>Hard disks</Checkbox>
    <Checkbox checked>External disks</Checkbox>
  </FieldGroup>
</FieldSet>
```

### Separators

```tsx
<FieldSeparator />
<FieldSeparator>Billing address</FieldSeparator>
```

### Errors

```tsx
<Field invalid={!valid()}>
  <FieldLabel>Email</FieldLabel>
  <Input value={email()} onValueChange={(value) => email.set(value)} />
  <FieldError errors={[{ message: "Enter one address like name@example.com." }]} />
</Field>
```

## API

Every view prop passes through the parts drawn as views, and every text prop the parts drawn as
texts; `style` goes over the look's, so a width or a gap on a part wins.

A field's `FieldDescription` and `FieldError` describe every control in it that takes
`accessibilityDescribedBy` — `Input` (multiline too), `Checkbox`, an `InputGroup`'s control, a
`Select`'s trigger, `Switch`, `RadioGroupItem`, `NumberInput`, `OtpInput`, `Slider`, `Combobox`,
`DatePicker` and `TimeField` — the error while the field is invalid and shows one, the description
otherwise; `ToggleGroup` and `ColorPopover` take neither.

| Part               | Props                                                          | Description                                      |
| ------------------ | -------------------------------------------------------------- | ------------------------------------------------ |
| `FieldSet`         | every view prop                                                | `role="group"`, named by its legend              |
| `FieldLegend`      | `variant`: `"legend"` (default) or `"label"`; every text prop  | The set's legend, one step smaller as a label    |
| `FieldGroup`       | every view prop                                                | A column of fields, 16 points apart              |
| `Field`            | `orientation`, `invalid`, `disabled`; every view prop          | One label and its control, `role="group"`        |
| `FieldContent`     | every view prop                                                | A column that takes the room left                |
| `FieldLabel`       | `htmlFor`: `string`; every text prop                           | The control's visible name; a press activates it |
| `FieldTitle`       | every text prop                                                | A label over a group of choices                  |
| `FieldDescription` | every text prop                                                | The word under the label (`density.note`, muted) |
| `FieldSeparator`   | `children`: the word between the hairlines; every view prop    | A hairline between fields                        |
| `FieldError`       | `errors`, `role="alert"`, `accessibilityLiveRegion` (`polite`) | The messages, announced once as they change      |

### FieldLabel

<!-- api:FieldLabel -->

| Prop      | Type     | Default |
| --------- | -------- | ------- |
| `htmlFor` | `string` |         |

<!-- /api -->

A press activates the field's control: `htmlFor` names it by `id`, and a field with one control needs
neither. A text field takes the focus, a `Checkbox`, `Switch` or `RadioGroupItem` takes its next
value, and a `Combobox` opens its list (`htmlFor` is its root's `id`); a disabled control or field is
left alone. A label without `htmlFor` in a field of two controls activates nothing, and one inside
`FieldContent` keeps its text width whatever the field's orientation. The label's text names the
control to screen readers unless the control has its own `accessibilityLabel`; a `ToggleGroup` takes
no name, and `AccessibilityState` has no `required`, so say what a field needs in its visible label.

### FieldLegend

<!-- api:FieldLegend -->

| Prop      | Type                  | Default    |
| --------- | --------------------- | ---------- |
| `variant` | `"legend" \| "label"` | `"legend"` |

<!-- /api -->

`variant="label"` is one step smaller than a legend.

### Field

<!-- api:Field -->

| Prop          | Type                                         | Default      |
| ------------- | -------------------------------------------- | ------------ |
| `orientation` | `"vertical" \| "horizontal" \| "responsive"` | `"vertical"` |
| `invalid`     | `boolean`                                    | `false`      |
| `disabled`    | `boolean`                                    | `false`      |

<!-- /api -->

`responsive` is vertical under 600 points and horizontal above. `invalid` puts the label, title and
description in the danger tone and makes every control in the field invalid; `disabled` dims those
parts and disables them, and a control's own `invalid` or `disabled` still applies. While the field
is invalid, `Input`, `InputGroupInput`, `InputGroupTextarea`, `NumberInput`, `OtpInput` and a
`Select`'s, `DatePicker`'s or `ColorPicker`'s trigger carry `accessibilityState.invalid`; a
`Combobox`'s input cannot, and an `accessibilityState` the app sets wins.

### FieldError

<!-- api:FieldError -->

| Prop     | Type                                       | Default |
| -------- | ------------------------------------------ | ------- |
| `errors` | `Array<{ message?: string } \| undefined>` |         |

<!-- /api -->

`errors` is a form library's list, a field may collect several. Several messages come bulleted, each
distinct one once; with neither `errors` nor children it draws nothing. It is read out on its own on
macOS and the web (`role="alert"`) and on Android (an assertive live region); iOS has none, so add
the message to the control's `accessibilityHint` too when it must be heard the moment it appears.
