import { resolveSurface, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import material from "../../../packages/theme/themes/material/index";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../../packages/ui";

// The gallery's own theme paints the sheet the same colour as a card; Material's modal face is a
// step darker, so the test can tell the sheet's face from a plain card.
selectTheme(material);

/** One menu on a touch screen, where it is a sheet from the bottom of the window. */
function App() {
  return (
    <View style={{ padding: 12 }}>
      <View
        testID="modal-face"
        style={{ width: 4, height: 4, ...resolveSurface({ layer: "modal" }).style }}
      />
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
