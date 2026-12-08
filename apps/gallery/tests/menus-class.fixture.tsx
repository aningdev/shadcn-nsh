// A menu's, a context menu's and a command's look is classes, so the app's own `class` and its
// state variants restyle them where they are used, and `style` still wins over both.
import { colors } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";
import type { CommandItem } from "nsh/base";

import {
  Command,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from "../../../packages/ui";

const plainItems: CommandItem[] = [
  { id: "new", label: "New File" },
  { id: "open", label: "Open File", disabled: true },
];

const styledItems: CommandItem[] = [
  { id: "styled", label: "Styled File" },
  { id: "styled-open", label: "Styled Open", disabled: true },
];

function Palette(props: { id: string; items: CommandItem[]; itemClass?: string; class?: string }) {
  return (
    <Command
      testID={props.id}
      items={props.items}
      accessibilityLabel="Commands"
      class={props.class}
      itemClass={props.itemClass}
      style={{ width: 360, height: 200 }}
    />
  );
}

function App() {
  return (
    <View style={{ padding: 12, gap: 12, flexDirection: "row" }}>
      <View style={{ flex: 1 }}>
        <Menu defaultOpen>
          <MenuTrigger>Rows</MenuTrigger>
          <MenuContent>
            <MenuItem testID="item-plain">Plain row</MenuItem>
            <MenuItem testID="item-over" class="bg-destructive">
              Over row
            </MenuItem>
            <MenuItem testID="item-ink" class="text-destructive">
              Ink row
            </MenuItem>
            <MenuItem
              testID="item-style"
              class="bg-destructive"
              style={{ backgroundColor: colors.accent }}
            >
              Styled row
            </MenuItem>
            <MenuItem testID="item-style-ref" style={{ backgroundColor: colors.accent }}>
              Style ref
            </MenuItem>
            <MenuCheckboxItem testID="check-plain" checked closeOnSelect={false}>
              Check plain
            </MenuCheckboxItem>
            <MenuCheckboxItem
              testID="check-on"
              checked
              closeOnSelect={false}
              class="checked:bg-destructive"
            >
              Check on
            </MenuCheckboxItem>
            <MenuCheckboxItem
              testID="check-off"
              checked={false}
              closeOnSelect={false}
              class="checked:bg-destructive"
            >
              Check off
            </MenuCheckboxItem>
            <MenuLabel testID="label-plain">Plain label</MenuLabel>
            <MenuLabel testID="label-over" class="text-destructive">
              Over label
            </MenuLabel>
            <MenuSeparator testID="sep-plain" />
            <MenuSeparator testID="sep-over" class="bg-destructive" />
          </MenuContent>
        </Menu>
      </View>
      <View style={{ flex: 1, gap: 8 }}>
        <Text testID="ink-ref" class="text-destructive">
          Reference ink
        </Text>
        <Palette
          id="palette"
          items={styledItems}
          itemClass="text-destructive"
          class="bg-destructive"
        />
        <Palette id="palette-plain" items={plainItems} />
        <ContextMenu>
          <ContextMenuTrigger>
            <View testID="area" style={{ padding: 12 }}>
              <Text>Area</Text>
            </View>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem testID="ctx-plain">Plain row</ContextMenuItem>
            <ContextMenuItem testID="ctx-over" class="bg-destructive">
              Over row
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </View>
    </View>
  );
}

mount(App);
