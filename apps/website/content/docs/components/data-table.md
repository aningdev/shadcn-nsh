---
title: DataTable
description: A striped table with sortable, resizable columns.
related: [table]
component: true
demo: data-table
---

## Installation

```npm
npx shadcn-nsh@latest add data-table
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { DataTable } from "shadcn-nsh/data-table";
```

## Usage

```tsx
import { DataTable } from "@/components/ui/data-table";
```

```tsx
<DataTable columns={columns} data={rows} stripe />
```

A table that fills and scrolls in the box it is given, with sortable, resizable columns. For a card
of bordered rows, use [Table](/components/table).

## Examples

### Columns

```tsx
const columns: DataTableColumn[] = [
  { key: "id", title: "ID", width: 56, align: "end", sortable: true },
  { key: "name", title: "Name", width: 120, sortable: true },
  { key: "score", title: "Score", width: 72, align: "end", sortable: true },
];
```

### Stripes

```tsx
<DataTable columns={columns} data={people} stripe />
```

### A fixed body

```tsx
<View style={{ height: 200 }}>
  <DataTable columns={columns} data={people} style={{ flex: 1 }} />
</View>
```

### Fit padding

```tsx
columns.map((column) => ({ ...column, fitPadding: 16 }));
```

### Fixed columns

```tsx
const columns: DataTableColumn[] = [
  { key: "id", title: "ID", width: 70, align: "end", fixed: true, sortable: true },
  { key: "name", title: "Name", width: 150, fixed: true, sortable: true },
  { key: "city", title: "City", width: 120, sortable: true },
  { key: "team", title: "Team", width: 110 },
  { key: "level", title: "Level", width: 90 },
  { key: "joined", title: "Joined", width: 110 },
  { key: "score", title: "Score", width: 90, align: "end", sortable: true },
  { key: "handle", title: "Handle", width: 140 },
];

<View style={{ height: 300 }}>
  <DataTable columns={columns} data={people} style={{ flex: 1 }} />
</View>;
```

### Selecting

```tsx
const mode = signal<"row" | "cell" | "column">("row");
const selection = signal<DataTableSelection | null>(null);

const setMode = (next: "row" | "cell" | "column") => {
  mode.set(next);
  selection.set(null);
};

<DataTable
  columns={columns}
  data={people}
  rowSelectable={mode() === "row"}
  cellSelectable={mode() === "cell"}
  columnSelectable={mode() === "column"}
  selection={selection()}
  onSelectionChange={(next) => selection.set(next)}
  onRowPress={({ row, column }) => log(`row ${row}, column ${column}`)}
/>;
```

## API

Every prop of [`nsh/base` DataTable](https://nsh.dev/elements/data-table) passes through, and
`classes` goes over the table look. `width`, `align`, `sortable`, `fixed` and `fitPadding` are per
column.

| Part        | Props                                                          | Description                             |
| ----------- | -------------------------------------------------------------- | --------------------------------------- |
| `DataTable` | every `nsh/base` DataTable prop; `classes` over the table look | A striped table, sortable and resizable |

### DataTable

<!-- api:DataTable -->

| Prop                | Type                                                                      | Default |
| ------------------- | ------------------------------------------------------------------------- | ------- |
| `onSelectionChange` | `(selection: DataTableSelection \| null, details: ChangeDetails) => void` |         |

<!-- /api -->

Rows and column titles select by default, `cellSelectable` adds cells, and `selection` sets a
selection back, so what stays selected is the app's call; a selection of a kind that does not select
is cleared. `onSelectionChange` reports `{ row, column }`, both zero-based, and `reason: "none"`.
`selectOnModifierPress={false}` leaves ranges and sets to the app, reported by `onRowPress` and
`onColumnPress` — each with the clicks and whether Shift, Control, Alt or the platform key was held
— and painted with `rowClasses`, `cellClasses` or a column's `headerClass` and `cellClass`.
`fixed: true` pins a column — `"left"` and `"right"` name the edge — at its `width` while the rest
scrolls under it: fixed columns lead the row, keep their order in the header too, and the seam
between them and the scrolling body takes the border tone (`classes.fixedEdge`). `fitPadding` is the
room the look adds beside the text: 8 points either side of a cell, so 16 fits a
plain column, while a header adds 8 before its title and 4 before its sort button.
