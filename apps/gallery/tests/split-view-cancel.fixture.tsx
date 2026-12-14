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
// The split keeps its own columns; the app refuses the first press and takes the next one.
const columns = signal<ColumnVisibility>("all");
const refuses = signal(true);

function App() {
  return (
    <SplitView
      columnVisibility={columns()}
      onColumnVisibilityChange={(columnVisibility, details) => {
        if (refuses()) {
          refuses.set(false);
          details.cancel();
          return;
        }
        columns.set(columnVisibility);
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
                <Text>{`Columns: ${columns()}`}</Text>
              </View>
            </SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
