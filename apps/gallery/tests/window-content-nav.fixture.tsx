import { declareWindowBackdrop, selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { Button } from "../../../packages/ui/button";
import { createNavStack, NavPage, NavStack } from "../../../packages/ui/nav-stack";
import { SplitView, SplitViewDetail, SplitViewSidebar } from "../../../packages/ui/split-view";

declareWindowBackdrop("window");
selectTheme(winui);

const sidebarNav = createNavStack([{ name: "root" }]);
const sidebarPageNav = createNavStack([{ name: "root" }]);
const detailNav = createNavStack([{ name: "root" }]);
const detailPageNav = createNavStack([{ name: "root" }]);
const sidebarVisible = signal(true);

function App() {
  return (
    <SplitView
      columnVisibility={sidebarVisible() ? "all" : "detailOnly"}
      sidebar={
        <NavStack state={sidebarNav}>
          {() => (
            <SplitViewSidebar testID="sidebar" title="Sidebar">
              <NavStack state={sidebarPageNav}>
                {() => (
                  <NavPage testID="sidebarNavPage" title="Sidebar page">
                    <Text>Sidebar body</Text>
                  </NavPage>
                )}
              </NavStack>
            </SplitViewSidebar>
          )}
        </NavStack>
      }
      detail={
        <NavStack state={detailNav}>
          {() => (
            <SplitViewDetail testID="detail" title="Detail">
              <NavStack state={detailPageNav}>
                {() => (
                  <NavPage testID="nav-page" title="Page">
                    <Text>Page body</Text>
                    <Button
                      testID="toggle-sidebar"
                      onPress={() => sidebarVisible.set(!sidebarVisible())}
                    >
                      Toggle sidebar
                    </Button>
                  </NavPage>
                )}
              </NavStack>
            </SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
