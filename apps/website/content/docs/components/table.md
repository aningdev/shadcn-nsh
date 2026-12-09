---
title: Table
description: Composition parts for a bordered table card using the shared data-table classes.
component: true
demo: table
---

## Installation

```npm
npx shadcn-nsh@latest add table
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Table } from "shadcn-nsh/table";
```

## Usage

```tsx
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
```

```tsx
<Table accessibilityLabel="Invoices">
  <TableHeader>
    <TableRow>
      <TableHead>Invoice</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow selected>
      <TableCell>INV001</TableCell>
      <TableCell>Paid</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

## Composition

Use the following composition to build a `Table`:

```text
Table
├── TableCaption
├── TableHeader
│   └── TableRow
│       └── TableHead
├── TableBody
│   └── TableRow
│       └── TableCell
└── TableFooter
    └── TableRow
        └── TableCell
```

## Examples

### Selected row

`TableRow` accepts `selected`: the row reports `selected: true` to accessibility, and the
`rowSelected` fill is its `selected:` class. An app restyles it with the same state —
`<TableRow selected class="selected:bg-destructive">` — and an unselected row is left alone. A plain
`class` does not paint a selected row: the state variant wins over it.

### String children

`TableHead`, `TableCell`, and `TableCaption` render strings with muted or foreground text.

## API

| Part           | Props                          | Description                                                            |
| -------------- | ------------------------------ | ---------------------------------------------------------------------- |
| `Table`        | every `nsh/base` Table prop    | The app's rows as a bordered card; screen readers hear the base roles  |
| `TableHeader`  | base props                     | The header band                                                        |
| `TableBody`    | base props                     | The body group                                                         |
| `TableFooter`  | base props                     | The footer band, a hairline above                                      |
| `TableRow`     | base props, `selected`         | A row with a hairline above; `selected` marks it selected and fills it |
| `TableHead`    | `children` (string or element) | A column's header cell; a string is drawn in the quiet header text     |
| `TableCell`    | `children`                     | A body or footer cell; a string is drawn in the body text              |
| `TableCaption` | `children`                     | The caption under the rows; a string is drawn muted                    |

### TableRow

<!-- api:TableRow -->

| Prop       | Type      | Default |
| ---------- | --------- | ------- |
| `selected` | `boolean` |         |

<!-- /api -->

A table's text selects cell by cell: `TableHead`, `TableCell` and `TableCaption` each take part in
selection on their own, so a drag over one cell or a double click in a figure copies just that, and
the table's card carries the theme's selection tint. Selecting a whole table at once is `nsh/base`'s
to offer; this layer does not wrap the table in a selection of its own.

### TableHead

<!-- api:TableHead -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### TableCell

<!-- api:TableCell -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### TableCaption

<!-- api:TableCaption -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->
