import { keymap, mount, signal, Text, View } from "nsh";

import { Button } from "../../../packages/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "../../../packages/ui/context-menu";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../../packages/ui/menu";

function App() {
  const ran = signal("none");
  keymap.bind("mod+shift+k", "app::Clear");
  keymap.onAction("app::Clear", () => ran.set("bound"));
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{`ran=${ran()}`}</Text>
      <Menu>
        <MenuTrigger testID="menu-trigger">Open command menu</MenuTrigger>
        <MenuContent>
          <MenuItem testID="clear-item" command="app::Clear" onSelect={() => ran.set("item")}>
            Clear Logs
          </MenuItem>
          <MenuItem command="app::Missing">Missing command</MenuItem>
          <MenuItem shortcut="mod+x">Cut</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger testID="stays-trigger">Stays open</MenuTrigger>
        <MenuContent closeOnPressOutside={false}>
          <MenuItem>Stays row</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger testID="closes-trigger">Closes</MenuTrigger>
        <MenuContent>
          <MenuItem>Closes row</MenuItem>
        </MenuContent>
      </Menu>
      <ContextMenu>
        <ContextMenuTrigger>
          <View testID="ctx-area" style={{ width: 180, padding: 12 }}>
            <Text>Context area</Text>
          </View>
        </ContextMenuTrigger>
        <ContextMenuContent closeOnPressOutside={false}>
          <ContextMenuItem>Context stays</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <Button testID="outside">Outside</Button>
    </View>
  );
}

mount(App);
