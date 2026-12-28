// Large tabular data with sorting, selection and resizable columns.

import { computed, split } from "nsh";
import {
  DataTable as BaseDataTable,
  type DataTableClasses,
  type DataTableProps as BaseDataTableProps,
  type DataTableSelection,
} from "nsh/base";

import { joinClass, mergeClasses } from "./lib/look";
import { baseChange, type ChangeDetails } from "./lib/state";
import { dataTableClasses, tableFrame } from "./lib/table-look";
import { tabularNumerals } from "./lib/typography";

/** A column of a table (`columns`), from `nsh/base`. */
export type { DataTableColumn } from "nsh/base";

/** A cell the app draws (`renderCell`), from `nsh/base`. */
export type { DataTableCell } from "nsh/base";

/** The column a table is sorted by and its direction (`sort`, `onSortChange`), from `nsh/base`. */
export type { DataTableSort } from "nsh/base";

/** The rows a table has selected (`selection`, `onSelectionChange`), from `nsh/base`. */
export type { DataTableSelection } from "nsh/base";

/** A press on a cell (`onCellPress`), from `nsh/base`. */
export type { DataTablePress } from "nsh/base";

/** A press on a column header (`onColumnPress`), from `nsh/base`. */
export type { DataTableColumnPress } from "nsh/base";

/** A table's ref, from `nsh/base`. */
export type { DataTableRef } from "nsh/base";

/**
 * `nsh/base` DataTable wearing the shared table look. Sorting, selection,
 * resize, and column moves stay in base.
 */
export type DataTableProps<T = unknown> = Omit<BaseDataTableProps<T>, "onSelectionChange"> & {
  /** What is selected changed: the selection (`null`: nothing), and `details` (`reason: "none"`:
   * `nsh/base` carries no reason). */
  onSelectionChange?: (selection: DataTableSelection | null, details: ChangeDetails) => void;
};

/** The classes of a table's parts, from `nsh/base`. */
export type { DataTableClasses };

/** A value column's figures are tabular: an end-aligned column reads as a column of numbers. */
function withTabularNumericColumns<T>(columns: DataTableProps<T>["columns"]) {
  if (!columns) return columns;
  return columns.map((column) =>
    column.align === "end"
      ? {
          ...column,
          cellClass: joinClass(tabularNumerals, column.cellClass),
          headerClass: joinClass(tabularNumerals, column.headerClass),
        }
      : column,
  );
}

/**
 * A table that scrolls both ways over any number of rows and columns. Its value columns wear tabular
 * numerals. Its rows stay 32 points in both idioms (the table has no size axis): nine of a phone's
 * fit, where six finger-sized rows would.
 */
export function DataTable<T>(props: DataTableProps<T>) {
  const [, rest] = split(props, ["classes", "class", "classList", "style", "onSelectionChange"]);
  // Kept until the app's columns change: base draws every cell again for a new list.
  const columns = computed(() => withTabularNumericColumns(props.columns));
  return (
    <BaseDataTable
      {...rest}
      columns={columns()}
      onSelectionChange={(event) => props.onSelectionChange?.(event.selection, baseChange())}
      classes={mergeClasses(dataTableClasses, props.classes)}
      class={props.class}
      classList={props.classList}
      style={[tableFrame().style, props.style ?? null]}
    />
  );
}
