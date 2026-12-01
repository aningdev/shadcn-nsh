import { mount, signal, Text, View } from "nsh";

import { Button, Tabs, TabsList, TabsTrigger } from "../../../packages/ui";

/** The drawn path: no system control on this platform, so every item is a tab and reports back. */
function App() {
  const value = signal("day");
  const changed = signal("none");
  const pressed = signal("none");
  const extra = signal(false);

  return (
    <View>
      <Tabs
        value={value()}
        onChange={({ value: next }) => {
          value.set(next);
          changed.set(next);
        }}
      >
        <TabsList>
          <TabsTrigger value="day" onPress={() => pressed.set("day")}>
            Day
          </TabsTrigger>
          <TabsTrigger value="week" onPress={() => pressed.set("week")}>
            Week
          </TabsTrigger>
          <If when={extra()}>
            <TabsTrigger value="month" onPress={() => pressed.set("month")}>
              Month
            </TabsTrigger>
          </If>
        </TabsList>
      </Tabs>
      <Text>{`value:${value()}`}</Text>
      <Text>{`change:${changed()}`}</Text>
      <Text>{`press:${pressed()}`}</Text>
      <Button onPress={() => extra.set(!extra())}>Toggle month</Button>
    </View>
  );
}

mount(App);
