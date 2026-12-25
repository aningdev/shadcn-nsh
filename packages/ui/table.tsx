// A small static table composed from its parts.

import type { JSX, TextStyle } from "nsh";
import { context, split } from "nsh";
import {
  Table as BaseTable,
  TableBody as BaseTableBody,
  type TableBodyProps as BaseTableBodyProps,
  TableCaption as BaseTableCaption,
  type TableCaptionProps as BaseTableCaptionProps,
  TableCell as BaseTableCell,
  type TableCellProps as BaseTableCellProps,
  TableFooter as BaseTableFooter,
  type TableFooterProps as BaseTableFooterProps,
  TableHead as BaseTableHead,
  TableHeader as BaseTableHeader,
  type TableHeaderProps as BaseTableHeaderProps,
  type TableHeadProps as BaseTableHeadProps,
  type TableProps as BaseTableProps,
  TableRow as BaseTableRow,
  type TableRowProps as BaseTableRowProps,
} from "nsh/base";

import { stroke } from "../theme";
import { joinClass, selectionClass, strokeWidthClass } from "./lib/look";
import { motionClass } from "./lib/motion";
import { dataTableClasses, tableBand, tableFrame } from "./lib/table-look";
import { tabularNumerals, typeClass } from "./lib/typography";
import { AsText } from "./lib/utils";

/** Theme layer on `nsh/base` Table: a bordered card. Sorting and selection belong to `DataTable`. */
export type TableProps = BaseTableProps;

/** The header band. */
export type TableHeaderProps = BaseTableHeaderProps;

/** The body group. */
export type TableBodyProps = BaseTableBodyProps;

/** The footer band. */
export type TableFooterProps = BaseTableFooterProps;

/** A row. Selection belongs to `DataTable`: a static row has no chosen state, so a row the app
 * calls out is its own `class`. */
export type TableRowProps = BaseTableRowProps;

/** A column header. A string is drawn in the quiet header text. */
export type TableHeadProps = Omit<BaseTableHeadProps, "children"> & {
  children?: string | JSX.Element;
};

/** A cell. A string is drawn in the body text. */
export type TableCellProps = Omit<BaseTableCellProps, "children"> & {
  children?: string | JSX.Element;
};

/** The caption under the table. A string is drawn muted. */
export type TableCaptionProps = Omit<BaseTableCaptionProps, "children"> & {
  children?: string | JSX.Element;
};

/**
 * A table of the app's rows: a bordered card. Screen readers hear the base roles.
 *
 * A cell's text selects on its own (`userSelect: "text"`), so a drag over one cell or a double
 * click in a figure copies just that, and the table's card carries the highlight the rest of the
 * library gives a selection (`selectionClass`).
 */
export function Table(props: TableProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  return (
    <BaseTable
      {...rest}
      // The bands end at the frame's corners.
      class={joinClass(`${tableFrame().class} ${selectionClass} overflow-hidden`, props.class)}
      classList={props.classList}
      style={[tableFrame().style, props.style ?? null]}
    />
  );
}

/** The header band. */
export function TableHeader(props: TableHeaderProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  return (
    <HeaderContext.Provider value={true}>
      <BaseTableHeader
        {...rest}
        class={joinClass(dataTableClasses.header, props.class)}
        classList={props.classList}
        style={props.style}
      />
    </HeaderContext.Provider>
  );
}

/** The body group. */
export function TableBody(props: TableBodyProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  return (
    <BaseTableBody
      {...rest}
      class={joinClass(undefined, props.class)}
      classList={props.classList}
      style={props.style}
    />
  );
}

/** The footer band. */
export function TableFooter(props: TableFooterProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  return (
    <BaseTableFooter
      {...rest}
      class={joinClass(tableBand, props.class)}
      classList={props.classList}
      style={props.style}
    />
  );
}

/** A row: a hairline above it. A static table has no selection (`DataTable` owns that), so a row
 * the app wants to call out takes its own `class`. */
export function TableRow(props: TableRowProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  const inHeader = HeaderContext();
  return (
    <BaseTableRow
      {...rest}
      class={joinClass(
        `${motionClass("colors")} ${ruleClass}${inHeader ? " first:border-t-0" : ""}`,
        props.class,
      )}
      classList={props.classList}
      style={props.style}
    />
  );
}

/** A column's header cell. */
export function TableHead(props: TableHeadProps) {
  const [, rest] = split(props, ["class", "classList", "style", "children"]);
  return (
    <BaseTableHead
      {...rest}
      class={joinClass(`${cellClass} ${textClass.head}`, props.class)}
      classList={props.classList}
      style={props.style}
    >
      <AsText style={cellText} class={joinClass(textSize.head, tabularNumerals)}>
        {props.children}
      </AsText>
    </BaseTableHead>
  );
}

/** A body or footer cell. */
export function TableCell(props: TableCellProps) {
  const [, rest] = split(props, ["class", "classList", "style", "children"]);
  return (
    // No width of its own: a column's width is the app's, set on its head and its cells
    // alike (`w-24`, `flex-1`), so the two rows line up.
    <BaseTableCell
      {...rest}
      class={joinClass(`${cellClass} ${textClass.cell}`, props.class)}
      classList={props.classList}
      style={props.style}
    >
      <AsText style={cellText} class={joinClass(textSize.cell, tabularNumerals)}>
        {props.children}
      </AsText>
    </BaseTableCell>
  );
}

/** The caption under the rows. */
export function TableCaption(props: TableCaptionProps) {
  const [, rest] = split(props, ["class", "classList", "style", "children"]);
  return (
    <BaseTableCaption
      {...rest}
      class={joinClass(`${ruleClass} px-2 py-2 ${textClass.caption}`, props.class)}
      classList={props.classList}
      style={props.style}
    >
      <AsText style={cellText} class={textSize.caption}>
        {props.children}
      </AsText>
    </BaseTableCaption>
  );
}

// Private helpers

/** A cell's text takes part in selection on its own: a table's data is read and copied cell by
 * cell, and a whole-table selection would have to be a frame `nsh/base`'s Table does not offer. */
const cellText: TextStyle = { userSelect: "text" };

/** The ink a part wears on its own view, so an app's `class` on that part (after it) restyles the
 * text it draws by inheritance; `style` stays strongest. */
const textClass = {
  head: "text-muted-foreground",
  cell: "text-card-foreground",
  caption: "text-muted-foreground",
} as const;

/** The text's type, on the `Text` itself (a size, not a look): the `label` size for heads and
 * cells (the body's weight under a cell), the `detail` size under the rows. */
const textSize = {
  get head(): string {
    return typeClass("label", "label");
  },
  get cell(): string {
    return typeClass("label", "body");
  },
  get caption(): string {
    return typeClass("detail", "body");
  },
};

/** A head and a cell share it: the look's cell padding, and the same vertical padding so a column's two rows line up. */
const cellClass = `${dataTableClasses.cell} py-2`;

/** A rule on the top edge of a row or the caption, as `DataTable`'s rows have: the first body row
 * closes the header, the next closes the row above it, and the frame's edge closes the last, so no
 * rule doubles the frame. The header's first row has none. */
const ruleClass = `${strokeWidthClass("top", stroke.hairline)} border-line`;

/** Whether a row stands in the header, whose first row meets the frame's edge. */
const HeaderContext = context(false);
