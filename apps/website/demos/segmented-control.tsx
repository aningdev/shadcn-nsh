// SegmentedControl: one track, one plate sliding under the chosen segment — a calendar's view, a
// list or a grid, the small size across the room. The inspector holds the value and the log of every
// change, refusal included.
import { Calendar, LayoutList, Settings } from "lucide";
import { signal, Text, View } from "nsh";

import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { desktop, Log, Panel, Split, ui } from "./stage";

const views = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

function App() {
  const view = signal("week");
  const figure = signal("list");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 3));

  return (
    <DemoPage title="SegmentedControl">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click a segment, or Tab to the control and move with the arrow keys"
          : "Tap a segment: the plate slides to it"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              <Text style={{ fontSize: 13, color: ui().text }}>{`${view()} · ${figure()}`}</Text>
            </Panel>
            <Log title={`onValueChange · ${view()}`} lines={events()} minHeight={76} />
          </>
        }
      >
        <View style={{ gap: 14, maxWidth: 420 }}>
          {/* The control owns which segment is chosen: each segment carries its value, the control
              reports it. */}
          <SegmentedControl
            accessibilityLabel="Calendar view"
            value={view()}
            onValueChange={(next, details) => {
              view.set(next);
              log(`${next} → ${details.reason}`);
            }}
          >
            {views.map((item) => (
              <SegmentedControlItem value={item.value}>{item.label}</SegmentedControlItem>
            ))}
          </SegmentedControl>
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="Icon and label" axis="block">
          <SegmentedControl accessibilityLabel="Shapes" defaultValue="list" size="md">
            <SegmentedControlItem value="list" icon={LayoutList}>
              List
            </SegmentedControlItem>
            <SegmentedControlItem value="grid" icon={Calendar}>
              Grid
            </SegmentedControlItem>
          </SegmentedControl>
          <SegmentedControl accessibilityLabel="Shapes, large" defaultValue="list" size="lg">
            <SegmentedControlItem value="list" icon={LayoutList}>
              List
            </SegmentedControlItem>
            <SegmentedControlItem value="grid" icon={Calendar}>
              Grid
            </SegmentedControlItem>
          </SegmentedControl>
        </DemoSection>

        <DemoSection title="Icon only" axis="block">
          <SegmentedControl
            accessibilityLabel="View"
            value={figure()}
            onValueChange={(next) => figure.set(next)}
          >
            <SegmentedControlItem value="list" icon={LayoutList} accessibilityLabel="List" />
            <SegmentedControlItem value="grid" icon={Calendar} accessibilityLabel="Gallery" />
            <SegmentedControlItem value="more" icon={Settings} accessibilityLabel="More" />
          </SegmentedControl>
        </DemoSection>

        <DemoSection title="Small, across the room" axis="block">
          <SegmentedControl accessibilityLabel="All views" defaultValue="week" size="sm" fill>
            {views.map((item) => (
              <SegmentedControlItem value={item.value}>{item.label}</SegmentedControlItem>
            ))}
          </SegmentedControl>
        </DemoSection>

        <DemoSection title="A segment the user cannot pick" axis="block">
          <SegmentedControl
            accessibilityLabel="Filters"
            defaultValue="all"
            onValueChange={(next, details) => {
              if (next === "documents") details.cancel();
              log(`filter → ${next}`);
            }}
          >
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            <SegmentedControlItem value="photos">Photos</SegmentedControlItem>
            <SegmentedControlItem value="documents" disabled>
              Documents
            </SegmentedControlItem>
          </SegmentedControl>
        </DemoSection>

        <DemoSection title="Disabled" axis="block">
          <SegmentedControl accessibilityLabel="Disabled view" defaultValue="week" disabled>
            {views.map((item) => (
              <SegmentedControlItem value={item.value}>{item.label}</SegmentedControlItem>
            ))}
          </SegmentedControl>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
