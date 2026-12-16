// Keyboard fixture for swipe actions: one controlled row that writes its open side and why it
// changed. On a touch platform it takes keyboard focus itself, as a hardware keyboard's focus
// would, because the headless iOS engine's Tab visits text fields only.
import { mount, platform, signal, Text, View } from "nsh";
import type { ViewRef } from "nsh";

import {
  Item,
  ItemContent,
  ItemTitle,
  SwipeAction,
  SwipeActions,
  SwipeActionsLeading,
  SwipeActionsTrailing,
} from "../../../packages/ui";

function App() {
  const side = signal<"leading" | "trailing" | null>(null);
  const why = signal("none");
  const ready = signal(false);
  const requested = signal(false);
  const rowRef = signal<ViewRef | null>(null);
  const touch = !platform.desktop;

  return (
    <View
      testID="page"
      style={{ flexDirection: "column", alignItems: "flex-start", gap: 12, padding: 12 }}
    >
      <Text testID="side" class="text-muted-foreground">
        {`side=${side() ?? "closed"}`}
      </Text>
      <Text testID="why" class="text-muted-foreground">
        {`why=${why()}`}
      </Text>
      <Text testID="ready">{`ready=${ready()}`}</Text>
      <View style={{ width: 320 }}>
        <SwipeActions
          testID="keyboard-row"
          accessibilityLabel="Keyboard row"
          ref={(view) => rowRef.set(view)}
          onLayout={() => {
            if (touch && !requested()) {
              requested.set(true);
              setTimeout(() => rowRef()?.focus(), 0);
            }
          }}
          onFocusIn={() => ready.set(true)}
          value={side()}
          onValueChange={(next, details) => {
            side.set(next);
            why.set(details.reason);
          }}
        >
          <SwipeActionsLeading>
            <SwipeAction
              testID="keyboard-archive"
              accessibilityLabel="Archive"
              tone="primary"
              onPress={() => {}}
            >
              Archive
            </SwipeAction>
          </SwipeActionsLeading>
          <SwipeActionsTrailing>
            <SwipeAction
              testID="keyboard-delete"
              accessibilityLabel="Delete"
              tone="destructive"
              onPress={() => {}}
            >
              Delete
            </SwipeAction>
          </SwipeActionsTrailing>
          <Item testID="keyboard-item">
            <ItemContent>
              <ItemTitle>Keyboard message</ItemTitle>
            </ItemContent>
          </Item>
        </SwipeActions>
      </View>
    </View>
  );
}

mount(App);
