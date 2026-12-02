import { mount, signal, Text, View } from "nsh";

import { Button, Tabs, type TabsListVariant, TabsList, TabsTrigger } from "../../../packages/ui";

function App() {
  const value = signal("day");
  const changed = signal("none");
  const pressed = signal("none");
  const extra = signal(false);
  const variant = signal<TabsListVariant>("default");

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
      <Tabs value={value()} onChange={({ value: next }) => value.set(next)}>
        <TabsList testID="switched" variant={variant()}>
          <TabsTrigger value="mon">Mon</TabsTrigger>
          <TabsTrigger value="tue">Tue</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs value="a">
        <TabsList fill testID="filled">
          <TabsTrigger value="a" testID="fill-a">
            A
          </TabsTrigger>
          <TabsTrigger value="b" testID="fill-b">
            A longer label
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Text>{`variant:${variant()}`}</Text>
      <Button onPress={() => variant.set(variant() === "line" ? "default" : "line")}>
        Toggle variant
      </Button>
      <Text>{`value:${value()}`}</Text>
      <Text>{`change:${changed()}`}</Text>
      <Text>{`press:${pressed()}`}</Text>
      <Button onPress={() => extra.set(!extra())}>Toggle month</Button>
    </View>
  );
}

mount(App);
