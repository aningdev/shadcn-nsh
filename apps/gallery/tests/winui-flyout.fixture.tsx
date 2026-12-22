// WinUI flyouts: one overlay face, and list fills that stay distinct from its accent token.
import { colors, control, layerSurfaceBody, selectTheme, tints } from "@shadcn-nsh/theme";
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
      {/* The body every floating overlay wears, drawn as the test's reference face. */}
      <View
        testID="overlay-face"
        style={{ width: 32, height: 32, ...layerSurfaceBody("toast").style }}
      />
      <View
        testID="overlay-popup-face"
        style={{
          width: 32,
          height: 32,
          ...layerSurfaceBody("popover").materialStyle,
        }}
      />
      <View
        testID="accent-swatch"
        style={{ width: 32, height: 32, backgroundColor: colors.accent }}
      />
      <View
        testID="brand-tint-swatch"
        style={{ width: 32, height: 32, backgroundColor: tints.primary }}
      />
      <View
        testID="list-hover-swatch"
        style={{ width: 32, height: 32, backgroundColor: control("list").hover }}
      />
    </View>
  );
}

mount(App);
