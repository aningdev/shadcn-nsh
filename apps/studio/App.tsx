// The Theme Studio: the header holds the base theme, appearance, reset and copy; a 320 point
// inspector column sits beside the live preview on a wide window. On a narrow one a single column
// chooses between Edit and Preview.
import { colors } from "@shadcn-nsh/theme";
import { mount, signal, View, windowSize } from "nsh";

import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";

import { Header } from "./components/layout/header";
import { Inspector } from "./components/layout/inspector";
import { PreviewPane } from "./components/layout/preview";

type CompactPane = "edit" | "preview";

function Studio() {
  const wide = () => windowSize().width >= 760;
  const pane = signal<CompactPane>("edit");
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header />
      {wide() ? (
        <View style={{ flex: 1, flexDirection: "row", minHeight: 0 }}>
          <View style={{ width: 320, flexShrink: 0, minHeight: 0 }}>
            <Inspector />
          </View>
          <View style={{ width: 1, backgroundColor: colors.line }} />
          <PreviewPane />
        </View>
      ) : (
        <View style={{ flex: 1, minHeight: 0 }}>
          <View style={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: 6 }}>
            <SegmentedControl
              size="sm"
              fill
              accessibilityLabel="Studio pane"
              value={pane()}
              onValueChange={(value) => pane.set(value as CompactPane)}
            >
              <SegmentedControlItem value="edit" testID="pane-edit">
                Edit
              </SegmentedControlItem>
              <SegmentedControlItem value="preview" testID="pane-preview">
                Preview
              </SegmentedControlItem>
            </SegmentedControl>
          </View>
          {pane() === "edit" ? <Inspector /> : <PreviewPane />}
        </View>
      )}
    </View>
  );
}

mount(Studio);
