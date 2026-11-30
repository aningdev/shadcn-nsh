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
const visibility = signal<ColumnVisibility>("all");
const set = ({ columnVisibility }: { columnVisibility: ColumnVisibility }) =>
  visibility.set(columnVisibility);

function App() {
  return (
    <SplitView
      columnVisibility={visibility()}
      onColumnVisibilityChange={set}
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
            <SplitViewDetail
              title="Note"
              leading={
                <SplitViewTrigger columnVisibility={visibility()} onColumnVisibilityChange={set} />
              }
            >
              <View>
                <Text>{`Visibility: ${visibility()}`}</Text>
              </View>
            </SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
