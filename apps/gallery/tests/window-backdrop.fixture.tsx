import { activeTheme, declareWindowBackdrop, resolveSurface, selectTheme } from "@shadcn-nsh/theme";
import { effect, mount, signal, Text } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import { Button } from "../../../packages/ui/button";
import { createNavStack, NavStack } from "../../../packages/ui/nav-stack";
import { SplitView, SplitViewDetail, SplitViewSidebar } from "../../../packages/ui/split-view";

declareWindowBackdrop("sidebar");
selectTheme(apple);

const sidebarNav = createNavStack([{ name: "root" }]);
const detailNav = createNavStack([{ name: "root" }]);
const themed = signal<"apple" | "shadcn">("apple");

function App() {
  effect(() => {
    selectTheme(themed() === "apple" ? apple : shadcn);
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
              <Text testID="chrome-fill">
                {() => `fill=${resolveSurface({ layer: "chrome" }).materialMode}`}
              </Text>
              <Button
                testID="toggle"
                onPress={() => themed.set(themed() === "apple" ? "shadcn" : "apple")}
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
