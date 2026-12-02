import { mount, Text, View } from "nsh";

import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../../packages/ui";

/** One menu on a touch screen, where it is a sheet from the bottom of the window. */
function App() {
  return (
    <View style={{ padding: 12 }}>
      <Menu>
        <MenuTrigger testID="sheet-trigger">Open S</MenuTrigger>
        <MenuContent testID="sheet-popup">
          <MenuItem>
            <Text>Sheet item</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
    </View>
  );
}

mount(App);
