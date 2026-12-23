import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton, type DataTableColumn } from "nsh/base";

import { DataTable, type DataTableCell } from "../../../packages/ui";

const columns: DataTableColumn[] = [
  { key: "name", title: "Name", width: 100 },
  { key: "city", title: "City", width: 80 },
  { key: "score", title: "Score", width: 70, align: "end", sortable: true },
];

const rows = [
  { name: "Ada", city: "Oslo", score: 12 },
  { name: "Linus", city: "Lima", score: 8 },
  { name: "Grace", city: "Kyoto", score: -3 },
];

const cellColumns: DataTableColumn[] = [
  { key: "name", title: "Name", width: 100 },
  { key: "city", title: "City", width: 100 },
];

const cellRows = [
  { name: "Nia", city: "Oslo" },
  { name: "Ken", city: "Lima" },
];

const customColumns: DataTableColumn[] = [
  { key: "name", title: "Name", width: 80 },
  {
    key: "city",
    title: "City",
    width: 110,
    renderCell: (cell: DataTableCell) => <Text>{`custom:${cell.text}`}</Text>,
  },
  {
    key: "score",
    title: "Score",
    width: 90,
    align: "end",
    renderCell: (cell: DataTableCell) => <Text>{`end:${cell.text}`}</Text>,
  },
];

const customRows = [{ name: "Mia", city: "Rome", score: 7 }];

function App() {
  const row = signal("none");
  const sort = signal("none");
  const locked = signal(false);
  const cell = signal("none");
  return (
    <View>
      <DataTable
        accessibilityLabel="People"
        style={{ width: 280, height: 160 }}
        columns={columns}
        data={rows}
        rowSelectable={!locked()}
        onSelectionChange={(selection) =>
          row.set(selection?.row == null ? "none" : String(selection.row))
        }
        onSortChange={(e) =>
          sort.set(e.sort ? `${e.sort.key}:${e.sort.direction ?? "ascending"}` : "none")
        }
      />
      <Text>{`sel=${row()}`}</Text>
      <Text>{`sort=${sort()}`}</Text>
      <BaseButton onPress={() => locked.set(true)}>
        <Text>Lock</Text>
      </BaseButton>

      <DataTable
        accessibilityLabel="Cells"
        style={{ width: 240, height: 120 }}
        columns={cellColumns}
        data={cellRows}
        cellSelectable
        rowHeader={false}
        onSelectionChange={(next) => {
          cell.set(next?.row == null ? "none" : `${next.row},${next.column ?? ""}`);
        }}
      />
      <Text>{`cell=${cell()}`}</Text>

      <DataTable
        accessibilityLabel="Custom cells"
        style={{ width: 280, height: 80 }}
        columns={customColumns}
        data={customRows}
      />
    </View>
  );
}

mount(App);
