// The tab bar at the foot of the tabs shell. On iOS and Android it is the system's own bar
// (`nsh/mobile`'s `TabBar`: `UITabBar`, Material 3's navigation bar), with the platform's icons;
// elsewhere — a phone-sized browser — the app draws one in the theme's look, since the system bar
// takes no room there.
import { platform, Text, View } from "nsh";
import { Icon as TabIcon, isAvailable as systemTabBar, TabBar } from "nsh/mobile";

import { svgMarkup } from "@/lib/icons";
import { Icon } from "@/lib/ui/icons";
import { colors, feedback, font, stroke } from "@/lib/ui/theme";
import { section, SECTIONS, type Section } from "@/routes";

/** A tab bar's props: the tab shown, and the press on a tab. */
export type AppTabBarProps = {
  selectedIndex: number;
  onSelect: (index: number) => void;
};

/** iOS shows SF Symbols, filled while selected; Android draws the app's own icon. */
function systemIcon(item: Section, selected: boolean) {
  // platform: SF Symbols exist on iOS alone; Android's bar takes the SVG.
  if (platform.os === "ios") {
    return <TabIcon symbol={selected ? `${item.symbol}.fill` : item.symbol} />;
  }
  return <TabIcon svg={svgMarkup(item.icon)} />;
}

/** The tab bar: the system's where there is one, the app's own elsewhere. */
export function AppTabBar(props: AppTabBarProps) {
  return (
    <If when={systemTabBar} else={<DrawnTabBar {...props} />}>
      <TabBar
        items={SECTIONS.map((item) => ({
          title: item.title(),
          icon: systemIcon(item, false),
          selectedIcon: systemIcon(item, true),
          badge: item.badge?.() ?? null,
        }))}
        selectedIndex={props.selectedIndex}
        onChange={({ index }) => props.onSelect(index)}
        style={{ backgroundColor: colors.background }}
      />
    </If>
  );
}

/** The app's own tab bar: each section's icon over its name, the one shown in the primary color. */
function DrawnTabBar(props: AppTabBarProps) {
  return (
    <View
      role="tablist"
      style={{
        flexDirection: "row",
        borderTopWidth: stroke.hairline,
        borderTopColor: colors.line,
        backgroundColor: colors.background,
      }}
    >
      <Each of={SECTIONS}>
        {(item, index) => (
          <View
            role="tab"
            accessibilityLabel={item().title()}
            accessibilityState={{ selected: section() === item().id }}
            onPress={() => props.onSelect(index())}
            hoverStyle={feedback.hoverStyle()}
            focusVisibleStyle={feedback.focusRing()}
            testID={`tab-${item().id}`}
            style={{ flex: 1, alignItems: "center", gap: 2, paddingTop: 8, paddingBottom: 6 }}
          >
            <Icon
              icon={item().icon}
              size={22}
              tint={section() === item().id ? colors.primaryInk : colors.mutedForeground}
            />
            <Text
              style={{
                fontSize: font.size("caption"),
                fontWeight: font.weight("label"),
                color: section() === item().id ? colors.primaryInk : colors.mutedForeground,
              }}
            >
              {item().title()}
            </Text>
          </View>
        )}
      </Each>
    </View>
  );
}
