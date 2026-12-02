import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import material from "../../../packages/theme/themes/material/index";
import winui from "../../../packages/theme/themes/winui/index";
import {
  ColorPopover,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  TimeField,
} from "../../../packages/ui";

// Picker-like fields that cannot be used, beside a text field that cannot be used: each takes
// the theme's disabled field, where the theme states one, else the disabled opacity.
function App() {
  // Off at runtime: the disabled look is a state of the field, not a shape fixed at mount.
  const off = signal(true);
  return (
    <View style={{ gap: 8, padding: 12, width: 320 }}>
      <Input testID="input" accessibilityLabel="Note" value="A note" disabled />
      <Select disabled>
        <SelectTrigger testID="select" accessibilityLabel="Fruit" />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>
      <Select disabled>
        <SelectTrigger testID="select-outline" variant="outline" accessibilityLabel="Sort" />
        <SelectContent>
          <SelectItem value="name">Name</SelectItem>
        </SelectContent>
      </Select>
      <DatePicker disabled>
        <DatePickerTrigger testID="date" accessibilityLabel="Due date" />
        <DatePickerContent />
      </DatePicker>
      <TimeField testID="time" accessibilityLabel="Start time" disabled />
      <DatePicker disabled={off()}>
        <DatePickerTrigger testID="late-date" accessibilityLabel="Late date" />
        <DatePickerContent />
      </DatePicker>
      <TimeField testID="late-time" accessibilityLabel="Late time" disabled={off()} />
      <Text onPress={() => off.set(!off())}>{`late:${off() ? "off" : "on"}`}</Text>
      <Combobox disabled>
        <ComboboxContent testID="combobox" accessibilityLabel="Assignee">
          <ComboboxItem value="ada">Ada</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <ColorPopover name="Accent" testID="color" disabled />
      <Text onPress={() => selectTheme(material)}>Material</Text>
      <Text onPress={() => selectTheme(winui)}>WinUI</Text>
    </View>
  );
}

mount(App);
