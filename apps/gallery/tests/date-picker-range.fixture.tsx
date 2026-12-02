import { mount, platform, signal, Text, View } from "nsh";

import { DatePicker, DatePickerContent, DatePickerTrigger } from "../../../packages/ui";

// A range the app does not write as its value: the start arrives through `onChangeStart`, the
// value only on a complete range, and a half range goes when the popup closes. The picker sits
// first, so its popup — header, presets, calendar, footer — is on screen while it is open.
function App() {
  const stay = signal("none");
  const start = signal("none");
  const open = signal(false);
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Text>desktop={String(platform.desktop)}</Text>
      <Text>stay={stay()}</Text>
      <Text>start={start()}</Text>
      <Text>open={String(open())}</Text>
      <DatePicker
        defaultValue={["2026-05-01", "2026-05-07"]}
        open={open()}
        onChangeStart={({ value }) =>
          start.set(Array.isArray(value) ? `${value[0] ?? ""}..${value[1] ?? ""}` : "none")
        }
        onChange={({ value }) =>
          stay.set(Array.isArray(value) ? `${value[0] ?? ""}..${value[1] ?? ""}` : "none")
        }
        onOpenChange={({ open: next }) => open.set(next)}
      >
        <DatePickerTrigger testID="stay-date" accessibilityLabel="Stay" />
        <DatePickerContent
          range
          accessibilityLabel="Stay dates"
          header={<Text>Check in</Text>}
          footer={
            <View testID="stay-footer">
              <Text>Apply footer</Text>
            </View>
          }
          presets={[
            {
              label: "This week",
              value: ["2026-05-01", "2026-05-07"],
              description: "May 1 – May 7",
            },
          ]}
        />
      </DatePicker>
    </View>
  );
}

mount(App);
