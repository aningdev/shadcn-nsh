// The dates family's look is classes, so an app's own `class` (and a state variant of it) restyles a
// part where it is used, and `style` still wins over both. Each calendar shows its own month, so a
// day's accessible name (its date) names one calendar's day.
import { colors } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import {
  Calendar,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "../../../packages/ui";

const at = (month: number, day: number) =>
  `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

const picker = (testID: string, rest: Record<string, unknown>) => (
  <DatePicker value={at(12, 17)}>
    <DatePickerTrigger testID={testID} {...rest} />
    <DatePickerContent accessibilityLabel="Pick a date" />
  </DatePicker>
);

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      {/* The two fills every assertion compares against: the destructive one the app's classes
          ask for, and the accent its `style` asks for. */}
      <View testID="ref-destructive" class="bg-destructive" style={{ height: 4 }} />
      <View testID="ref-accent" style={{ height: 4, backgroundColor: colors.accent }} />

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {/* A day's fill: the look's, the app's class over it, `style` over both. */}
        <Calendar testID="cal" defaultValue={at(12, 17)} />
        <Calendar testID="cal-over" defaultValue={at(10, 17)} itemClass="bg-destructive" />
        <Calendar
          testID="cal-styled"
          defaultValue={at(9, 17)}
          itemClass="bg-destructive"
          itemStyle={{ backgroundColor: colors.accent }}
        />
        <Calendar
          testID="cal-styled-ref"
          defaultValue={at(8, 17)}
          itemStyle={{ backgroundColor: colors.accent }}
        />
        {/* The app's state class: it paints the chosen day, and leaves the others as they were. */}
        <Calendar testID="cal-state" defaultValue={at(7, 17)} itemClass="selected:bg-destructive" />
      </View>

      {/* A row's fill and a cell's ink: the look's, the app's class over it, `style` over both. A
          chosen row states its selection, so the look's fill is a `selected:` class and the app's
          `selected:` class is what paints it. */}
      <Table testID="table">
        <TableBody>
          <TableRow testID="row">
            <TableCell testID="cell-plain">Plain</TableCell>
          </TableRow>
          <TableRow testID="row-over" class="bg-destructive">
            <TableCell testID="cell-over" class="text-destructive">
              Over
            </TableCell>
          </TableRow>
          <TableRow testID="row-chosen" selected class="selected:bg-destructive">
            <TableCell>Chosen</TableCell>
          </TableRow>
          <TableRow testID="row-chosen-look" selected>
            <TableCell>Chosen plain</TableCell>
          </TableRow>
          <TableRow
            testID="row-styled"
            class="bg-destructive"
            style={{ backgroundColor: colors.accent }}
          >
            <TableCell>Styled</TableCell>
          </TableRow>
          <TableRow testID="row-styled-ref" style={{ backgroundColor: colors.accent }}>
            <TableCell>Ref</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      {/* A pressed field's fill, the same three ways. */}
      {picker("trigger", {})}
      {picker("trigger-over", { class: "bg-destructive" })}
      {picker("trigger-styled", {
        class: "bg-destructive",
        style: { backgroundColor: colors.accent },
      })}
      {picker("trigger-styled-ref", { style: { backgroundColor: colors.accent } })}
    </View>
  );
}

mount(App);
