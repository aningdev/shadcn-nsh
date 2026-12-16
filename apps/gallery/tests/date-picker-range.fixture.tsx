import { mount, platform, signal, Text, View } from "nsh";
import { Button } from "nsh/base";

import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  type DatePickerValue,
} from "../../../packages/ui";

const rangeText = (value: DatePickerValue) =>
  Array.isArray(value) ? `${value[0] ?? ""}..${value[1] ?? ""}` : "none";

// A range the app does not write as its value: the start arrives through `onChangeStart`, the
// value only on a complete range, and a half range goes when the popup closes. A second, controlled
// picker writes the start as its value; when the popup closes on that half, the root's `onChange`
// hands its last complete value back. The picker sits first, so its popup — header, presets,
// calendar, footer — is on screen while it is open.
function App() {
  const stay = signal("none");
  const stayWhy = signal("");
  const start = signal("none");
  const open = signal(false);
  const held = signal<[string, string | null] | null>(["2026-06-01", "2026-06-04"]);
  const heldValue = signal("2026-06-01..2026-06-04");
  const heldChanges = signal(0);
  const heldOpen = signal(false);
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Text>desktop={String(platform.desktop)}</Text>
      <Text>stay={stay()}</Text>
      <Text>{`stayWhy=${stayWhy()}`}</Text>
      <Text>start={start()}</Text>
      <Text>open={String(open())}</Text>
      <DatePicker
        defaultValue={["2026-05-01", "2026-05-07"]}
        open={open()}
        onValueChangeStart={(value) =>
          start.set(Array.isArray(value) ? `${value[0] ?? ""}..${value[1] ?? ""}` : "none")
        }
        onValueChange={(value, details) => {
          stay.set(Array.isArray(value) ? `${value[0] ?? ""}..${value[1] ?? ""}` : "none");
          stayWhy.set(`${details.reason} ${details.source ?? "none"}`);
        }}
        onOpenChange={(next) => open.set(next)}
      >
        <DatePickerTrigger testID="stay-date" accessibilityLabel="Stay" />
        <DatePickerContent
          range
          accessibilityLabel="Stay dates"
          header={<Text>Check in</Text>}
          footer={
            <Button testID="stay-footer" accessibilityLabel="Apply footer">
              <Text>Apply footer</Text>
            </Button>
          }
          presets={[
            {
              label: "This week",
              value: ["2026-05-01", "2026-05-07"],
              description: "May 1 – May 7",
            },
            {
              label: "Next week",
              value: ["2026-05-08", "2026-05-14"],
              description: "May 8 – May 14",
            },
          ]}
        />
      </DatePicker>
      <Text>held={heldValue()}</Text>
      <Text>heldChanges={String(heldChanges())}</Text>
      <DatePicker
        value={held()}
        open={heldOpen()}
        onValueChangeStart={(value) => {
          const next: [string, string | null] = [
            Array.isArray(value) ? (value[0] ?? "") : "",
            null,
          ];
          held.set(next);
          heldValue.set(rangeText(next));
        }}
        onValueChange={(value) => {
          heldChanges.set(heldChanges() + 1);
          heldValue.set(rangeText(value));
          held.set(Array.isArray(value) ? [value[0] ?? "", value[1] ?? null] : null);
        }}
        onOpenChange={(next) => heldOpen.set(next)}
      >
        <DatePickerTrigger testID="held-date" accessibilityLabel="Held stay" />
        <DatePickerContent range accessibilityLabel="Held stay dates" />
      </DatePicker>
    </View>
  );
}

mount(App);
