import { mount, signal, Text, View } from "nsh";

import { createNavStack, NavStack } from "../../../packages/ui/nav-stack";
import {
  SplitView,
  SplitViewDetail,
  SplitViewSidebar,
  SplitViewTrigger,
  type ColumnVisibility,
} from "../../../packages/ui/split-view";

const sidebarNav = createNavStack([{ name: "root" }]);
const detailNav = createNavStack([{ name: "root" }]);
// The split keeps its own columns (`columnVisibility` is left out); the app only hears the change.
const reported = signal<ColumnVisibility | null>(null);

function App() {
  return (
    <SplitView
      onColumnVisibilityChange={(columnVisibility) => reported.set(columnVisibility)}
      sidebar={
        <NavStack state={sidebarNav}>
          {() => (
            <SplitViewSidebar title="Folders">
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
                <Text>{`Reported: ${reported() ?? "none"}`}</Text>
              </View>
            </SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
