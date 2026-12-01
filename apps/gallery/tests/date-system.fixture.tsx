import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import { apple } from "../../../packages/theme/themes/apple";
import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  Field,
  FieldLabel,
  type DateMatcher,
  TimeField,
} from "../../../packages/ui";

// The Apple theme asks the platform to draw suitable controls; on iOS a plain DatePicker and
// TimeField are system pickers.
selectTheme(apple);

function App() {
  const months = signal<number | undefined>(undefined);
  const matcher = signal<DateMatcher | undefined>({ before: "2026-03-20" });
  const date = signal("plain");
  const alarm = signal("drawn");
  return (
    <View style={{ gap: 8, padding: 12 }}>
      {/* A plain day: the system picker. */}
      <DatePicker value="2026-03-10">
        <DatePickerTrigger testID="plain-trigger" />
        <DatePickerContent accessibilityLabel="Plain date" />
      </DatePicker>

      {/* One more part, added while the app runs, keeps the drawn calendar. */}
      <DatePicker value="2026-03-10">
        <DatePickerTrigger testID="months-trigger" />
        <DatePickerContent accessibilityLabel="Months date" numberOfMonths={months()} />
      </DatePicker>

      {/* A bare earliest day is the system's bound; a function or a range is not. */}
      <DatePicker value="2026-03-10">
        <DatePickerTrigger testID="matcher-trigger" />
        <DatePickerContent accessibilityLabel="Matcher date" disabledMatcher={matcher()} />
      </DatePicker>

      {/* A range has no single-day form. */}
      <DatePicker value={["2026-04-10", "2026-04-12"]}>
        <DatePickerTrigger testID="range-trigger" />
        <DatePickerContent accessibilityLabel="Range date" range />
      </DatePicker>

      {/* A field that turns invalid falls back to the drawn trigger, and back. */}
      <Field invalid={date() === "invalid"} disabled={date() === "disabled"}>
        <FieldLabel>Work date</FieldLabel>
        <DatePicker value="2026-03-10">
          <DatePickerTrigger testID="work-trigger" />
          <DatePickerContent />
        </DatePicker>
      </Field>

      {/* A disabled field keeps the system picker, disabled with it. */}
      <Field disabled>
        <FieldLabel>Locked date</FieldLabel>
        <DatePicker value="2026-03-10">
          <DatePickerContent accessibilityLabel="Locked date" />
        </DatePicker>
      </Field>

      {/* No trigger: the content is the field's control and its label names the system picker. */}
      <Field>
        <FieldLabel>Loose date</FieldLabel>
        <DatePicker value="2026-03-10">
          <DatePickerContent accessibilityLabel="Loose date" />
        </DatePicker>
      </Field>

      {/* An invalid field shows the drawn field; the value picked there survives the system picker. */}
      <Field invalid={alarm() === "drawn"}>
        <FieldLabel>Alarm</FieldLabel>
        <TimeField testID="alarm" defaultValue="09:30" />
      </Field>

      {/* Minute precision is what the system shows; a second keeps the drawn field. */}
      <TimeField
        testID="minute"
        precision="minute"
        defaultValue="08:15"
        accessibilityLabel="Minute"
      />
      <TimeField
        testID="second"
        precision="second"
        defaultValue="07:45:00"
        accessibilityLabel="Second"
      />

      <Text onPress={() => months.set(2)}>two months</Text>
      <Text onPress={() => matcher.set((day) => day === "2026-03-16")}>function matcher</Text>
      <Text onPress={() => matcher.set(undefined)}>no matcher</Text>
      <Text onPress={() => date.set("invalid")}>invalidate</Text>
      <Text onPress={() => date.set("disabled")}>disable</Text>
      <Text onPress={() => date.set("plain")}>plain</Text>
      <Text onPress={() => alarm.set(alarm() === "drawn" ? "system" : "drawn")}>toggle alarm</Text>
    </View>
  );
}

mount(App);
