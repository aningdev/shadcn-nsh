// The date field has no official example of its own: a day, a date and time, a disabled one, and
// one outside its range, with the value and the changes beside them.
import { mount, signal, Text, View } from "nsh";

import { DateInput } from "@/packages/ui/date-input";

import { DemoPage, DemoSection } from "./kit";
import { sectionSurface } from "./look";
import { desktop, Log, Panel, Split, ui } from "./stage";

function App() {
  const day = signal<string | null>("2026-12-14");
  const moment = signal<string | null>("2026-12-14T09:30");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 4));

  return (
    <DemoPage title="Date Input">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click a segment and type its digits; ↑ ↓ step it, ← → move between segments"
          : "Tap a segment and type its digits; the arrows step it"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              <Text style={{ fontSize: 13, color: ui().text }}>{`day ${day() ?? "null"}`}</Text>
              <Text style={{ fontSize: 13, color: ui().text }}>
                {`moment ${moment() ?? "null"}`}
              </Text>
            </Panel>
            <Log title="onValueChange(value)" lines={events()} minHeight={62} />
          </>
        }
      >
        <View style={sectionSurface({ padded: true })}>
          <DemoSection title="A day">
            <DateInput
              value={day()}
              min="2026-01-01"
              max="2026-12-31"
              accessibilityLabel="The day"
              onValueChange={(value) => {
                day.set(value);
                log(`day → ${value ?? "null"}`);
              }}
            />
          </DemoSection>
          <DemoSection title="A day and the time">
            <DateInput
              value={moment()}
              granularity="minute"
              accessibilityLabel="The moment"
              onValueChange={(value) => {
                moment.set(value);
                log(`moment → ${value ?? "null"}`);
              }}
            />
          </DemoSection>
          <DemoSection title="Disabled">
            <DateInput value="2026-12-14" disabled accessibilityLabel="Disabled day" />
          </DemoSection>
          <DemoSection title="Outside the range">
            <DateInput value={day()} min="2027-01-01" accessibilityLabel="After the range" />
          </DemoSection>
        </View>
      </Split>
    </DemoPage>
  );
}

mount(App);
