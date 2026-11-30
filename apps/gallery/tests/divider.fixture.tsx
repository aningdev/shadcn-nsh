import { defineTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";
import type { DockAreaLayout } from "nsh/base";

import apple from "../../../packages/theme/themes/apple/index";
import {
  DockArea,
  dividerLine,
  ResizablePanel,
  ResizablePanelGroup,
  resizableHandleLook,
  Separator,
} from "../../../packages/ui";

// A hairline the test can tell from a one-point line: layout rounds Apple's half point to a pixel.
selectTheme(
  defineTheme({
    extends: apple.spec,
    id: "thick",
    label: "thick",
    metrics: { stroke: { hairline: 3 } },
  }),
);

const dockLayout: DockAreaLayout = {
  center: { type: "tabs", panels: ["Readme"] },
  left: { layout: { type: "tabs", panels: ["Files"] }, size: 100 },
};

function App() {
  const across = resizableHandleLook("horizontal").handleStyle;
  const along = resizableHandleLook("vertical").handleStyle;
  return (
    <View style={{ width: 320, gap: 8, padding: 12 }}>
      <Text>{`across=${across.width}`}</Text>
      <Text>{`along=${along.height}`}</Text>
      <Text>{`dock=${dividerLine("flexBasis").flexBasis}`}</Text>
      <View testID="across" style={[across, { height: 10 }]} />
      <Separator testID="rule" />
      <ResizablePanelGroup
        style={{ width: 300, height: 60 }}
        handleAccessibilityLabel="Resize columns"
      >
        <ResizablePanel size={120}>
          <Text>Left</Text>
        </ResizablePanel>
        <ResizablePanel>
          <Text>Right</Text>
        </ResizablePanel>
      </ResizablePanelGroup>
      <ResizablePanelGroup
        axis="vertical"
        style={{ width: 300, height: 120 }}
        handleAccessibilityLabel="Resize rows"
      >
        <ResizablePanel size={50}>
          <Text>Top</Text>
        </ResizablePanel>
        <ResizablePanel>
          <Text>Bottom</Text>
        </ResizablePanel>
      </ResizablePanelGroup>
      <DockArea
        style={{ width: 300, height: 140 }}
        defaultLayout={dockLayout}
        handleAccessibilityLabel="Resize dock"
        renderPanel={(panel) => <Text>{`open ${panel.id}`}</Text>}
      />
    </View>
  );
}

mount(App);
