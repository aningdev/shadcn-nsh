import { effect, keymap, mount, signal, Text, View } from "nsh";
import { Menu } from "nsh/desktop";

import { Menubar, menubarItems } from "../../../packages/ui/menubar";

function App() {
  const picked = signal("none");
  keymap.bind("mod+n", "menubar::New");
  keymap.onAction("menubar::New", () => picked.set("new"));
  effect(() => {
    Menu.setApplicationMenu(
      menubarItems([
        {
          label: "File",
          submenu: [
            {
              label: "New Window",
              command: "menubar::New",
              onSelect: () => picked.set("new"),
            },
            {
              label: "Open",
              command: "menubar::Unbound",
              onSelect: () => picked.set("open"),
            },
            {
              label: "Save",
              command: "menubar::New",
              shortcut: "mod+s",
              onSelect: () => picked.set("save"),
            },
          ],
        },
      ]),
    );
  });
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Menubar testID="menubar" />
      <Text>{`picked ${picked()}`}</Text>
    </View>
  );
}

mount(App);
