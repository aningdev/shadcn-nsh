// Gallery fixture for date-input: a controlled day, a controlled minute, and one out of range.
import { mount, signal, Text, View } from "nsh";

import { DateInput } from "../../../packages/ui";

function App() {
  const day = signal<string | null>("2026-12-14");
  const moment = signal<string | null>("2026-12-14T09:30");
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <DateInput
        testID="day"
        value={day()}
        onValueChange={(value) => day.set(value)}
        accessibilityLabel="Day"
      />
      <Text testID="day-value">{day() ?? "null"}</Text>
      <DateInput
        testID="minute"
        granularity="minute"
        value={moment()}
        onValueChange={(value) => moment.set(value)}
        accessibilityLabel="Moment"
      />
      <Text testID="minute-value">{moment() ?? "null"}</Text>
      <DateInput
        testID="invalid"
        value="2026-12-14"
        min="2027-01-01"
        class="aria-invalid:opacity-50"
        accessibilityLabel="Out of range"
      />
    </View>
  );
}

mount(App);
