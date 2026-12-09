// A table row's look is classes: the app's `class` after them wins, a state variant of the app's
// wins only while the row is selected, and the row says to accessibility which state it is in.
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
          <TableRow testID="selected" selected>
            <TableCell>Selected row</TableCell>
          </TableRow>
          <TableRow testID="selected-over" selected class="selected:bg-destructive">
            <TableCell>Selected over row</TableCell>
          </TableRow>
          <TableRow testID="selected-over-off" class="selected:bg-destructive">
            <TableCell>Selected over off row</TableCell>
          </TableRow>
          <TableRow testID="bg-over" class="bg-destructive">
            <TableCell>Bg over row</TableCell>
          </TableRow>
          <TableRow testID="app-state-wins" selected accessibilityState={{ selected: false }}>
            <TableCell>App state wins row</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </View>
  );
}

mount(App);
