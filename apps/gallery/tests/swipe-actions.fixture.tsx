// Gallery fixture for swipe actions: a controlled row whose open side and action presses are
// written to the page, and a listbox of two rows that share one open side.
import { mount, signal, Text, View } from "nsh";

import {
  Item,
  ItemContent,
  ItemTitle,
  Listbox,
  ListboxItem,
  SwipeAction,
  SwipeActions,
  SwipeActionsLeading,
  SwipeActionsTrailing,
} from "../../../packages/ui";

const row = { width: 320 } as const;

function App() {
  const side = signal<"leading" | "trailing" | null>(null);
  const why = signal("none");
  const archives = signal(0);
  const deletes = signal(0);
  const pins = signal(0);
  const rowASide = signal<string>("closed");
  const rowAWhy = signal("none");
  const rowBSide = signal<string>("closed");
  const rowBWhy = signal("none");

  const shown = (value: "leading" | "trailing" | null) => value ?? "closed";

  return (
    <View
      testID="page"
      style={{ flexDirection: "column", alignItems: "flex-start", gap: 12, padding: 12 }}
    >
      <Text testID="controlled-side" class="text-muted-foreground">
        controlled={shown(side())}
      </Text>
      <Text testID="controlled-why" class="text-muted-foreground">
        why={why()}
      </Text>
      <Text testID="counts" class="text-muted-foreground">
        archives={archives()} deletes={deletes()} pins={pins()}
      </Text>
      <View style={row}>
        <SwipeActions
          testID="controlled-row"
          accessibilityLabel="Controlled row"
          value={side()}
          onValueChange={(next, details) => {
            side.set(next);
            why.set(details.reason);
          }}
        >
          <SwipeActionsLeading>
            <SwipeAction
              testID="archive-action"
              accessibilityLabel="Archive"
              tone="primary"
              onPress={() => archives.set(archives() + 1)}
            >
              Archive
            </SwipeAction>
          </SwipeActionsLeading>
          <SwipeActionsTrailing>
            <SwipeAction
              testID="delete-action"
              accessibilityLabel="Delete"
              tone="destructive"
              onPress={() => deletes.set(deletes() + 1)}
            >
              Delete
            </SwipeAction>
            <SwipeAction
              testID="pin-action"
              accessibilityLabel="Pin"
              onPress={() => pins.set(pins() + 1)}
            >
              Pin
            </SwipeAction>
          </SwipeActionsTrailing>
          <Item testID="controlled-item">
            <ItemContent>
              <ItemTitle>Controlled message</ItemTitle>
            </ItemContent>
          </Item>
        </SwipeActions>
      </View>

      <Text testID="row-a-side" class="text-muted-foreground">
        rowA={rowASide()} {rowAWhy()}
      </Text>
      <Text testID="row-b-side" class="text-muted-foreground">
        rowB={rowBSide()} {rowBWhy()}
      </Text>
      <View style={row}>
        <Listbox testID="swipe-list" accessibilityLabel="Swipe list">
          <SwipeActions
            testID="row-a"
            onValueChange={(next, details) => {
              rowASide.set(shown(next));
              rowAWhy.set(details.reason);
            }}
          >
            <SwipeActionsTrailing>
              <SwipeAction testID="row-a-delete" tone="destructive" onPress={() => {}}>
                Delete
              </SwipeAction>
            </SwipeActionsTrailing>
            <ListboxItem value="a" textValue="First message" testID="row-a-item">
              <ItemContent>
                <ItemTitle>First message</ItemTitle>
              </ItemContent>
            </ListboxItem>
          </SwipeActions>
          <SwipeActions
            testID="row-b"
            onValueChange={(next, details) => {
              rowBSide.set(shown(next));
              rowBWhy.set(details.reason);
            }}
          >
            <SwipeActionsTrailing>
              <SwipeAction testID="row-b-delete" tone="destructive" onPress={() => {}}>
                Delete
              </SwipeAction>
            </SwipeActionsTrailing>
            <ListboxItem value="b" textValue="Second message" testID="row-b-item">
              <ItemContent>
                <ItemTitle>Second message</ItemTitle>
              </ItemContent>
            </ListboxItem>
          </SwipeActions>
        </Listbox>
      </View>
    </View>
  );
}

mount(App);
