import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import { apple } from "../../../packages/theme/themes/apple";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../packages/ui/tabs";

// The Apple theme asks iOS to draw suitable controls; a vertical list never is one.
selectTheme(apple);

function App() {
  const value = signal("overview");
  return (
    <View style={{ padding: 24 }}>
      <Tabs orientation="vertical" value={value()} onChange={({ value: next }) => value.set(next)}>
        <TabsList testID="vertical-list">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Text>vertical:overview</Text>
        </TabsContent>
        <TabsContent value="activity">
          <Text>vertical:activity</Text>
        </TabsContent>
        <TabsContent value="settings">
          <Text>vertical:settings</Text>
        </TabsContent>
      </Tabs>
      <Tabs orientation="vertical" defaultValue="one">
        <TabsList variant="line" testID="vertical-line">
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
      </Tabs>
      <Text>{`value:${value()}`}</Text>
    </View>
  );
}

mount(App);
