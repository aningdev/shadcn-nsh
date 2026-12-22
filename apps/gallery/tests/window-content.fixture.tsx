import { activeTheme, declareWindowBackdrop, resolveSurface, selectTheme } from "@shadcn-nsh/theme";
import { effect, mount, signal, Text } from "nsh";

import shadcn from "../../../packages/theme/themes/shadcn/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button } from "../../../packages/ui/button";
import { createNavStack, NavStack } from "../../../packages/ui/nav-stack";
import { SplitView, SplitViewDetail, SplitViewSidebar } from "../../../packages/ui/split-view";

declareWindowBackdrop("window");
selectTheme(winui);

const sidebarNav = createNavStack([{ name: "root" }]);
const detailNav = createNavStack([{ name: "root" }]);
const themed = signal<"winui" | "shadcn">("winui");

function App() {
  effect(() => {
    selectTheme(themed() === "winui" ? winui : shadcn);
  });
  return (
    <SplitView
      sidebar={
        <NavStack state={sidebarNav}>
          {() => (
            <SplitViewSidebar testID="sidebar" title="Sidebar">
              <Text>Sidebar body</Text>
            </SplitViewSidebar>
          )}
        </NavStack>
      }
      detail={
        <NavStack state={detailNav}>
          {() => (
            <SplitViewDetail testID="detail" title="Detail">
              <Text>{() => `theme=${activeTheme().id}`}</Text>
              <Text testID="material">
                {() => `fill=${resolveSurface({ layer: "chrome" }).materialMode}`}
              </Text>
              <Button
                testID="toggle"
                onPress={() => themed.set(themed() === "winui" ? "shadcn" : "winui")}
              >
                Toggle theme
              </Button>
            </SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
