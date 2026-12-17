// The Theme Studio: a configuration column on the left (above the preview on a phone) and the
// live preview boards on the right. Appearance and Reset sit in the top bar.
import { colors, stroke, surfaceBorderBottom } from "@shadcn-nsh/theme";
import { Scroll, Text, View, mount, windowSize, type JSX } from "nsh";
import { isAvailable as hasWindow } from "nsh/desktop";

import { Button } from "@/packages/ui/button";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";
import { TitleBar } from "@/packages/ui/title-bar";

import { ConfigPanel } from "./panel/ConfigPanel";
import { Preview } from "./preview/Preview";
import { appearance, resetConfig, setAppearance, type Appearance } from "./state";

// A desktop window's title bar is hidden (`nsh.json`), so the header is the bar: `TitleBar` drags
// the window and keeps clear of its buttons. The web (the website's /studio frame) has no window
// of the app's own, so there it is a plain row.
function HeaderBar(props: { children: JSX.Element }) {
  const compact = () => windowSize().width < 640;
  // `TitleBar` draws the chrome's own bottom edge (none where the theme has none); the web row
  // draws the same one. Functions, so each style reads the colours where it is drawn.
  const fill = () => ({ backgroundColor: colors.background });
  const edge = () => {
    const line = surfaceBorderBottom("chrome");
    return line === null ? {} : { borderBottomWidth: stroke.hairline, borderBottomColor: line };
  };
  return hasWindow ? (
    <TitleBar
      style={fill()}
      contentStyle={{ paddingHorizontal: compact() ? 12 : 16, paddingVertical: 6 }}
    >
      {props.children}
    </TitleBar>
  ) : (
    <View
      style={{ ...fill(), ...edge(), paddingHorizontal: compact() ? 12 : 16, paddingVertical: 10 }}
    >
      {props.children}
    </View>
  );
}

function Header() {
  const compact = () => windowSize().width < 640;
  return (
    <HeaderBar>
      <View
        style={{
          flex: 1,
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
    </HeaderBar>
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
