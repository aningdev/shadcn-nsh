import { mount, signal, Text, View } from "nsh";

import { createNavStack, NavStack } from "../../../packages/ui/nav-stack";
import {
  SplitView,
  SplitViewContent,
  SplitViewDetail,
  SplitViewSidebar,
  SplitViewTrigger,
  type ColumnVisibility,
} from "../../../packages/ui/split-view";

const sidebarNav = createNavStack([{ name: "root" }]);
const contentNav = createNavStack([{ name: "root" }]);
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
      content={
        <NavStack state={contentNav}>
          {() => (
            <SplitViewContent title="Notes">
              <Text>Content body</Text>
            </SplitViewContent>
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
