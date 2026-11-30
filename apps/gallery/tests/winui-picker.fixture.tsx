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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  TimeField,
} from "../../../packages/ui";
import { buttonTriggerFace, timeFieldLook } from "../../../packages/ui/lib/field-look";

function App() {
  const dump = (value: unknown) => JSON.stringify(value ?? null);
  return (
    <View style={{ gap: 8, padding: 12, width: 320 }}>
      <Select>
        <SelectTrigger testID="select" accessibilityLabel="Fruit" />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger testID="select-outline" variant="outline" accessibilityLabel="Sort" />
        <SelectContent>
          <SelectItem value="name">Name</SelectItem>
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
      <Text onPress={() => selectTheme(winui)}>WinUI</Text>
      <Text>button={dump(buttonTriggerFace())}</Text>
      <Text>time={dump(timeFieldLook().style)}</Text>
    </View>
  );
}

mount(App);
