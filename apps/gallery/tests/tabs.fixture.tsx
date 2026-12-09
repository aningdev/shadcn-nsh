import { Calendar, LayoutList } from "lucide";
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
        onValueChange={(next) => {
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
      <Tabs value={value()} onValueChange={(next) => value.set(next)}>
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
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text>Showing 1–10</Text>
        <Tabs value="10">
          <TabsList testID="inline-pill">
            <TabsTrigger value="10" testID="inline-10">
              10
            </TabsTrigger>
            <TabsTrigger value="25" testID="inline-25">
              25
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </View>
      {/* An icon with no children is the whole segment; with children it sits before the label.
          The label's weight is a class on the tab, so the app's `selected:font-bold` under it wins. */}
      <Tabs value="year">
        <TabsList testID="icon-list">
          <TabsTrigger value="day" icon={Calendar} accessibilityLabel="Day" testID="icon-day" />
          <TabsTrigger
            value="hour"
            icon={LayoutList}
            accessibilityLabel="Hour"
            testID="icon-hour"
          />
          <TabsTrigger value="week" icon={Calendar} testID="icon-week">
            Grid
          </TabsTrigger>
          <TabsTrigger value="month" class="selected:font-bold" testID="weight-off">
            Monthly
          </TabsTrigger>
          <TabsTrigger value="year" class="selected:font-bold" testID="weight-on">
            Yearly
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Text testID="bold-ref" class="font-bold">
        bold
      </Text>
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
