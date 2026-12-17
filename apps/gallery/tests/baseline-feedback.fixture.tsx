import { mount, Text, View } from "nsh";

import { Skeleton } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 12 }}>
      <View testID="content-box" style={{ width: 240, height: 96 }}>
        <Text>Loaded line one</Text>
        <Text>Loaded line two</Text>
      </View>
      <Skeleton testID="skeleton-box" style={{ width: 240, height: 96 }} />
    </View>
  );
}

mount(App);
