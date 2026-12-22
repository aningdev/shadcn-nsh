import { mount, platform, signal, Text, token, View } from "nsh";

import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxOption,
  ComboboxTrigger,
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
  SelectOption,
  SelectTrigger,
} from "../../../packages/ui";

const COMMANDS = [
  { value: "new", title: "New file", keys: "⌘N", icon: "circle" },
  { value: "open", title: "Open file", keys: "⌘O", icon: "square" },
  { value: "save", title: "Save", keys: "⌘S", icon: "triangle" },
];

const FONTS = [
  "Inter",
  "Georgia",
  "Menlo",
  "Times New Roman",
  "Helvetica Neue",
  "Avenir Next",
  "Courier New",
  "Palatino",
  "Futura",
  "Optima",
  "Gill Sans",
  "Baskerville",
  "Didot",
  "Copperplate",
  "Rockwell",
  "Verdana",
  "Tahoma",
  "Trebuchet MS",
];

function Lead() {
  return (
    <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: token("muted") }} />
  );
}

function App() {
  const command = signal<string | null>(null);
  const font = signal<string | null>(null);
  return (
    <View testID="popup-open-page" style={{ padding: 12, gap: 8, width: 360 }}>
      <View testID="command-box" style={{ width: 220 }}>
        <Combobox value={command()} onValueChange={(value) => command.set(value)}>
          <ComboboxTrigger testID="command-toggle" accessibilityLabel="Commands" />
          <ComboboxContent
            accessibilityLabel="Command list"
            minWidth={240}
            renderItem={(item) => (
              <ComboboxOption
                item={item}
                leading={<Lead />}
                note={COMMANDS.find((c) => c.value === item.value)?.keys}
              />
            )}
          >
            <Each of={COMMANDS}>
              {(c) => <ComboboxItem value={c().value}>{c().title}</ComboboxItem>}
            </Each>
          </ComboboxContent>
        </Combobox>
      </View>
      <Text>command={command() ?? ""}</Text>
      <View testID="font-box" style={{ width: 240 }}>
        <Select value={font()} onValueChange={(value) => font.set(value)}>
          <SelectTrigger testID="font-toggle" accessibilityLabel="Font" />
          <SelectContent
            listAccessibilityLabel="Font list"
            minWidth={260}
            renderItem={(item) => (
              <SelectOption
                item={item}
                note={item.value === "Georgia" ? "Not installed" : undefined}
              />
            )}
          >
            <Each of={FONTS}>
              {(name) => (
                <SelectItem value={name()} disabled={name() === "Georgia"}>
                  {name()}
                </SelectItem>
              )}
            </Each>
          </SelectContent>
        </Select>
      </View>
      <Text>font={font() ?? ""}</Text>
      <View testID="date-box" style={{ width: 180 }}>
        <DatePicker>
          <DatePickerTrigger testID="date-toggle" accessibilityLabel="Due date" />
          <DatePickerContent
            accessibilityLabel="Due date calendar"
            presets={[
              { label: "Today", value: "2026-06-15" },
              { label: "Tomorrow", value: "2026-06-16" },
            ]}
          />
        </DatePicker>
      </View>
      <View testID="popover-box" style={{ width: 160 }}>
        <Popover>
          <PopoverTrigger testID="popover-toggle">Open popover</PopoverTrigger>
          <PopoverContent testID="popover-card" accessibilityLabel="Popover card">
            <Text>Popover body</Text>
          </PopoverContent>
        </Popover>
      </View>
      <View testID="menu-box" style={{ width: 160 }}>
        <Menu>
          <MenuTrigger testID="menu-toggle">Open menu</MenuTrigger>
          <MenuContent>
            <MenuItem>
              <Text>Menu item</Text>
            </MenuItem>
          </MenuContent>
        </Menu>
      </View>
      <Text>desktop={String(platform.desktop)}</Text>
    </View>
  );
}

mount(App);
