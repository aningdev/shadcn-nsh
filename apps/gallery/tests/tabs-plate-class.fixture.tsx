// A tab strip's selected look is `selected:` classes, so an app's own `selected:` class on a tab
// restyles its label's ink and, being the very box the plate fills, the plate too.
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
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
      </Tabs>
    </View>
  );
}

mount(App);
