---
title: Accordion
description: List rows that reveal panels with a turning chevron.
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
      <AccordionTrigger first>Title</AccordionTrigger>
    </AccordionHeader>
    <AccordionPanel>…</AccordionPanel>
  </AccordionItem>
</Accordion>
```

An accordion stacks sections that each open on their own, one at a time unless `multiple`. A single section that opens on a button is a [Collapsible](/docs/components/collapsible).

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
  <RowLabel label="Shipping" strong />
</AccordionTrigger>
```

```tsx
<AccordionTrigger disabled>Can I change my address?</AccordionTrigger>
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
      <AccordionTrigger first>How long does shipping take?</AccordionTrigger>
    </AccordionHeader>
    <AccordionPanel>
      Orders leave within a day and arrive in two to five working days.
    </AccordionPanel>
  </AccordionItem>
</Accordion>
```

## API

Every prop of each [`nsh/base` Accordion](https://nsh.dev/elements/accordion) part passes through. A trigger's fill, edge and ink are classes, so an app's `class` restyles them (`<AccordionTrigger class="bg-destructive" />`); `style` wins over both.

| Part               | Props                                                                                                 | Description                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `Accordion`        | `value`, `multiple`, `disabled`, `onValueChange(value, details)`, and every `nsh/base` Accordion prop | The stack of items.                                         |
| `AccordionHeader`  | `level`, and every `nsh/base` AccordionHeader prop                                                    | The heading around the trigger.                             |
| `AccordionItem`    | `value` (required), `disabled`, and every `nsh/base` AccordionItem prop                               | One section.                                                |
| `AccordionPanel`   | `reveal` (on by default), `revealSpring`, `start`, `end`, and every `nsh/base` AccordionPanel prop    | Revealed content, in the panel's padding.                   |
| `AccordionTrigger` | `children`, `first`, `start`, `disabled`, and every `nsh/base` AccordionTrigger prop                  | The title row, with a chevron that turns as the item opens. |

### Accordion

<!-- api:Accordion -->

| Prop            | Type                                                | Default |
| --------------- | --------------------------------------------------- | ------- |
| `onValueChange` | `(value: string[], details: ChangeDetails) => void` |         |

<!-- /api -->

The app owns `value`, the open items' values; opening one closes the other unless `multiple`. `onValueChange` reports the next list with `details`, whose `reason` is `"none"`: `nsh/base` carries no reason for a disclosure.

### AccordionTrigger

<!-- api:AccordionTrigger -->

| Prop       | Type                                                 | Default |
| ---------- | ---------------------------------------------------- | ------- |
| `children` | `string \| JSX.Element \| (string \| JSX.Element)[]` |         |
| `first`    | `boolean`                                            |         |
| `start`    | `number`                                             |         |
| `disabled` | `boolean`                                            |         |

<!-- /api -->

A string child is the title, drawn as a `RowLabel` in the theme's text ink that takes the room left; to give it an ink of its own, pass a `Text` child instead. Anything else keeps its own width, in one row before the chevron that turns as the item opens. `first` drops the divider above the row. `disabled` on the trigger takes its own presses and dims it without disabling the item, whose panel's controls keep working; a disabled trigger is a plain view, so its fade is a style rather than a `disabled:` class, and the row's fill and ink still take an app's `class`.

### AccordionPanel

<!-- api:AccordionPanel -->

| Prop    | Type     | Default |
| ------- | -------- | ------- |
| `start` | `number` |         |
| `end`   | `number` |         |

<!-- /api -->

`reveal` springs the panel's height open and closed, and is off with reduced motion. `start` lines the content up with the title past a leading icon in the trigger, and `end` keeps the same room after it. `accessibilityLabel` names the region.
