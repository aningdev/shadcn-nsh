import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import { apple } from "../../../packages/theme/themes/apple";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../packages/ui/tabs";

// The Apple theme asks the platform to draw suitable controls; on iOS the default TabsList is one.
selectTheme(apple);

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
      <Tabs defaultValue="counted">
        <TabsList testID="counted-list">
          <TabsTrigger value="counted" count={3}>
            Counted
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="small">
        <TabsList size="sm" testID="small-list">
          <TabsTrigger value="small">Small</TabsTrigger>
        </TabsList>
      </Tabs>
      <Text>{`value:${value()}`}</Text>
    </View>
  );
}

mount(App);
