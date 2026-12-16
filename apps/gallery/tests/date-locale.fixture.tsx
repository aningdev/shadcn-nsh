// A date and a date-time picker plus a calendar, for the user's date pattern, clock and month
// names (no app formatting of its own).
import { mount, signal, Text, View } from "nsh";

import { Calendar, DatePicker, DatePickerContent, DatePickerTrigger } from "../../../packages/ui";

function App() {
  const date = signal("2026-12-03");
  const dateTime = signal("2026-12-03T15:05");
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <DatePicker value={date()}>
        <DatePickerTrigger testID="date" accessibilityLabel="Date" />
        <DatePickerContent />
      </DatePicker>
      <DatePicker value={dateTime()}>
        <DatePickerTrigger testID="date-time" accessibilityLabel="Date and time" />
        <DatePickerContent />
      </DatePicker>
      <Calendar defaultMonth="2026-03-01" />
      <Text>done</Text>
    </View>
  );
}

mount(App);
