import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { DataTable, type DataTableSelection } from "../../../packages/ui";

// A table whose cells count themselves: what a new selection draws again, and what new columns do.
const rows = Array.from({ length: 20 }, (_, row) => ({ name: `Row ${row}`, total: row }));
const selection = signal<DataTableSelection | null>({ row: 3 });
const count = signal(0);
let drawn = 0;

const columnsNamed = (title: string) => [
  { key: "name", title: "Name", width: 160 },
  {
    key: "total",
    title,
    width: 120,
    align: "end" as const,
    renderCell: () => {
      drawn += 1;
      return <Text>Ready</Text>;
    },
  },
];
const columns = signal(columnsNamed("Total"));

const read = () => {
  count.set(drawn);
  drawn = 0;
};

mount(() => (
  <View class="flex-1">
    <Text>{`drawn=${count()}`}</Text>
    <BaseButton onPress={read}>
      <Text>Read</Text>
    </BaseButton>
    <BaseButton onPress={() => selection.set({ row: 4 })}>
      <Text>Next row</Text>
    </BaseButton>
    <BaseButton onPress={() => columns.set(columnsNamed("Amount"))}>
      <Text>New columns</Text>
    </BaseButton>
    <DataTable class="flex-1" columns={columns()} data={rows} selection={selection()} />
  </View>
));
