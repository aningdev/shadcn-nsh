// The plate behind the selected tab is the strip's part (`indicatorClass` on the list): an app's
// class there recolours it, with no `selected:` class on the tab and no view of the app's drawing it.
import { mount, Text, View } from "nsh";

import { Tabs, TabsList, TabsTrigger } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Text testID="ref-ink" class="text-destructive">
        reference
      </Text>

      <Tabs defaultValue="one">
        <TabsList indicatorClass="bg-destructive">
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
      </Tabs>
    </View>
  );
}

mount(App);
