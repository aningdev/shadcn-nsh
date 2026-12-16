import { mount, signal, Text } from "nsh";

import { createNavStack, NavStack } from "../../../packages/ui/nav-stack";
import {
  SplitView,
  SplitViewDetail,
  SplitViewSidebar,
  SplitViewTrigger,
} from "../../../packages/ui/split-view";

const sidebarNav = createNavStack([{ name: "root" }]);
const detailNav = createNavStack([{ name: "root" }]);

function App() {
  const stage = signal(0);
  // Flip string -> element -> string -> element without covering either column with a button.
  setTimeout(() => stage.set(1), 600);
  setTimeout(() => stage.set(2), 1200);
  setTimeout(() => stage.set(3), 1800);
  return (
    <SplitView
      sidebar={
        <NavStack state={sidebarNav}>
          {() => (
            <SplitViewSidebar title="Folders">
              {stage() === 0 || stage() === 2 ? (
                "Sidebar kind string"
              ) : (
                <Text>Sidebar kind element</Text>
              )}
            </SplitViewSidebar>
          )}
        </NavStack>
      }
      detail={
        <NavStack state={detailNav}>
          {() => (
            <SplitViewDetail title="Note" leading={<SplitViewTrigger />}>
              {stage() === 0 || stage() === 2 ? (
                "Detail kind string"
              ) : (
                <Text>Detail kind element</Text>
              )}
            </SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
