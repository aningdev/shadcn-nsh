---
title: Button group
description: Buttons joined into one control, in a row or a column.
component: true
demo: button-group
---

## Installation

```npm
npx shadcn-nsh@latest add button-group
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { ButtonGroup } from "shadcn-nsh/button-group";
```

## Usage

A group styles itself and not its children, so spread `buttonGroupItem(position)` onto each control with `"first"`, `"middle"` or `"last"`.

```tsx
import { ButtonGroup, buttonGroupItem } from "@/components/ui/button-group";
```

```tsx
<ButtonGroup>
  <Button variant="outline" {...buttonGroupItem("first")}>
    Back
  </Button>
  <Button variant="outline" {...buttonGroupItem("middle")}>
    Archive
  </Button>
  <Button variant="outline" {...buttonGroupItem("last")}>
    Next
  </Button>
</ButtonGroup>
```

## Composition

Use the following composition to build a `ButtonGroup`:

```text
ButtonGroup
├── ButtonGroupText
└── ButtonGroupSeparator
```

## Examples

### A column

```tsx
<ButtonGroup orientation="vertical">
  <Button variant="outline" {...buttonGroupItem("first")}>
    Copy the path
  </Button>
  <Button variant="outline" {...buttonGroupItem("middle")}>
    Open in a new window
  </Button>
  <Button variant="outline" {...buttonGroupItem("last")}>
    Reveal in the file manager
  </Button>
</ButtonGroup>
```

### With a separator

```tsx
<ButtonGroup>
  <Button variant="secondary" {...buttonGroupItem("first")}>
    Cut
  </Button>
  <ButtonGroupSeparator />
  <Button variant="secondary" {...buttonGroupItem("last")}>
    Copy
  </Button>
</ButtonGroup>
```

### With a text addon

```tsx
<ButtonGroup>
  <ButtonGroupText {...buttonGroupItem("first")}>Path</ButtonGroupText>
  <Button variant="outline" {...buttonGroupItem("last")}>
    Copy
  </Button>
</ButtonGroup>
```

### Split button

```tsx
import { ChevronDown } from "lucide";

<ButtonGroup>
  <Button variant="default" {...buttonGroupItem("first")}>
    Save
  </Button>
  <ButtonGroupSeparator />
  <Button
    variant="default"
    accessibilityLabel="More save options"
    {...buttonGroupItem("last")}
    icon={ChevronDown}
  />
</ButtonGroup>;
```

```tsx
<ButtonGroup>
  <Button variant="outline" {...buttonGroupItem("first")}>
    Follow
  </Button>
  <Button
    variant="outline"
    accessibilityLabel="More follow options"
    {...buttonGroupItem("last")}
    icon={ChevronDown}
  />
</ButtonGroup>
```

## API

| Part                   | Props                                                                | Description                                                                                             |
| ---------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `ButtonGroup`          | `orientation`: `"horizontal" \| "vertical"` (default `"horizontal"`) | Buttons joined into one control, in a row or a column, read as one set.                                 |
| `ButtonGroupText`      | —                                                                    | A word inside the group, joined with `buttonGroupItem`.                                                 |
| `ButtonGroupSeparator` | `orientation`: `"horizontal" \| "vertical"`                          | A separator, perpendicular to the group unless set (down a row, across a column). Hidden from a reader. |

### ButtonGroup

<!-- api:ButtonGroup -->

| Prop          | Type                         | Default        |
| ------------- | ---------------------------- | -------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` |

<!-- /api -->

`buttonGroupItem(position, orientation?)` returns the join each control wears; `orientation` follows the group, so pass it only for a control joined outside one. An app's own `class` or `style` comes after the join and wins. The group is `role="group"`, so a reader hears its buttons as one set.

### ButtonGroupSeparator

<!-- api:ButtonGroupSeparator -->

| Prop          | Type                                                                               | Default |
| ------------- | ---------------------------------------------------------------------------------- | ------- |
| `orientation` | `"horizontal" \| "vertical"` (perpendicular to the group's orientation by default) |         |

<!-- /api -->

Filled buttons (`default`, `secondary`) take a separator instead of a join.
