import { mount, View } from "nsh";

import { DatePicker, DatePickerContent, DatePickerTrigger, TimeField } from "../../../packages/ui";
import { timeFieldStyle } from "../../../packages/ui/lib/field-look";

// `probe` wears what the date picker's time well wears as `timeFieldStyle`; the well inside the popup has no
// selector of its own (its label sits on a view inside it), so the test reads the standalone field and this.
function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <TimeField testID="alone" accessibilityLabel="Alone" defaultValue="09:30" />
      <View testID="probe" style={[{ height: 4 }, timeFieldStyle()]} />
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
