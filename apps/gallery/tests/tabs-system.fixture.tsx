import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import { apple } from "../../../packages/theme/themes/apple";
import {
  createSystemSegmented,
  registerSystemSegment,
} from "../../../packages/ui/lib/system-segmented";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../packages/ui/tabs";

// The Apple theme asks the platform to draw suitable controls; on iOS the default TabsList is one.
selectTheme(apple);

/** Reads the shared decision and the items a system control would get. */
function Probe() {
  const system = createSystemSegmented(() => true);
  registerSystemSegment(system, {
    value: () => "day",
    title: () => "Day",
    disabled: () => false,
    fits: () => true,
  });
  registerSystemSegment(system, {
    value: () => "month",
    title: () => "Month",
    disabled: () => true,
    fits: () => true,
  });
  const items = () =>
    system
      .items()
      .map((item) => `${item.title}:${item.disabled}`)
      .join(",");
  return <Text>{`decision:${system.system()}|${items()}`}</Text>;
}

function App() {
  const value = signal("day");
  return (
    <View>
      <Tabs value={value()} onValueChange={(next) => value.set(next)}>
        <TabsList testID="plain-list">
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
          <TabsTrigger value="month" disabled>
            Month
          </TabsTrigger>
        </TabsList>
        <TabsContent value="day">
          <Text>panel:day</Text>
        </TabsContent>
        <TabsContent value="week">
          <Text>panel:week</Text>
        </TabsContent>
        <TabsContent value="month">
          <Text>panel:month</Text>
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="custom">
        <TabsList testID="custom-list">
          <TabsTrigger value="custom">
            <Text>Custom label</Text>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="custom">
          <Text>custom:panel</Text>
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="first">
        <TabsList variant="line" testID="line-list">
          <TabsTrigger value="first">Line one</TabsTrigger>
          <TabsTrigger value="second">Line two</TabsTrigger>
        </TabsList>
        <TabsContent value="first">
          <Text>line:first</Text>
        </TabsContent>
        <TabsContent value="second">
          <Text>line:second</Text>
        </TabsContent>
      </Tabs>
      <Probe />
      <Text>{`value:${value()}`}</Text>
    </View>
  );
}

mount(App);
