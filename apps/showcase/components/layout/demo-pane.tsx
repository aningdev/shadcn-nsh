import { ChevronRight } from "lucide";
import { keymap, Text, untracked, View } from "nsh";
import { TitleBar as WindowTitleBar } from "nsh/base";

import { Icon } from "@/lib/ui/icons";
import { colors, resolveSurface, stroke, surfaceBorderBottom } from "@/lib/ui/theme";

import { setPaneWidth } from "../../lib/layout";
import {
  groupOf,
  nav,
  selected,
  sidebarOpen,
  toggleSidebar,
  wasDesktop,
} from "../../lib/navigation";
import { ThemeSwitches } from "./settings-menu";
import { barHeight, Sidebar, SidebarToggle } from "./sidebar";

/** The demo header's bottom edge: the theme's chrome edge, none where the theme draws none. */
const headerEdge = () => {
  const line = surfaceBorderBottom("chrome");
  return line === null ? {} : { borderBottomWidth: stroke.hairline, borderBottomColor: line };
};

/** True while the system window material is the backdrop the chrome column lets through. */
export const onWindowMaterial = () => resolveSurface({ layer: "chrome" }).materialMode === "window";

/** The demo the desktop layout shows: where it is (its group and its name) in the window's second
 * title-bar row, with the theme's switches at its end, and the sidebar's toggle while the sidebar
 * is hidden. */
function DemoPane() {
  const entry = () => selected();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <WindowTitleBar style={headerEdge()}>
        <View
          style={{
            flex: 1,
            height: barHeight(),
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingStart: sidebarOpen() ? 32 : 12,
            paddingEnd: 10,
          }}
        >
          <If when={!sidebarOpen()}>
            <View style={{ marginEnd: 8 }}>
              <SidebarToggle />
            </View>
          </If>
          <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{groupOf(entry())}</Text>
          <Icon icon={ChevronRight} size={12} tint={colors.mutedForeground} />
          <Text
            style={{
              flex: 1,
              minWidth: 0,
              numberOfLines: 1,
              fontSize: 13,
              fontWeight: "600",
              color: colors.foreground,
            }}
          >
            {entry().name}
          </Text>
          <ThemeSwitches />
        </View>
      </WindowTitleBar>
      <View style={{ flex: 1 }} onLayout={({ bounds }) => setPaneWidth(bounds.size.width)}>
        {(() => {
          const Screen = entry().screen;
          return <Screen />;
        })()}
      </View>
    </View>
  );
}

/** The desktop layout: a sidebar of demos and the chosen one beside it, no index to go back to. */
export function Desktop() {
  // From the phone layout: show the demo it had open.
  const routes = untracked(nav.routes);
  const open = routes.find((route) => route.name === "demo");
  if (open) selected.set(open.demo);
  if (routes.length > 1) nav.setRoutes([routes[0]]);
  wasDesktop.set(true);
  keymap.bind("mod+b", toggleSidebar);
  return (
    <View
      style={{
        flex: 1,
        flexDirection: "row",
        ...(onWindowMaterial() ? {} : { backgroundColor: colors.background }),
      }}
    >
      <Sidebar />
      <DemoPane />
    </View>
  );
}
