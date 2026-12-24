import { Scroll, View, windowSize } from "nsh";

import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";

import { AppPreview } from "../../features/preview/app";
import { ComponentsPreview } from "../../features/preview/components";
import { SurfacesPreview } from "../../features/preview/surfaces";
import { preview, type PreviewView, setPreview } from "../../lib/state";

export function PreviewPane() {
  const compact = () => windowSize().width < 760;
  return (
    <View style={{ flex: 1, minHeight: 0, minWidth: 0 }}>
      <View
        style={{
          paddingHorizontal: compact() ? 12 : 20,
          paddingTop: compact() ? 10 : 14,
          paddingBottom: 8,
          flexDirection: "row",
        }}
      >
        <SegmentedControl
          size="sm"
          accessibilityLabel="Preview"
          value={preview()}
          onValueChange={(value) => setPreview(value as PreviewView)}
        >
          <SegmentedControlItem value="app" testID="preview-app">
            App
          </SegmentedControlItem>
          <SegmentedControlItem value="components" testID="preview-components">
            Components
          </SegmentedControlItem>
          <SegmentedControlItem value="surfaces" testID="preview-surfaces">
            Surfaces
          </SegmentedControlItem>
        </SegmentedControl>
      </View>
      <Scroll style={{ flex: 1, minHeight: 0 }}>
        <View style={{ paddingHorizontal: compact() ? 12 : 20, paddingBottom: 20, width: "100%" }}>
          {preview() === "app" ? <AppPreview /> : null}
          {preview() === "components" ? <ComponentsPreview /> : null}
          {preview() === "surfaces" ? <SurfacesPreview /> : null}
        </View>
      </Scroll>
    </View>
  );
}
