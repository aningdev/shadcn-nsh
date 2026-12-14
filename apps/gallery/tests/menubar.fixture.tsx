import { effect, mount, signal, Text, View } from "nsh";
import { Menu } from "nsh/desktop";

import { colors } from "../../../packages/theme";
import { Menubar } from "../../../packages/ui";

/**
 * The application menu as a bar of titles, as a Windows or Linux app draws it in its title bar:
 * the window menu (File), a second one (View), an item with a shortcut, a checked one, a
 * separator, a disabled one and a submenu.
 */
function App() {
  const picked = signal("none");
  effect(() => {
    Menu.setApplicationMenu([
      {
        label: "File",
        submenu: [
          { label: "New Window", shortcut: "mod+n", onSelect: () => picked.set("new") },
          { label: "Sidebar", checked: true, onSelect: () => picked.set("sidebar") },
          { type: "separator" },
          { label: "Close", disabled: true },
          { label: "Export", submenu: [{ label: "PDF", onSelect: () => picked.set("pdf") }] },
        ],
      },
      { label: "View", submenu: [{ label: "Zoom In", shortcut: "mod+plus" }] },
    ]);
  });
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Menubar testID="menubar" />
      <View
        testID="popover-probe"
        style={{ width: 1, height: 1, backgroundColor: colors.popover }}
      />
      <Text testID="picked">{`picked ${picked()}`}</Text>
    </View>
  );
}

mount(App);
