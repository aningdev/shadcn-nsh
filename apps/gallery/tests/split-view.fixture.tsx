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
const why = signal("");

function App() {
  return (
    <SplitView
      onColumnVisibilityChange={(columnVisibility, details) => {
        reported.set(columnVisibility);
        why.set(`${columnVisibility} ${details.reason} ${details.source ?? "none"}`);
      }}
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
                <Text>{`why=${why()}`}</Text>
              </View>
            </SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
