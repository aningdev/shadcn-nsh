---
title: Field
description: "A set of fields under a legend: a label, its control, a description and errors that are read out."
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

`FieldSet` holds a legend and the fields under it; `FieldGroup` holds the fields themselves, 16
points apart. `Field` is one label and its control. A control that carries its own label (a
`Checkbox` with children, a `Switch` with children) needs no `Field`: put it in the group as it is.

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

`Field invalid` marks the label, title and description in the danger tone and makes its controls
invalid. `Field disabled` dims those parts and disables its controls. A control stays on its own
state too — a control's `invalid` or `disabled` still applies outside a `Field`.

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

`orientation` defaults to `vertical`: the label over the control. `horizontal` puts them on one
row, the label as wide as its text and the control taking the rest.

```tsx
<Field>
  <FieldLabel>Name on card</FieldLabel>
  <Input placeholder="Evil Rabbit" />
</Field>

<Field orientation="horizontal">
  <FieldLabel>Email</FieldLabel>
  <FieldContent>
    <Input />
    <FieldError errors={[{ message: "Enter an email address like name@example.com." }]} />
  </FieldContent>
</Field>
```

`FieldContent` stacks a label and its description (or an input and its error) beside the control
of a horizontal field. A label inside `FieldContent` keeps the label's width rather than the
room left by the control, whatever the field's orientation.

A `FieldLabel` presses its control: set `htmlFor` to a control's `id`, or leave it out when the field
has exactly one control, which then needs no `id`. In a field with two, a label without `htmlFor`
does nothing. A text field takes the focus; a checkbox,
switch or radio asks for its next value through its own change handler; a `Combobox` opens its list
(its `id` is the root's). A disabled control or field is left alone.

The label also names its control for screen readers: its text is the control's
`accessibilityLabel` unless the app gives one, so the visible name and the spoken one are the same
words, written once. A control that carries its own label (`<Checkbox>Hard disks</Checkbox>`) needs
neither. `nsh/base`'s `ToggleGroup` has no name prop, so a `FieldLabel` cannot name one: give each
`Toggle` its own `accessibilityLabel`. A field's `FieldDescription` and `FieldError` describe every control in it that takes
`accessibilityDescribedBy` — `Input` (multiline too), `Checkbox`, an `InputGroup`'s control, a
`Select`'s trigger, `Switch`, `RadioGroupItem`, `NumberInput`, `OtpInput`, `Slider`, `Combobox`,
`DatePicker` and `TimeField` — the error while the field is invalid and shows one, the description
otherwise. `ToggleGroup` has no such prop in `nsh/base`, and `ColorPopover` draws its own view
without one, so a description reaches those nowhere.

### Responsive

`orientation="responsive"` is `vertical` in a narrow window — a phone, or a narrow desktop
window, under 600 points — and `horizontal` above it (`narrowWindow`).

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

A legend one step smaller over a group of checkboxes or switches: `variant="label"`.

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

A `FieldSeparator` is a hairline between fields; with children it is a hairline broken by its word.

```tsx
<FieldSeparator />
<FieldSeparator>Billing address</FieldSeparator>
```

### Errors

`FieldError` shows `errors`' messages — as many as there are, each distinct message once — or its
`children` when they say more. With neither it draws nothing.

```tsx
<Field invalid={!valid()}>
  <FieldLabel>Email</FieldLabel>
  <Input value={email()} onChange={({ value }) => email.set(value)} />
  <FieldError errors={[{ message: "Enter an email address like name@example.com." }]} />
</Field>
```

An error is announced where the platform does it by itself. `FieldError` is a view with
`role="alert"` (macOS and the web read it when it appears) and TalkBack's live region
(`accessibilityLiveRegion: "assertive"` on Android). iOS has no live region: `UIAccessibility`'s
announcement is the app's call, and NSH does not expose it — put the message in the control's
`accessibilityHint` there as well if it must be heard the moment it appears. Put `invalid` on
`Field`: the label, title and description take the danger tone and every control in it joins the
field's state with its own, so a control that is already invalid stays invalid.

The state reaches the controls themselves, not only the frame around them: `Input`,
`InputGroupInput`, `InputGroupTextarea`, `NumberInput`, `OtpInput`, and a `Select`'s, a
`DatePicker`'s or a `ColorPicker`'s trigger carry `accessibilityState.invalid` while their field is
invalid, so a screen reader says it on the control. A `Combobox`'s input cannot yet: `nsh/base`'s
`Combobox` takes a label and a description but no state to set. An `accessibilityState` the app
gives a control wins, member by member: `accessibilityState={{ invalid: false }}` opts one control
out. `AccessibilityState` has no `required` — `nsh/base` does not offer one — so say what a field
needs in its visible label, not in a label suffix that only a screen reader hears.

## API

| Part               | Props                                                         | Description                                       |
| ------------------ | ------------------------------------------------------------- | ------------------------------------------------- |
| `FieldSet`         | every view prop                                               | `role="group"`, named by its legend               |
| `FieldLegend`      | `variant`: `"legend"` (default) or `"label"`; every text prop | The set's legend, one step smaller as a label     |
| `FieldGroup`       | every view prop                                               | A column of fields, 16 points apart               |
| `Field`            | `orientation`, `invalid`, `disabled`; every view prop         | One label and its control, `role="group"`         |
| `FieldContent`     | every view prop                                               | A column that takes the room left                 |
| `FieldLabel`       | `htmlFor`: `string`; every text prop                          | The control's visible name; a press activates it  |
| `FieldTitle`       | every text prop                                               | A label over a group of choices                   |
| `FieldDescription` | every text prop                                               | The word under the label (`density.note`, muted)  |
| `FieldSeparator`   | `children`: the word between the hairlines; every view prop   | A hairline between fields                         |
| `FieldError`       | `errors`, `role="alert"`; every view prop                     | The messages, read out where the platform does it |

### FieldLabel

<!-- api:FieldLabel -->

| Prop      | Type     | Default |
| --------- | -------- | ------- |
| `htmlFor` | `string` |         |

<!-- /api -->

### FieldLegend

<!-- api:FieldLegend -->

| Prop      | Type                  | Default    |
| --------- | --------------------- | ---------- |
| `variant` | `"legend" \| "label"` | `"legend"` |

<!-- /api -->

### Field

<!-- api:Field -->

| Prop          | Type                                         | Default      |
| ------------- | -------------------------------------------- | ------------ |
| `orientation` | `"vertical" \| "horizontal" \| "responsive"` | `"vertical"` |
| `invalid`     | `boolean`                                    | `false`      |
| `disabled`    | `boolean`                                    | `false`      |

<!-- /api -->

### FieldError

<!-- api:FieldError -->

| Prop     | Type                                       | Default |
| -------- | ------------------------------------------ | ------- |
| `errors` | `Array<{ message?: string } \| undefined>` |         |

<!-- /api -->

Every view prop passes through the parts drawn as views, and every text prop the parts drawn as
texts. `style` goes over the look's, so a width or a gap on a part wins.

`FieldError`'s `errors` is `Array<{ message?: string } | undefined>`, as a form library reports them
(a field may collect several).
