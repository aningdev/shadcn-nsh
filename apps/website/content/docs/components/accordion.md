---
title: Accordion
description: List rows that reveal panels with a turning chevron.
related: [collapsible]
component: true
demo: accordion
---

## Installation

```npm
npx shadcn-nsh@latest add accordion
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Accordion } from "shadcn-nsh/accordion";
```

## Usage

```tsx
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
```

```tsx
<Accordion>
  <AccordionItem value="a">
    <AccordionHeader>
      <AccordionTrigger>Title</AccordionTrigger>
    </AccordionHeader>
    <AccordionPanel>…</AccordionPanel>
  </AccordionItem>
</Accordion>
```

An accordion opens one section at a time unless `multiple`. For a single section that opens on a button, use [Collapsible](/components/collapsible).

## Composition

Use the following composition to build an `Accordion`:

```text
Accordion
├── AccordionItem
│   ├── AccordionHeader
│   │   └── AccordionTrigger
│   └── AccordionPanel
```

## Examples

### Disabled row

```tsx
<AccordionItem value="gift" disabled>
  <AccordionHeader>
    <AccordionTrigger>Can I send it as a gift?</AccordionTrigger>
  </AccordionHeader>
  <AccordionPanel>Gift wrapping opens with the holiday season.</AccordionPanel>
</AccordionItem>
```

### A trigger of its own

```tsx
<AccordionTrigger>
  <Icon icon={Package} {...menuItemGlyph()} />
  <RowLabel label="Shipping" />
</AccordionTrigger>
```

### Revealed panel

```tsx
<AccordionPanel reveal start={24}>
  <Text>Within 30 days, unused and in its box.</Text>
</AccordionPanel>
```

### Controlled

```tsx
<Accordion value={open()} onValueChange={(value) => open.set(value)}>
  <AccordionItem value="shipping">
    <AccordionHeader>
      <AccordionTrigger>How long does shipping take?</AccordionTrigger>
    </AccordionHeader>
    <AccordionPanel>
      Orders leave within a day and arrive in two to five working days.
    </AccordionPanel>
  </AccordionItem>
</Accordion>
```

### Uncontrolled

```tsx
<Accordion defaultValue={["shipping"]}>
  <AccordionItem value="shipping">
    <AccordionHeader>
      <AccordionTrigger>How long does shipping take?</AccordionTrigger>
    </AccordionHeader>
    <AccordionPanel>
      Orders leave within a day and arrive in two to five working days.
    </AccordionPanel>
  </AccordionItem>
</Accordion>
```

## API

| Part               | Props                                                                                                                 | Description                     |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `Accordion`        | `value`, `defaultValue`, `multiple`, `disabled`, `onValueChange(value, details)`, and every `nsh/base` Accordion prop | The stack of items.             |
| `AccordionHeader`  | `level`, and every `nsh/base` AccordionHeader prop                                                                    | The heading around the trigger. |
| `AccordionItem`    | `value` (required), `disabled`, and every `nsh/base` AccordionItem prop                                               | One section.                    |
| `AccordionPanel`   | `reveal` (on by default), `revealSpring`, `start`, `end`, and every `nsh/base` AccordionPanel prop                    | Revealed content.               |
| `AccordionTrigger` | `children`, `start`, and every `nsh/base` AccordionTrigger prop                                                       | The title row.                  |

### Accordion

<!-- api:Accordion -->

| Prop            | Type                                                                       | Default |
| --------------- | -------------------------------------------------------------------------- | ------- |
| `defaultValue`  | `string[]`                                                                 |         |
| `onValueChange` | `(value: string[], details: ChangeDetails<AccordionChangeReason>) => void` |         |

<!-- /api -->

The app owns `value`, the open items' values; left out, the accordion keeps its own, starting at `defaultValue`. Opening one closes the other unless `multiple`. `onValueChange` reports the next list with `details`, whose `reason` is `"triggerPress"` and `source` is `"keyboard"` or `"pointer"`; `nsh/base` has already committed the change, so `details.cancel()` does nothing.

### AccordionTrigger

<!-- api:AccordionTrigger -->

| Prop           | Type                                                 | Default |
| -------------- | ---------------------------------------------------- | ------- |
| `children`     | `string \| JSX.Element \| (string \| JSX.Element)[]` |         |
| `start`        | `number`                                             |         |
| `leadingWidth` | `ListRowOptions["leadingWidth"]`                     |         |

<!-- /api -->

A string child is the title; to style it separately, pass a `Text` child instead. `leading` is the width plus gap of an app's own leading block before the title while `start` adds room before it. A trigger is a button: disable the whole row with `disabled` on the `AccordionItem`, which keeps its expanded state and takes no presses.

### AccordionPanel

<!-- api:AccordionPanel -->

| Prop    | Type     | Default |
| ------- | -------- | ------- |
| `start` | `number` |         |
| `end`   | `number` |         |

<!-- /api -->

`reveal` springs the panel's height open and closed, and is off with reduced motion. `start` lines the content up with the title past a leading icon in the trigger, and `end` keeps the same room after it. `accessibilityLabel` names the region.
