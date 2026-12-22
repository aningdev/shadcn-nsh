// Popup rows under Apple's solid accent highlight: every part of the current row takes its ink.
import { colors, selectTheme } from "@shadcn-nsh/theme";
import { Copy } from "lucide";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import {
  Button,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectOption,
  SelectTrigger,
} from "../../../packages/ui";

selectTheme(apple);

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <View testID="primary" style={{ width: 8, height: 8, backgroundColor: colors.primary }} />
      <Text testID="on-primary" style={{ color: colors.primaryForeground }}>
        ink
      </Text>
      <Select defaultValue="pear">
        <SelectTrigger testID="select" />
        <SelectContent
          renderItem={(item) => <SelectOption item={item} note={`${item.value} note`} />}
        >
          <SelectItem value="pear">Pear</SelectItem>
          <SelectItem value="plum">Plum</SelectItem>
        </SelectContent>
      </Select>
      <Menu>
        <MenuTrigger>
          <Button>Open menu</Button>
        </MenuTrigger>
        <MenuContent>
          <MenuItem icon={Copy} description="Twice">
            Copy
          </MenuItem>
          <MenuItem destructive description="For good">
            Delete
          </MenuItem>
          <MenuItem disabled description="Empty">
            Paste
          </MenuItem>
        </MenuContent>
      </Menu>
    </View>
  );
}

mount(App);
