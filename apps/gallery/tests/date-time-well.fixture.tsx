import { mount, View } from "nsh";

import { DatePicker, DatePickerContent, DatePickerTrigger, TimeField } from "../../../packages/ui";

// The well inside the popup has no selector of its own (its label sits on a view inside it), so the
// test compares the standalone field with a second one drawn beside it.
function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <TimeField testID="alone" accessibilityLabel="Alone" defaultValue="09:30" />
      <TimeField testID="twice" accessibilityLabel="Twice" defaultValue="09:30" />
      <DatePicker defaultValue="2031-06-10">
        <DatePickerTrigger testID="stamp-date" accessibilityLabel="Stamp" />
        <DatePickerContent
          accessibilityLabel="Stamp date"
          timePrecision="minute"
          timeAccessibilityLabel="Stamp time"
        />
      </DatePicker>
    </View>
  );
}

mount(App);
