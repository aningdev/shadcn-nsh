// The tabs shell, for a phone and a phone-sized browser: one page at a time, a tab bar at the foot.
// Each section has its own stack, kept while another tab shows, so going back to a tab finds its
// pages as they were; pressing the tab shown again goes back to its first page.
import { View } from "nsh";

import { createNavStack, NavStack } from "@/components/ui/nav-stack";
import { colors } from "@/lib/ui/theme";
import { goTo, section, SECTIONS, type Route } from "@/routes";
import { routePage } from "@/routes/page";

import { AppTabBar } from "./tab-bar";

/** The sections as tabs, a stack each. */
export function TabsShell() {
  const tabs = SECTIONS.map((item) => ({ item, nav: createNavStack<Route>([item.root]) }));
  const selected = () =>
    Math.max(
      0,
      SECTIONS.findIndex((item) => item.id === section()),
    );
  const select = (index: number) => {
    const tab = tabs[index];
    if (!tab) return;
    if (index === selected()) tab.nav.popToRoot();
    else goTo(tab.item.id);
  };
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1 }}>
        <Each of={tabs}>
          {(tab) => (
            <View
              style={{ flex: 1, display: section() === tab().item.id ? "flex" : "none" }}
              testID={`stack-${tab().item.id}`}
            >
              <NavStack state={tab().nav}>{(route) => routePage(route, tab().nav)}</NavStack>
            </View>
          )}
        </Each>
      </View>
      <AppTabBar selectedIndex={selected()} onSelect={select} />
    </View>
  );
}
