// Gallery fixture for system-date-time-picker: `apps/gallery/tests/nsh.json` maps
// `nsh-system-controls` to the repository's stub, so the system's picker is out of this build and
// the library `DatePicker` and `TimeField` are drawn on every platform. One wall-clock string in,
// one out, in the mode's form.
import { mount, signal, Text, View } from "nsh";

import {
  SystemDateTimePicker,
  type SystemDateTimePickerMode,
} from "../../../packages/ui/system-date-time-picker";

const MODES: readonly SystemDateTimePickerMode[] = ["date", "time", "dateTime"];

function App() {
  const due = signal<string | null>("2026-11-17");
  const start = signal<string | null>("09:30");
  const meeting = signal<string | null>("2026-11-17T09:30");
  const log = signal("none");

  return (
    <View>
      <SystemDateTimePicker
        testID="system-date-time-picker-date"
        mode="date"
        value={due()}
        accessibilityLabel="Due date"
        onValueChange={(value) => {
          due.set(value);
          log.set(`date:${value}`);
        }}
      />
      <SystemDateTimePicker
        testID="system-date-time-picker-time"
        mode="time"
        value={start()}
        accessibilityLabel="Start time"
        onValueChange={(value) => {
          start.set(value);
          log.set(`time:${value}`);
        }}
      />
      <SystemDateTimePicker
        testID="system-date-time-picker-meeting"
        mode="dateTime"
        value={meeting()}
        accessibilityLabel="Meeting"
        onValueChange={(value) => {
          meeting.set(value);
          log.set(`dateTime:${value}`);
        }}
      />
      <SystemDateTimePicker
        testID="system-date-time-picker-locked"
        mode="date"
        value={due()}
        accessibilityLabel="Locked"
        disabled
      />
      <Text testID="system-date-time-picker-log">{log()}</Text>
      <Text testID="system-date-time-picker-state">
        {`due:${due() ?? "none"} start:${start() ?? "none"} meeting:${meeting() ?? "none"} modes:${MODES.length}`}
      </Text>
    </View>
  );
}

mount(App);
