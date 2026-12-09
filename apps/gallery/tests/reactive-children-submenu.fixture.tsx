import { mount, signal, Text, View } from "nsh";

import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from "../../../packages/ui";

// Held open by the app, so the submenu's row is on screen while the signal moves. Its overlay is
// over the page, so the press that moves the signal is one of the open menu's own items.
function App() {
  const presses = signal(0);
  return (
    <View style={{ padding: 20, gap: 8 }}>
      <Menu open>
        <MenuContent>
          <MenuItem closeOnSelect={false} onSelect={() => presses.set(presses() + 1)}>
            {presses() ? "Bump pressed" : "Bump"}
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>{presses() ? "Sub pressed" : "Sub idle"}</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem closeOnSelect={false} onSelect={() => presses.set(presses() + 1)}>
                Item
              </MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
      <Text>{presses() ? "count 1" : "count 0"}</Text>
    </View>
  );
}

mount(App);
