// A table row's look is classes: the app's `class` after them wins, and a `Table` row states no
// chosen state of its own — `DataTable` owns the selection.
import { mount, View } from "nsh";

import { Table, TableBody, TableCell, TableRow } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <View testID="destructive" class="bg-destructive" style={{ width: 8, height: 8 }} />
      <Table accessibilityLabel="Rows">
        <TableBody>
          <TableRow testID="plain">
            <TableCell>Plain row</TableCell>
          </TableRow>
          <TableRow testID="bg-over" class="bg-destructive">
            <TableCell>Bg over row</TableCell>
          </TableRow>
          <TableRow testID="tinted" class="bg-muted">
            <TableCell>Tinted row</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </View>
  );
}

mount(App);
