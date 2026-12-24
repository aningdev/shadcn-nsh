// The core controls, with every style preset a press away.
import { selectTheme } from "@shadcn-nsh/theme";
import { Heart } from "lucide";
import { mount, Text, View } from "nsh";

import { STYLE_PRESETS } from "../../../packages/theme/themes";
import {
  Button,
  Checkbox,
  IconButton,
  Input,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Switch,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <Each of={STYLE_PRESETS}>
          {(theme) => (
            <Button size="sm" onPress={() => selectTheme(theme())}>{`Theme ${theme().id}`}</Button>
          )}
        </Each>
      </View>
      <Each of={["sm", "md", "lg"] as const}>
        {(size) => (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Button testID={`button-${size()}`} size={size()}>
              Button
            </Button>
            <IconButton
              testID={`icon-${size()}`}
              size={size()}
              icon={Heart}
              accessibilityLabel={`Icon ${size()}`}
            />
          </View>
        )}
      </Each>
      <Input testID="input" placeholder="Field" style={{ width: 160 }} />
      <Switch testID="switch" accessibilityLabel="Notifications" />
      <Checkbox testID="checkbox" accessibilityLabel="Remember" />
      <Menu>
        <MenuTrigger testID="menu">Open menu</MenuTrigger>
        <MenuContent>
          <MenuItem>
            <Text>Rename</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
    </View>
  );
}

mount(App);
