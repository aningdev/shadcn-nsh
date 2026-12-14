import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Menu,
  MenuAnchor,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuShortcut,
  MenuTrigger,
} from "../../../packages/ui";

function App() {
  const acted = signal("none");
  const sort = signal("Name");
  const pinned = signal(false);
  const open = signal(false);
  const at = signal({ x: 240, y: 160 });
  return (
    <View>
      <Text>acted {() => acted()}</Text>
      <Text>sort {() => sort()}</Text>
      <Menu>
        <MenuTrigger>Open A</MenuTrigger>
        <MenuContent onAction={(value) => acted.set(value)}>
          <MenuGroup label="Sort by">
            <MenuCheckboxItem
              value="pin"
              checked={pinned()}
              onCheckedChange={(next) => pinned.set(next)}
            >
              <Text>Pinned first</Text>
            </MenuCheckboxItem>
            <MenuRadioGroup value={sort()} onValueChange={(next) => sort.set(next ?? "Name")}>
              <MenuRadioItem value="Name">
                <Text>Name</Text>
              </MenuRadioItem>
              <MenuRadioItem value="Date">
                <Text>Date</Text>
              </MenuRadioItem>
            </MenuRadioGroup>
          </MenuGroup>
          <MenuItem value="copy">
            <Text>Copy</Text>
            <MenuShortcut shortcut="mod+shift+p" />
          </MenuItem>
        </MenuContent>
      </Menu>
      <BaseButton onPress={() => open.set(true)}>
        <Text>At the point</Text>
      </BaseButton>
      <View style={{ height: 300, position: "relative" }}>
        <Menu open={open()} onOpenChange={(next) => open.set(next)}>
          <MenuAnchor x={at().x} y={at().y} />
          <MenuContent>
            <MenuItem value="here">
              <Text>Row here</Text>
            </MenuItem>
          </MenuContent>
        </Menu>
      </View>
    </View>
  );
}

mount(App);
