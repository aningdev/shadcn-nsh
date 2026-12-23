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

The parts give screen readers a table. The table is static: selection belongs to [`DataTable`](/components/data-table).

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

| Part           | Props                          | Description                       |
| -------------- | ------------------------------ | --------------------------------- |
| `Table`        | every `nsh/base` Table prop    | A static table of the app's rows. |
| `TableHeader`  | base props                     | The header band.                  |
| `TableBody`    | base props                     | The body group.                   |
| `TableFooter`  | base props                     | The footer band.                  |
| `TableRow`     | base props                     | A row.                            |
| `TableHead`    | `children` (string or element) | A column's header cell.           |
| `TableCell`    | `children`                     | A body or footer cell.            |
| `TableCaption` | `children`                     | The caption under the rows.       |

A row can take its own `class`. A cell's text selects on its own, so a drag or a double click copies just that cell.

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
