// The Theme Studio: a configuration column on the left (above the preview on a phone) and the
// live preview boards on the right. Appearance and Reset sit in the top bar.
import { colors } from "@shadcn-nsh/theme";
import { Scroll, Text, View, mount, windowSize } from "nsh";

import { Button } from "@/packages/ui/button";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";

import { ConfigPanel } from "./panel/ConfigPanel";
import { Preview } from "./preview/Preview";
import { appearance, resetConfig, setAppearance, type Appearance } from "./state";

function Header() {
  const compact = () => windowSize().width < 640;
  return (
    <View
      style={{
        paddingHorizontal: compact() ? 12 : 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.line,
        backgroundColor: colors.background,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: compact() ? 6 : 8,
        }}
      >
        <Text
          style={{
            flexShrink: 1,
            fontSize: compact() ? 14 : 16,
            fontWeight: "600",
            color: colors.foreground,
          }}
        >
          Theme Studio
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: compact() ? 6 : 10,
          }}
        >
          {compact() ? null : (
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Appearance</Text>
          )}
          <SegmentedControl
            size="sm"
            accessibilityLabel="Appearance"
            value={appearance()}
            onValueChange={(value) => setAppearance(value as Appearance)}
          >
            <SegmentedControlItem value="system">System</SegmentedControlItem>
            <SegmentedControlItem value="light">Light</SegmentedControlItem>
            <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
          </SegmentedControl>
          <Button variant="outline" size="sm" onPress={resetConfig}>
            Reset
          </Button>
        </View>
      </View>
    </View>
  );
}

function Studio() {
  const desktop = () => windowSize().width >= 760;
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header />
      {desktop() ? (
        <View style={{ flex: 1, flexDirection: "row" }}>
          <Scroll style={{ width: 320 }}>
            <View style={{ padding: 16 }}>
              <ConfigPanel />
            </View>
          </Scroll>
          <View style={{ width: 1, backgroundColor: colors.line }} />
          <Scroll style={{ flex: 1, minWidth: 0 }}>
            <View style={{ padding: 20, width: "100%" }}>
              <Preview />
            </View>
          </Scroll>
        </View>
      ) : (
        <Scroll style={{ flex: 1 }}>
          <View style={{ padding: 16, gap: 24, width: "100%" }}>
            <ConfigPanel />
            <Preview />
          </View>
        </Scroll>
      )}
    </View>
  );
}

mount(Studio);
