// SystemSegmentedControl: the system's segmented control on iOS, this library's `Tabs` as a
// segmented list everywhere else, behind one set of props. The demos run on the web, where the
// list is drawn, so this page shows the fallback and the same items the system's control would get.
import { mount, signal, Text, View } from "nsh";

import {
  SystemSegmentedControl,
  type SystemSegmentedItem,
} from "@/packages/ui/system-segmented-control";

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
  const log =
    (name: string) =>
    ({ value }: { value: string }) => {
      events.set([`${name} → ${value}`, ...events()].slice(0, 3));
    };

  return (
    <DemoPage title="SystemSegmentedControl">
      <Text style={{ color: ui().muted }}>
        {`${desktop ? "This machine has no system segmented control" : "This platform has no system segmented control"}: the library's list is drawn. On iOS the same code draws UISegmentedControl.`}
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
            <Log title="onChange({ value })" lines={events()} />
          </>
        }
      >
        <DemoSection title="A calendar's view" axis="block">
          <SystemSegmentedControl
            items={SECTIONS}
            value={section()}
            onChange={(event) => {
              section.set(event.value);
              log("section")(event);
            }}
          />
        </DemoSection>

        <DemoCard>
          <DemoSection title="A segment the user cannot pick" axis="block">
            <SystemSegmentedControl
              items={FILTERS}
              value={filter()}
              onChange={(event) => {
                filter.set(event.value);
                log("filter")(event);
              }}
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

mount(App);
