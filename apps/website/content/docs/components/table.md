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

The parts give screen readers a table; the look gives it the card and its hairlines.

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

```tsx
<TableRow selected>
  <TableCell>INV001</TableCell>
</TableRow>

<TableRow selected class="selected:bg-destructive">
  <TableCell>INV002</TableCell>
</TableRow>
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

`selected` is heard as selected, and fills the row as its `selected:` class, so an app restyles it
with a `selected:` class too — a plain `class` loses to the state. A cell's text selects on its own,
so a drag or a double click copies just that cell, and the card keeps the library's selection tint
behind it, the same tint an editor's selection and a field's use. Selecting the table as a whole is
`nsh/base`'s to offer: this layer wraps the table in no selection of its own.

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
