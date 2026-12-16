import { mount, Text, View } from "nsh";

import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12, width: 340 }}>
      <Select>
        <SelectTrigger testID="select-sheet-trigger">Select sheet</SelectTrigger>
        <SelectContent presentation="sheet">
          <SelectItem value="sheet">Select sheet row</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger testID="select-pop-trigger">Select popover</SelectTrigger>
        <SelectContent presentation="popover">
          <SelectItem value="pop">Select popover row</SelectItem>
        </SelectContent>
      </Select>
      <Combobox>
        <ComboboxTrigger testID="combo-sheet-trigger">Combo sheet</ComboboxTrigger>
        <ComboboxContent presentation="sheet">
          <ComboboxItem value="sheet">Combo sheet row</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <Combobox>
        <ComboboxTrigger testID="combo-pop-trigger">Combo popover</ComboboxTrigger>
        <ComboboxContent presentation="popover">
          <ComboboxItem value="pop">Combo popover row</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <DatePicker>
        <DatePickerTrigger testID="date-sheet-trigger" accessibilityLabel="Date sheet" />
        <DatePickerContent
          presentation="sheet"
          header={<Text>Date sheet header</Text>}
          presets={[{ label: "Date sheet preset", value: "2026-06-01" }]}
        />
      </DatePicker>
      <DatePicker>
        <DatePickerTrigger testID="date-pop-trigger" accessibilityLabel="Date popover" />
        <DatePickerContent
          presentation="popover"
          header={<Text>Date popover header</Text>}
          presets={[{ label: "Date popover preset", value: "2026-06-01" }]}
        />
      </DatePicker>
    </View>
  );
}

mount(App);
