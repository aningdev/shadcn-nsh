// The same strip as `tabs-plate-class.fixture.tsx`, with the app's own `selected:` classes on the
// selected tab: `selected:text-destructive` restates its ink, `selected:bg-destructive` the fill
// of the box the plate fills.
import { mount, Text, View } from "nsh";

import { Tabs, TabsList, TabsTrigger } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Text testID="ref-ink" class="text-destructive">
        reference
      </Text>

      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one" class="selected:text-destructive selected:bg-destructive">
            One
          </TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
      </Tabs>
    </View>
  );
}

mount(App);
