import { mount, View } from "nsh";

import { Skeleton } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Skeleton testID="line" style={{ width: 180, height: 12 }} />
      <Skeleton testID="avatar" style={{ width: 40, height: 40, borderRadius: 20 }} />
    </View>
  );
}

mount(App);
