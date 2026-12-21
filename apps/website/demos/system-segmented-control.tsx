// SystemSegmentedControl: the system's segmented control on iOS, this library's `SegmentedControl`
// everywhere else, behind one set of props. The demos run on the web, where that control is drawn,
// so this page shows the fallback and the same items the system's control would get.
import { signal, Text, View } from "nsh";

import {
  SystemSegmentedControl,
  type SystemSegmentedItem,
} from "@/packages/ui/system-segmented-control";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { desktop, Log, Panel, Split, ui } from "./stage";

const SECTIONS: SystemSegmentedItem[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

const FILTERS: SystemSegmentedItem[] = [
  { value: "all", label: "All" },
  { value: "photos", label: "Photos" },
  { value: "documents", label: "Documents", disabled: true },
];

function App() {
  const section = signal("week");
  const filter = signal("all");
  const events = signal<string[]>([]);
  const log = (name: string) => (value: string) => {
    events.set([`${name} → ${value}`, ...events()].slice(0, 3));
  };

  return (
    <DemoPage title="SystemSegmentedControl">
      <Text style={{ color: ui().muted }}>
        {`${desktop ? "This machine has no system segmented control" : "This platform has no system segmented control"}: the library's SegmentedControl is drawn. On iOS the same code draws UISegmentedControl.`}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              <Text style={{ fontSize: 13, color: ui().text }}>
                {`section ${section()} · filter ${filter()}`}
              </Text>
            </Panel>
            <Log title="onValueChange(value)" lines={events()} />
          </>
        }
      >
        <DemoSection title="A calendar's view" axis="block">
          <SystemSegmentedControl
            items={SECTIONS}
            value={section()}
            onValueChange={(value) => {
              section.set(value);
              log("section")(value);
            }}
          />
        </DemoSection>

        <DemoCard>
          <DemoSection title="A segment the user cannot pick" axis="block">
            <SystemSegmentedControl
              items={FILTERS}
              value={filter()}
              onValueChange={(value) => {
                filter.set(value);
                log("filter")(value);
              }}
            />
          </DemoSection>

          <DemoSection title="Large, fallback only" axis="block">
            <SystemSegmentedControl
              items={SECTIONS}
              value={section()}
              size="lg"
              accessibilityLabel="Calendar view, large"
            />
          </DemoSection>

          <DemoSection title="Small, across the room" axis="block">
            <SystemSegmentedControl
              items={SECTIONS}
              value={section()}
              size="sm"
              fill
              accessibilityLabel="Calendar view"
            />
          </DemoSection>

          <DemoSection title="Disabled" axis="block">
            <View style={{ width: "100%", maxWidth: 320 }}>
              <SystemSegmentedControl items={SECTIONS} value={section()} disabled />
            </View>
          </DemoSection>
        </DemoCard>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
