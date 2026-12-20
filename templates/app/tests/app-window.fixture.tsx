// Fixture for AppWindow: the application menu it sets from the app's destinations, a File menu of
// the app's rows and a page's actions put in the menu bar, drawn by a `Menubar` where the platform
// draws the menu in the window (Windows, Linux). What a row or a shortcut chose is shown.
import { mount, signal, Text, View } from "nsh";

import { AppWindow, navPageActionMenu } from "@/components/layout/app-window";
import { Menubar } from "@/components/ui/menubar";
import type { NavDestination } from "@/components/ui/nav-tabs";

const destinations: NavDestination[] = [
  { id: "home", title: "Home" },
  { id: "inbox", title: "Inbox" },
  { id: "archive", title: "Archive", disabled: true },
];

const value = signal("home");
const picked = signal("none");

function App() {
  return (
    <AppWindow
      destinations={destinations}
      value={value()}
      onValueChange={(id, details) => {
        picked.set(`${id} ${details.reason}`);
        value.set(id);
      }}
      fileMenu={[{ label: "New Note", shortcut: "mod+n", onSelect: () => picked.set("new") }]}
      menus={[
        navPageActionMenu(
          "Note",
          [{ id: "pin", label: "Pin Note", shortcut: "mod+shift+p" }],
          (id, details) => picked.set(`${id} ${details.reason}`),
        ),
      ]}
      onSettings={() => picked.set("settings")}
    >
      <View style={{ padding: 12, gap: 8 }}>
        <Menubar testID="menubar" />
        <Text testID="picked">{`picked ${picked()}`}</Text>
      </View>
    </AppWindow>
  );
}

mount(App);
