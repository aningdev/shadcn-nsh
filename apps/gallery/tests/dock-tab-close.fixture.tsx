import { mount, signal, Text, View } from "nsh";
import type { DockAreaLayout, DockAreaRef } from "nsh/base";

import { DockArea, DockTab, type DockTabValue } from "../../../packages/ui";

const TITLES: Record<string, string> = { readme: "Readme", notes: "Notes", guide: "Guide" };

const layout: DockAreaLayout = {
  center: { type: "tabs", panels: ["readme", "notes", "guide"], activeIndex: 0 },
};

function App() {
  const closed = signal("none");
  const area = signal<DockAreaRef | null>(null);
  return (
    <View style={{ width: 320, height: 200 }}>
      <DockArea
        ref={(r) => area.set(r)}
        style={{ flex: 1 }}
        defaultLayout={layout}
        onPanelRemove={({ panel }) => closed.set(panel)}
        // The title and the close button are the tab's own: given `onClose` it draws the button. The
        // guide has none, so its tab has no button.
        renderTab={(tab: DockTabValue) => (
          <DockTab
            testID={`tab-${tab.panel}`}
            title={TITLES[tab.panel] ?? tab.panel}
            active={tab.active}
            onClose={tab.panel === "guide" ? undefined : () => area()?.closePanel(tab.panel)}
          />
        )}
        renderPanel={(panel) => <Text>{`panel ${panel.id}`}</Text>}
      />
      <Text>{`closed=${closed()}`}</Text>
    </View>
  );
}

mount(App);
