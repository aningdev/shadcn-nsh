import { mount, signal, Text } from "nsh";
import { Button as BaseButton } from "nsh/base";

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
  const swap = () => stage.set((stage() + 1) % 3);
  const stringKind = () => stage() !== 1;
  return (
    <SplitView
      sidebar={
        <NavStack state={sidebarNav}>
          {() => (
            <SplitViewSidebar
              title="Folders"
              trailing={
                <BaseButton onPress={swap}>
                  <Text>Swap</Text>
                </BaseButton>
              }
            >
              {stringKind() ? "Sidebar kind string" : <Text>Sidebar kind element</Text>}
            </SplitViewSidebar>
          )}
        </NavStack>
      }
      detail={
        <NavStack state={detailNav}>
          {() => (
            <SplitViewDetail title="Note" leading={<SplitViewTrigger />}>
              {stringKind() ? "Detail kind string" : <Text>Detail kind element</Text>}
            </SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
