import { mount, View } from "nsh";

import {
  NumberInput,
  Progress,
  ProgressValue,
  Stat,
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 12, width: 320 }}>
      <Stat testID="stat" label="Umsatz" value="−1.234,50 €" note="−12 %" />
      <Stat testID="stat-empty" label="Leer" value="—" note="keine Angabe" />
      <Stat testID="stat-compact" label="Kompakt" value="1,2 Mio." note="€" />

      <View style={{ flexDirection: "row", gap: 24 }}>
        <Stat testID="stat-num-a" label="A" value="111" />
        <Stat testID="stat-num-b" label="B" value="888" />
      </View>

      <Table testID="table">
        <TableBody>
          <TableRow>
            <TableCell testID="cell-num-a">111</TableCell>
            <TableCell testID="cell-num-b">888</TableCell>
            <TableCell testID="cell-empty">—</TableCell>
          </TableRow>
          <TableRow>
            <TableCell testID="cell-negative">−1.234,50</TableCell>
            <TableCell testID="cell-locale">1.234,50</TableCell>
            <TableCell testID="cell-compact">1,2 Mio.</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <View testID="progress-a">
        <Progress value={11} style={{ width: 200 }} accessibilityLabel="A">
          <ProgressValue />
        </Progress>
      </View>
      <View testID="progress-b">
        <Progress value={88} style={{ width: 200 }} accessibilityLabel="B">
          <ProgressValue />
        </Progress>
      </View>
      <View testID="progress-empty">
        <Progress value={50} indeterminate style={{ width: 200 }} accessibilityLabel="Leer">
          <ProgressValue />
        </Progress>
      </View>

      <NumberInput
        testID="negative-input"
        defaultValue={-42}
        min={-100}
        step={1}
        accessibilityLabel="Kontostand"
      />
    </View>
  );
}

mount(App);
