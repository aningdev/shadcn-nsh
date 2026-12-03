import { mount, Text, View } from "nsh";

import { Toast } from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Toast title="Pinned" description="Stays" />
      <Toast>
        <View style={{ flex: 1, gap: 2 }}>
          <Text>Hello</Text>
          <Text>There</Text>
        </View>
      </Toast>
    </View>
  );
}

mount(App);
