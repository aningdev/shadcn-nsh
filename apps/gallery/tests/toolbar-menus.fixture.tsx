// Menus in a toolbar: an open one hands over to the one the pointer moves to, unless that one's
// group is disabled.
import { mount, signal, View } from "nsh";

import {
  Button,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Toolbar,
  ToolbarGroup,
} from "../../../packages/ui";

function BarMenu(props: { name: string }) {
  return (
    <Menu>
      <MenuTrigger testID={props.name}>{props.name}</MenuTrigger>
      <MenuContent>
        <MenuItem>{`${props.name} row`}</MenuItem>
      </MenuContent>
    </Menu>
  );
}

function App() {
  const disabled = signal(false);
  return (
    <View style={{ gap: 12, padding: 12 }}>
      <Button onPress={() => disabled.set(true)}>Disable</Button>
      <Toolbar accessibilityLabel="Bar">
        <ToolbarGroup>
          <BarMenu name="File" />
        </ToolbarGroup>
        <ToolbarGroup disabled={disabled()}>
          <BarMenu name="Admin" />
        </ToolbarGroup>
      </Toolbar>
    </View>
  );
}

mount(App);
