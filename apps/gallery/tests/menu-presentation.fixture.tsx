import { mount, Text, View } from "nsh";

import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 12 }}>
      <Menu>
        <MenuTrigger testID="sheet-menu-trigger">Open sheet menu</MenuTrigger>
        <MenuContent
          presentation="sheet"
          grabberContent={<Text testID="sheet-grip-marker">Grip marker</Text>}
        >
          <MenuItem>
            <Text>Sheet row</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger testID="popover-menu-trigger">Open popover menu</MenuTrigger>
        <MenuContent
          presentation="popover"
          grabberContent={<Text testID="popover-grip-marker">Grip marker</Text>}
        >
          <MenuItem>
            <Text>Popover row</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
    </View>
  );
}

mount(App);
