// The chrome edges of the title bar, split header and sidebar, with every built-in theme a press
// away, so a test can read the line each theme draws under a header or beside a sidebar.
import { currentTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import heroui from "../../../packages/theme/themes/heroui/index";
import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button, TitleBar } from "../../../packages/ui";
import { createNavStack, NavStack } from "../../../packages/ui/nav-stack";
import {
  SplitView,
  SplitViewDetail,
  SplitViewHeader,
  SplitViewSidebar,
} from "../../../packages/ui/split-view";

type Theme = Parameters<typeof selectTheme>[0];

const sidebarNav = createNavStack([{ name: "root" }]);
const detailNav = createNavStack([{ name: "root" }]);

function ThemeButton(props: { name: string; theme: Theme | null }) {
  return <Button onPress={() => selectTheme(props.theme)}>{"Theme " + props.name}</Button>;
}

function App() {
  return (
    <View style={{ flex: 1, gap: 8, padding: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <ThemeButton name="apple" theme={apple} />
        <ThemeButton name="winui" theme={winui} />
        <ThemeButton name="material" theme={material} />
        <ThemeButton name="shadcn" theme={shadcn} />
        <ThemeButton name="heroui" theme={heroui} />
        <ThemeButton name="nsh-gallery" theme={nshGallery} />
      </View>
      <Text testID="theme">{`theme:${currentTheme() ?? "build-time"}`}</Text>
      <TitleBar testID="title-bar">
        <Text>Title</Text>
      </TitleBar>
      <SplitViewHeader testID="split-header" title="Header" />
      <View style={{ flex: 1 }}>
        <SplitView
          sidebar={
            <NavStack state={sidebarNav}>
              {() => (
                <SplitViewSidebar testID="sidebar" title="Folders">
                  <Text>Sidebar body</Text>
                </SplitViewSidebar>
              )}
            </NavStack>
          }
          detail={
            <NavStack state={detailNav}>
              {() => (
                <SplitViewDetail title="Note">
                  <Text>Detail body</Text>
                </SplitViewDetail>
              )}
            </NavStack>
          }
        />
      </View>
    </View>
  );
}

mount(App);
