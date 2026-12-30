// Gallery fixture for the header parts: a menu, a context menu, a select and a combobox, each with a
// header over more rows than it can show, and a switch that takes the headers away.

import { mount, signal, Text, View } from "nsh";

import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxHeader,
  ComboboxItem,
  ComboboxTrigger,
  ContextMenu,
  ContextMenuContent,
  ContextMenuHeader,
  ContextMenuItem,
  ContextMenuTrigger,
  Menu,
  MenuContent,
  MenuHeader,
  MenuItem,
  MenuTrigger,
  Select,
  SelectContent,
  SelectHeader,
  SelectItem,
  SelectTrigger,
} from "../../../packages/ui";

const ROWS = Array.from({ length: 40 }, (_, index) => `Row ${index + 1}`);

function App() {
  const shown = signal(true);
  const title = signal("Move to");
  return (
    <View style={{ padding: 12, gap: 10 }}>
      <Button testID="toggle" onPress={() => shown.set(!shown())}>
        Toggle
      </Button>
      <Button testID="rename" onPress={() => title.set("Copy to")}>
        Rename
      </Button>
      <Menu>
        <MenuTrigger testID="menu">Menu</MenuTrigger>
        <MenuContent>
          {shown() ? <MenuHeader testID="menu-header">{title()}</MenuHeader> : null}
          <Each of={ROWS}>{(row) => <MenuItem>{row()}</MenuItem>}</Each>
        </MenuContent>
      </Menu>
      <ContextMenu>
        <ContextMenuTrigger>
          <View testID="context" style={{ height: 40 }}>
            <Text>Context</Text>
          </View>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuHeader testID="context-header">
            <Text>Two files</Text>
          </ContextMenuHeader>
          <Each of={ROWS}>{(row) => <ContextMenuItem>{row()}</ContextMenuItem>}</Each>
        </ContextMenuContent>
      </ContextMenu>
      <Select placeholder="Select">
        <SelectTrigger testID="select" />
        <SelectContent listAccessibilityLabel="Select">
          {shown() ? <SelectHeader testID="select-header">{title()}</SelectHeader> : null}
          <Each of={ROWS}>{(row) => <SelectItem value={row()}>{row()}</SelectItem>}</Each>
        </SelectContent>
      </Select>
      <Combobox placeholder="Combobox">
        <ComboboxTrigger testID="combobox" />
        <ComboboxContent accessibilityLabel="Combobox">
          {shown() ? <ComboboxHeader testID="combobox-header">{title()}</ComboboxHeader> : null}
          <Each of={ROWS}>{(row) => <ComboboxItem value={row()}>{row()}</ComboboxItem>}</Each>
        </ComboboxContent>
      </Combobox>
    </View>
  );
}

mount(App);
