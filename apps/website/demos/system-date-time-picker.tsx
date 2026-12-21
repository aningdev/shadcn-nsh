// SystemDateTimePicker: the system's date and time picker on iOS and Android, this library's date
// picker and time field everywhere else, behind one wall-clock string. The demos run on the web,
// where the library's picker is drawn, so this page shows the fallback and the same value the
// system's picker would get.
import { signal, Text, View } from "nsh";

import { Field, FieldDescription, FieldLabel } from "@/packages/ui/field";
import {
  SystemDateTimePicker,
  type SystemDateTimePickerMode,
} from "@/packages/ui/system-date-time-picker";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { desktop, Log, Panel, Split, ui } from "./stage";

const MODES: readonly SystemDateTimePickerMode[] = ["date", "time", "dateTime"];

function App() {
  const due = signal<string | null>("2026-11-17");
  const start = signal<string | null>("09:30");
  const meeting = signal<string | null>("2026-11-17T09:30");
  const events = signal<string[]>([]);
  const change = (name: string, set: (next: string | null) => void) => (value: string | null) => {
    set(value);
    events.set([`${name} → ${value ?? "none"}`, ...events()].slice(0, 3));
  };
  const ended = () => due() == null && start() == null && meeting() == null;

  return (
    <DemoPage title="SystemDateTimePicker">
      <Text style={{ color: ui().muted }}>
        {`${desktop ? "This machine has no system date picker" : "This platform has no system date picker"}: the library's date picker and time field are drawn. On iOS and Android the same code draws the system's picker.`}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              <Text style={{ fontSize: 13, color: ui().text }}>{`due ${due() ?? "none"}`}</Text>
              <Text style={{ fontSize: 13, color: ui().text }}>{`start ${start() ?? "none"}`}</Text>
              <Text style={{ fontSize: 13, color: ui().text }}>
                {`meeting ${meeting() ?? "none"}`}
              </Text>
            </Panel>
            <Log title="onValueChange(value)" lines={events()} />
          </>
        }
      >
        <DemoCard>
          <DemoSection title="The three modes" axis="block">
            <Field>
              <FieldLabel>Due date</FieldLabel>
              <FieldDescription>{'A day, as "2026-11-17".'}</FieldDescription>
              <SystemDateTimePicker
                mode="date"
                value={due()}
                accessibilityLabel="Due date"
                onValueChange={change("due", due.set)}
              />
            </Field>
            <Field>
              <FieldLabel>Starts</FieldLabel>
              <FieldDescription>{'A time of day, as "09:30".'}</FieldDescription>
              <SystemDateTimePicker
                mode="time"
                value={start()}
                accessibilityLabel="Start time"
                onValueChange={change("start", start.set)}
              />
            </Field>
            <Field>
              <FieldLabel>Meeting</FieldLabel>
              <FieldDescription>{'Both, as "2026-11-17T09:30".'}</FieldDescription>
              <SystemDateTimePicker
                mode="dateTime"
                value={meeting()}
                accessibilityLabel="Meeting"
                onValueChange={change("meeting", meeting.set)}
              />
            </Field>
          </DemoSection>

          <DemoSection title="A range and a step" axis="block">
            <SystemDateTimePicker
              mode="dateTime"
              value={meeting()}
              min="2026-11-01T00:00"
              max="2026-12-31T23:59"
              minuteInterval={15}
              accessibilityLabel="Booking"
              onValueChange={change("booking", meeting.set)}
            />
            <Text style={{ fontSize: 13, color: ui().muted }}>
              {
                "The minutes come 15 apart on the system's picker; the drawn one keeps full precision."
              }
            </Text>
          </DemoSection>

          <DemoSection title="Disabled, and empty" axis="block">
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              <SystemDateTimePicker
                mode="date"
                value={due()}
                disabled
                accessibilityLabel="Locked"
              />
              <SystemDateTimePicker
                mode="date"
                value={null}
                accessibilityLabel="Not set"
                onValueChange={change("not set", () => {})}
              />
            </View>
          </DemoSection>
        </DemoCard>
      </Split>

      <Text style={{ fontSize: 13, color: ui().muted }}>
        {ended() ? "Every value cleared." : `${MODES.length} modes, one string each.`}
      </Text>
    </DemoPage>
  );
}

runDemo(App);
