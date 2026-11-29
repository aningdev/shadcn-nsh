import { mount, signal, Text, View } from "nsh";

import { Button, Segmented, SegmentedItem, SegmentedList } from "../../../packages/ui";

/** The drawn path: no system control on this platform, so every item is a tab and reports back. */
function App() {
  const value = signal("day");
  const changed = signal("none");
  const pressed = signal("none");
  const extra = signal(false);

  return (
    <View>
      <Segmented
        value={value()}
        onValueChange={(next) => {
          value.set(next);
          changed.set(next);
        }}
      >
        <SegmentedList>
          <SegmentedItem value="day" onPress={() => pressed.set("day")}>
            Day
          </SegmentedItem>
          <SegmentedItem value="week" onPress={() => pressed.set("week")}>
            Week
          </SegmentedItem>
          <If when={extra()}>
            <SegmentedItem value="month" onPress={() => pressed.set("month")}>
              Month
            </SegmentedItem>
          </If>
        </SegmentedList>
      </Segmented>
      <Text>{`value:${value()}`}</Text>
      <Text>{`change:${changed()}`}</Text>
      <Text>{`press:${pressed()}`}</Text>
      <Button onPress={() => extra.set(!extra())}>Toggle month</Button>
    </View>
  );
}

mount(App);
