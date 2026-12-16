// Gallery fixture for reorder: an ItemGroup and a Listbox whose apps write their own order with
// `move(list, from, to)`. Each writes back the order and every `{from, to}` so a test reads them
// off the screen.
import { mount, signal, Text, View } from "nsh";

import {
  Item,
  ItemContent,
  ItemGroup,
  ItemTitle,
  Listbox,
  ListboxItem,
} from "../../../packages/ui";

const move = <T,>(list: readonly T[], from: number, to: number): T[] => {
  const next = [...list];
  const [row] = next.splice(from, 1);
  next.splice(to, 0, row);
  return next;
};

const column = { width: 180, flexDirection: "column", gap: 6 } as const;

function App() {
  const rows = signal(["Alpha", "Beta", "Gamma"]);
  const order = signal("alpha,beta,gamma");
  const events = signal("none");

  const picked = signal("nearby");
  const boxRows = signal(["nearby", "recent", "far"]);
  const boxOrder = signal("nearby,recent,far");
  const boxEvents = signal("none");
  return (
    <View style={{ flexDirection: "row", gap: 12, padding: 12 }}>
      <View style={column}>
        <Text testID="group-order" class="text-muted-foreground">
          groupOrder={order()}
        </Text>
        <Text testID="group-events" class="text-muted-foreground">
          groupEvents={events()}
        </Text>
        <ItemGroup
          testID="group"
          accessibilityLabel="Item rows"
          onReorder={({ from, to }) => {
            events.set(`${from}>${to}`);
            rows.set(move(rows(), from, to));
            order.set(rows().join(",").toLowerCase());
          }}
        >
          <Each of={rows()} key={(name) => name}>
            {(name) => (
              <Item testID={`group-row-${name().toLowerCase()}`}>
                <ItemContent>
                  <ItemTitle>{name()}</ItemTitle>
                </ItemContent>
              </Item>
            )}
          </Each>
        </ItemGroup>
      </View>

      <View style={column}>
        <Text testID="box-order" class="text-muted-foreground">
          boxOrder={boxOrder()}
        </Text>
        <Text testID="box-events" class="text-muted-foreground">
          boxEvents={boxEvents()}
        </Text>
        <Text testID="box-picked" class="text-muted-foreground">
          picked={picked()}
        </Text>
        <Listbox
          testID="box"
          accessibilityLabel="Box rows"
          value={picked()}
          onValueChange={(next) => picked.set(typeof next === "string" ? next : "none")}
          onReorder={({ from, to }) => {
            boxEvents.set(`${from}>${to}`);
            boxRows.set(move(boxRows(), from, to));
            boxOrder.set(boxRows().join(","));
          }}
        >
          <Each of={boxRows()} key={(value) => value}>
            {(value) => (
              <ListboxItem testID={`box-row-${value()}`} value={value()}>
                <ItemContent>
                  <ItemTitle>{value()}</ItemTitle>
                </ItemContent>
              </ListboxItem>
            )}
          </Each>
        </Listbox>
      </View>
    </View>
  );
}

mount(App);
