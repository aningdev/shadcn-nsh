// A group whose resize report is a probe, for the keyboard arrows that move a focused handle.
import { mount, signal, Text, View } from "nsh";

import { ResizablePanel, ResizablePanelGroup } from "../../../packages/ui";

function App() {
  const row = signal("none");
  return (
    <View style={{ width: 360, gap: 8, padding: 12 }}>
      <ResizablePanelGroup
        style={{ width: 300, height: 60 }}
        handleAccessibilityLabel="Resize row"
        onResize={({ sizes }) => row.set(sizes.map((size) => Math.round(size)).join(","))}
      >
        <ResizablePanel size={120} minSize={40}>
          <View testID="left-pane" style={{ flex: 1 }}>
            <Text>Left</Text>
          </View>
        </ResizablePanel>
        <ResizablePanel>
          <View testID="right-pane" style={{ flex: 1 }}>
            <Text>Right</Text>
          </View>
        </ResizablePanel>
      </ResizablePanelGroup>
      <Text>{`row=${row()}`}</Text>
    </View>
  );
}

mount(App);
