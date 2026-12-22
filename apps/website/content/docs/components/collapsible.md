---
title: Collapsible
description: A disclosure row that reveals a panel beneath it.
component: true
demo: collapsible
---

## Installation

```npm
npx shadcn-nsh@latest add collapsible
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Collapsible } from "shadcn-nsh/collapsible";
```

## Usage

A collapsible reveals a panel from a row, with a chevron that turns over as it opens.

```tsx
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
```

```tsx
<Collapsible defaultOpen>
  <CollapsibleTrigger>Title</CollapsibleTrigger>
  <CollapsibleContent>…</CollapsibleContent>
</Collapsible>
```

## Composition

Use the following composition to build a `Collapsible`:

```text
Collapsible
├── CollapsibleTrigger
└── CollapsibleContent
```

## Examples

### Open by default

```tsx
<Collapsible defaultOpen>
  <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
  <CollapsibleContent>Orders leave within a day.</CollapsibleContent>
</Collapsible>
```

### Closed

```tsx
<Collapsible>
  <CollapsibleTrigger>Returns</CollapsibleTrigger>
  <CollapsibleContent>Within 30 days, unused and in its box.</CollapsibleContent>
</Collapsible>
```

### A chevron that turns over

```tsx
<Collapsible>
  <CollapsibleTrigger chevron="down">Shipping details</CollapsibleTrigger>
  <CollapsibleContent>…</CollapsibleContent>
</Collapsible>
```

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on each part; `style` goes
over the look's.

| Part                 | Props                                                                                                                                   | Description                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `Collapsible`        | `open`, `defaultOpen`, `onOpenChange(open, details)`, `children`                                                                        | The row and the panel, in the disclosure look. |
| `CollapsibleTrigger` | `children`: one or more, drawn in one line before the chevron; `start`, `chevron`: `"along"` (default) or `"down"`, `disabled`, `class` | The title row and its chevron.                 |
| `CollapsibleContent` | `children`, `panel` (`start`, `end`, `gap`)                                                                                             | The panel beneath, clipped as it opens.        |

`chevron="down"` points the chevron down and turns it over as the row opens, the way an accordion's
does; `along` (the default) points it along the row, the way a folder's does. A trigger draws its
divider inside its row, and `RowGroup` decides which triggers show it: the first has none, and a lit
trigger hides the line above and below it. A lone trigger outside a group draws none. `start` keeps
more room before the title for a row under a section's title, and `leadingWidth` is the width plus gap of
an app's leading block before it. The trigger's hairline starts where the title starts, past its
bleed, `start`, `leadingWidth` and any marker the row draws, and keeps the trailing bleed. `panel` pads the revealed content,
so a `listRow` inside it has room on both sides: `panel={{ start: 12, end: 12 }}`.

### Collapsible

<!-- api:Collapsible -->

| Prop           | Type                                                                           | Default |
| -------------- | ------------------------------------------------------------------------------ | ------- |
| `open`         | `boolean \| null`                                                              |         |
| `defaultOpen`  | `boolean`                                                                      |         |
| `children`     | `JSX.Element`                                                                  |         |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<CollapsibleOpenChangeReason>) => void` |         |

<!-- /api -->

`open` makes it controlled, `defaultOpen` starts it open, and `onOpenChange(open, details)` reports a
press (`reason: "triggerPress"`). The row's press commits here, so `details.cancel()` keeps the
panel as it was.

### CollapsibleContent

<!-- api:CollapsibleContent -->

| Prop       | Type                     | Default |
| ---------- | ------------------------ | ------- |
| `children` | `JSX.Element`            |         |
| `panel`    | `DisclosurePanelOptions` |         |

<!-- /api -->

`panel.start` and `panel.end` pad the content's sides, and `panel.gap` the space between its lines.

### CollapsibleTrigger

<!-- api:CollapsibleTrigger -->

| Prop                 | Type                                                 | Default   |
| -------------------- | ---------------------------------------------------- | --------- |
| `children`           | `string \| JSX.Element \| (string \| JSX.Element)[]` |           |
| `chevron`            | `"along" \| "down"`                                  | `"along"` |
| `disabled`           | `boolean`                                            |           |
| `class`              | `string \| null`                                     |           |
| `classList`          | `Record<string, boolean \| null \| undefined>`       |           |
| `style`              | `StyleProp<ViewStyle>`                               |           |
| `hoverStyle`         | `StyleProp<ViewStyle>`                               |           |
| `activeStyle`        | `StyleProp<ViewStyle>`                               |           |
| `focusVisibleStyle`  | `StyleProp<ViewStyle>`                               |           |
| `disabledStyle`      | `StyleProp<ViewStyle>`                               |           |
| `accessibilityLabel` | `string \| null`                                     |           |
| `testID`             | `string`                                             |           |
| `start`              | `number`                                             |           |
| `leadingWidth`       | `ListRowOptions["leadingWidth"]`                     |           |

<!-- /api -->

`start` pads the row before the title, and a `disabled:` class applies while the trigger is disabled. Its fill, edge and ink are classes, so an app's `class` restyles it (`<CollapsibleTrigger class="bg-destructive" />`); `style` wins over both.
