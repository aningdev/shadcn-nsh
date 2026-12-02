import { mount, View } from "nsh";

import { Status } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Status testID="online" label="Online" tone="success" />
      <Status testID="idle" label="Idle" />
      <Status testID="failed" label="Failed" tone="destructive" />
    </View>
  );
}

mount(App);
