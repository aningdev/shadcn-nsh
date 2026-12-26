// A table whose app drops its first column and leaves the rows as they are.
import { mount, signal, View } from "nsh";
import type { DataTableColumn } from "nsh/base";

import { Button, DataTable } from "../../../packages/ui";

const columns: DataTableColumn[] = [
  { key: "name", title: "Name", width: 80 },
  { key: "city", title: "City", width: 80 },
  { key: "score", title: "Score", width: 80 },
];

const rows = [{ name: "Ada", city: "Oslo", score: 12 }];

function App() {
  const shown = signal(columns);
  return (
    <View style={{ gap: 12, padding: 12 }}>
      <Button onPress={() => shown.set(columns.slice(1))}>Drop the first</Button>
      <DataTable
        accessibilityLabel="People"
        style={{ width: 280, height: 120 }}
        columns={shown()}
        data={rows}
      />
    </View>
  );
}

mount(App);
