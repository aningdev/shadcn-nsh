---
title: Table
description: Composition parts for a bordered table card using the shared data-table classes.
related: [data-table]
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
    <TableRow>
      <TableCell>INV001</TableCell>
      <TableCell>Paid</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

The parts give screen readers a table; the look gives it the card and its hairlines. The table is
static: selection belongs to [`DataTable`](/components/data-table).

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

### A row the app calls out

```tsx
<TableBody>
  <TableRow class="bg-muted/60">
    <TableCell>INV001</TableCell>
  </TableRow>
  <TableRow>
    <TableCell>INV002</TableCell>
  </TableRow>
</TableBody>
```

### String children

```tsx
<TableHeader>
  <TableRow>
    <TableHead>Invoice</TableHead>
  </TableRow>
</TableHeader>
<TableBody>
  <TableRow>
    <TableCell>INV001</TableCell>
  </TableRow>
</TableBody>
<TableCaption>Four invoices</TableCaption>
```

## API

| Part           | Props                          | Description                                                           |
| -------------- | ------------------------------ | --------------------------------------------------------------------- |
| `Table`        | every `nsh/base` Table prop    | The app's rows as a bordered card; screen readers hear the base roles |
| `TableHeader`  | base props                     | The header band                                                       |
| `TableBody`    | base props                     | The body group                                                        |
| `TableFooter`  | base props                     | The footer band, a hairline above                                     |
| `TableRow`     | base props                     | A row with a hairline above                                           |
| `TableHead`    | `children` (string or element) | A column's header cell; a string is drawn in the quiet header text    |
| `TableCell`    | `children`                     | A body or footer cell; a string is drawn in the body text             |
| `TableCaption` | `children`                     | The caption under the rows; a string is drawn muted                   |

A static table has no selected row: `selected` used to say so on `TableRow`, but a row's state belongs
to whoever owns the set, and here that is [`DataTable`](/components/data-table) — its
`selection` is heard as selected and painted by the look's `rowSelected` fill. A `Table` row the app
wants to call out takes its own `class` (the example above): the look's classes come first, so the
app's win. A cell's text selects on its own, so a drag or a double click copies just that cell, and
the card keeps the library's selection tint behind it, the same tint an editor's selection and a
field's use.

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
