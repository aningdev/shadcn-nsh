// WinUI flyouts: one overlay face, and a highlighted row that is not the accent token.
import { colors, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import {
  Button,
  Command,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../../packages/ui";
import { listboxPopup } from "../../../packages/ui/lib/listbox";

selectTheme(winui);

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Button onPress={() => selectTheme(null)}>Gallery palette</Button>
      <Popover>
        <PopoverTrigger>Open popover</PopoverTrigger>
        <PopoverContent testID="pop">
          <Text testID="pop-inner">Popover body</Text>
        </PopoverContent>
      </Popover>
      <Command
        testID="cmd"
        accessibilityLabel="Commands"
        searchAccessibilityLabel="Search commands"
        items={[{ id: "a", label: "Alpha command" }]}
        autoFocus
        style={{ width: 280, height: 160 }}
      />
      <Select>
        <SelectTrigger>Pick</SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Alpha select</SelectItem>
        </SelectContent>
      </Select>
      <Menu>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent>
          <MenuItem>Menu row</MenuItem>
        </MenuContent>
      </Menu>
      {/* The function Select spreads onto popupStyle. The base popup has no role or test id. */}
      <View testID="select-face" style={{ width: 32, height: 32, ...listboxPopup() }} />
      <View
        testID="accent-swatch"
        style={{ width: 32, height: 32, backgroundColor: colors.accent }}
      />
    </View>
  );
}

mount(App);
