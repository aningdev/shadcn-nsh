/**
 * A desktop split's sidebar and a standalone chrome view in the WinUI theme, whose `chrome`
 * role declares glass. The tests read the painted fill on Windows and the scheme switch on macOS.
 */
import { resolveSurface, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import { winui } from "../../../packages/theme/themes/winui/index";
import { createNavStack, NavStack } from "../../../packages/ui/nav-stack";
import {
  SplitView,
  SplitViewDetail,
  SplitViewSidebar,
  SplitViewTrigger,
} from "../../../packages/ui/split-view";

selectTheme(winui);

const sidebarNav = createNavStack([{ name: "root" }]);
const detailNav = createNavStack([{ name: "root" }]);

function App() {
  return (
    <SplitView
      sidebar={
        <NavStack state={sidebarNav}>
          {() => (
            <SplitViewSidebar testID="sidebar" title="Folders">
              <Text>Sidebar body</Text>
            </SplitViewSidebar>
          )}
        </NavStack>
      }
      detail={
        <NavStack state={detailNav}>
          {() => (
            <SplitViewDetail title="Note" leading={<SplitViewTrigger />}>
              <View>
                <View
                  {...resolveSurface({ layer: "chrome", host: "view" }).platformProps}
                  testID="themed-chrome"
                  style={{
                    ...resolveSurface({ layer: "chrome", host: "view" }).materialStyle,
                    width: 120,
                    height: 40,
                  }}
                >
                  <Text>Chrome</Text>
                </View>
              </View>
            </SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
