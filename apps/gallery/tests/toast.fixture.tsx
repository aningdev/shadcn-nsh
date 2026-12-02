import { mount, Text, View } from "nsh";

import { Toast } from "../../../packages/ui";
import { pressSink } from "../../../packages/ui/lib/motion";

function closeSink() {
  // The close control's pressed transform is `pressSink({ scale: 0.9 })`; reduced motion sinks nothing.
  const active = pressSink({ scale: 0.9 }).activeStyle;
  return active?.transform ? "sink" : "still";
}

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Text>{`close=${closeSink()}`}</Text>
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
