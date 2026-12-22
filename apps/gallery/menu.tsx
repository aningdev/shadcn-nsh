import { Text, View, mount } from "nsh";

// Family 5: menu and context menu. The menu popup is an overlay, so its panel reserves
// the height of the open rows. A context menu anchors to the pointer; with no click yet
// that point is (0, 0), so this demo leaves it closed on its own trigger.
import { alpha, colors } from "../../packages/theme";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuGroupLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "../../packages/ui";
import { Page, Panel } from "./demo-kit";

/** Wider than the label, so the popup does not shrink-wrap and the shortcut stays on one line. */
const popup = { minWidth: 260 };

mount(() => (
  <Page>
    <Panel title="Menu">
      {/* Trigger, the 4-point offset, and the open rows. The popup does not take flow space. */}
      <View style={{ width: 280, minHeight: 400 }}>
        <Menu defaultOpen>
          <MenuTrigger>File</MenuTrigger>
          <MenuContent popupStyle={popup}>
            <MenuGroupLabel>File</MenuGroupLabel>
            <MenuItem>
              New window
              <MenuShortcut shortcut="mod+n" />
            </MenuItem>
            <MenuItem style={{ backgroundColor: colors.primary }}>
              <Text>Highlighted</Text>
            </MenuItem>
            <MenuItem style={{ backgroundColor: alpha(colors.foreground, 0.1) }}>
              <Text>Pressed</Text>
            </MenuItem>
            <MenuItem disabled>
              <Text>Paste</Text>
            </MenuItem>
            <MenuSeparator />
            <MenuCheckboxItem checked>
              <Text>Show sidebar</Text>
            </MenuCheckboxItem>
            <MenuCheckboxItem checked={false}>
              <Text>Show minimap</Text>
            </MenuCheckboxItem>
            <MenuGroupLabel>Sort by</MenuGroupLabel>
            <MenuRadioGroup defaultValue="name">
              <MenuRadioItem value="name">
                <Text>Name</Text>
              </MenuRadioItem>
              <MenuRadioItem value="date">
                <Text>Date modified</Text>
              </MenuRadioItem>
            </MenuRadioGroup>
            <MenuSeparator />
            <MenuSub>
              <MenuSubTrigger disabled>Share</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem>
                  <Text>Mail</Text>
                </MenuItem>
              </MenuSubContent>
            </MenuSub>
          </MenuContent>
        </Menu>
      </View>
    </Panel>
    <Panel title="Context menu">
      <ContextMenu>
        <ContextMenuTrigger>
          <View
            style={{
              width: 260,
              height: 64,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
            }}
          >
            <Text style={{ fontSize: 13, color: colors.foreground, numberOfLines: 1 }}>
              Right-click or hold
            </Text>
          </View>
        </ContextMenuTrigger>
        <ContextMenuContent popupStyle={popup}>
          <ContextMenuGroupLabel>Edit</ContextMenuGroupLabel>
          <ContextMenuItem>
            <Text>Copy</Text>
            <ContextMenuShortcut shortcut="mod+c" />
          </ContextMenuItem>
          <ContextMenuItem disabled>
            <Text>Paste</Text>
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem checked>
            <Text>Pinned</Text>
          </ContextMenuCheckboxItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger disabled>Share</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>
                <Text>Mail</Text>
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    </Panel>
  </Page>
));
