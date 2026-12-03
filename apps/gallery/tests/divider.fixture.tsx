import { colors, defineTheme, selectTheme, stroke } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";
import type { DockAreaLayout } from "nsh/base";

import apple from "../../../packages/theme/themes/apple/index";
import { DockArea, ResizablePanel, ResizablePanelGroup, Separator } from "../../../packages/ui";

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

/** A hairline drawn elsewhere: the theme's stroke in the border's color, as a group draws it. */
const line = (thickness: "width" | "height" | "flexBasis") => ({
  [thickness]: stroke.hairline,
  flexShrink: 0,
  backgroundColor: colors.border,
});

function App() {
  const across = line("width");
  const along = line("height");
  return (
    <View style={{ width: 320, gap: 8, padding: 12 }}>
      <Text>{`across=${across.width}`}</Text>
      <Text>{`along=${along.height}`}</Text>
      <Text>{`dock=${line("flexBasis").flexBasis}`}</Text>
      <View testID="across" style={[across, { height: 10 }]} />
      <Separator testID="rule" />
      <ResizablePanelGroup
        style={{ width: 300, height: 60 }}
        handleAccessibilityLabel="Resize columns"
      >
        <ResizablePanel size={120}>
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
      <ResizablePanelGroup
        axis="vertical"
        style={{ width: 300, height: 120 }}
        handleAccessibilityLabel="Resize rows"
      >
        <ResizablePanel size={50}>
          <View testID="top-pane" style={{ flex: 1 }}>
            <Text>Top</Text>
          </View>
        </ResizablePanel>
        <ResizablePanel>
          <View testID="bottom-pane" style={{ flex: 1 }}>
            <Text>Bottom</Text>
          </View>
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
