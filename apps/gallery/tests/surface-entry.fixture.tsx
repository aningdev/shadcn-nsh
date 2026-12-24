import { resolveSurface, selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import winui from "../../../packages/theme/themes/winui/index";
import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  Command,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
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
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "../../../packages/ui";

// The probes resolve as an `nsh/base` popup box does (`popupHost`).
const POPUP = { host: "popup" } as const;

const themes = [
  ["Default", null],
  ["Apple", apple],
  ["WinUI", winui],
  ["Material", material],
  ["Shadcn", shadcn],
  ["Gallery", nshGallery],
] as const;

function App() {
  const picked = signal<string | null>(null);
  return (
    <View style={{ padding: 8, gap: 6, width: 420 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <Each of={themes} key="index">
          {(entry) => (
            <Button variant="ghost" onPress={() => selectTheme(entry()[1])}>
              {entry()[0]}
            </Button>
          )}
        </Each>
      </View>
      <View
        testID="probe-view-overlay"
        style={{
          width: 2,
          height: 2,
          ...resolveSurface({ layer: "toast", elevation: false }).materialStyle,
        }}
      />
      <View
        testID="probe-overlay"
        style={{
          width: 2,
          height: 2,
          ...resolveSurface({ layer: "popover", ...POPUP }).materialStyle,
        }}
      />
      <View
        testID="probe-modal"
        style={{
          width: 2,
          height: 2,
          ...resolveSurface({ layer: "modal", ...POPUP }).materialStyle,
        }}
      />
      <Menu>
        <MenuTrigger testID="menu-toggle">Open Menu</MenuTrigger>
        <MenuContent>
          <MenuItem>
            <Text>Menu row</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
      <Select value={picked()} onValueChange={(value) => picked.set(value)}>
        <SelectTrigger testID="select-toggle" accessibilityLabel="Pick option" />
        <SelectContent>
          <SelectItem value="apricot">Apricot</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectContent>
      </Select>
      <Combobox value={picked()} onValueChange={(value) => picked.set(value)}>
        <ComboboxTrigger testID="combobox-toggle" accessibilityLabel="Pick fruit" />
        <ComboboxContent accessibilityLabel="Fruits">
          <ComboboxItem value="cherry">Cherry</ComboboxItem>
          <ComboboxItem value="damson">Damson</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <DatePicker>
        <DatePickerTrigger testID="date-toggle" accessibilityLabel="Due date" />
        <DatePickerContent
          accessibilityLabel="Due date calendar"
          presets={[{ label: "Today", value: "2026-06-15" }]}
        />
      </DatePicker>
      <Popover>
        <PopoverTrigger testID="popover-toggle">Open Popover</PopoverTrigger>
        <PopoverContent testID="popover-popup" accessibilityLabel="Popover card">
          <Text>Popover body</Text>
        </PopoverContent>
      </Popover>
      <Command
        testID="command-popup"
        items={[{ id: "row", label: "Command row", group: "Palette" }]}
        style={{ height: 180 }}
      />
      <Sheet>
        <SheetTrigger testID="sheet-toggle">Open Sheet</SheetTrigger>
        <SheetContent testID="sheet-popup" side="bottom">
          <SheetTitle>Sheet Title</SheetTitle>
          <Text>Sheet body</Text>
          <SheetClose>Close Sheet</SheetClose>
        </SheetContent>
      </Sheet>
    </View>
  );
}

mount(App);
