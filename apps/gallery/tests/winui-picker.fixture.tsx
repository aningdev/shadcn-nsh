import { selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import {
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

function App() {
  return (
    <View style={{ gap: 8, padding: 12, width: 320 }}>
      <Select>
        <SelectTrigger testID="select" accessibilityLabel="Fruit" />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>
      <DatePicker>
        <DatePickerTrigger testID="date" accessibilityLabel="Due date" />
        <DatePickerContent />
      </DatePicker>
      <TimeField testID="time" accessibilityLabel="Start time" />
      <Combobox>
        <ComboboxContent testID="combobox" accessibilityLabel="Assignee">
          <ComboboxItem value="ada">Ada</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <Input testID="input" accessibilityLabel="Name" />
      <Select>
        <SelectTrigger testID="select-soft" variant="soft" accessibilityLabel="Sort" />
        <SelectContent>
          <SelectItem value="name">Name</SelectItem>
        </SelectContent>
      </Select>
      <Input testID="input-soft" variant="soft" accessibilityLabel="Note" />
      <Text onPress={() => selectTheme(winui)}>WinUI</Text>
    </View>
  );
}

mount(App);
