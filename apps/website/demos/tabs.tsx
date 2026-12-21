import { CalendarDays, Columns3, Inbox, LayoutList, Send, Trash2 } from "lucide";
// The official tabs scene (`references/nsh/website/demos/el-tabs.tsx`) with this library's parts:
// a pill strip as wide as its tabs switching a card of figures, an underlined strip with counts
// (one folder disabled), and a small filled strip used as a value picker (`Tabs` without panels).
// Every change is added to the inspector's log.
import { signal, Text, View } from "nsh";

import { Badge } from "@/packages/ui/badge";
import { TabTitle, Tabs, TabsContent, TabsList, TabsTrigger } from "@/packages/ui/tabs";

import { runDemo } from "./demo-entry";
import { DemoPage, DemoSection } from "./kit";
import { controlSize, sectionSurface } from "./look";
import { desktop, Log, plainRow, Split, ui } from "./stage";

// What each section shows: the app switches the content by its own value.
const sections = [
  {
    id: "overview",
    label: "Overview",
    rows: [
      ["Visitors", "12,480"],
      ["Sign-ups", "342"],
      ["Conversion", "2.74%"],
    ],
  },
  {
    id: "activity",
    label: "Activity",
    rows: [
      ["Deploy to production", "09:41"],
      ["Invoice paid", "08:15"],
      ["New member joined", "07:02"],
    ],
  },
  {
    id: "settings",
    label: "Settings",
    rows: [
      ["Region", "Frankfurt"],
      ["Plan", "Pro"],
      ["Seats", "8 of 10"],
    ],
  },
];
const folders = [
  { id: "inbox", label: "Inbox", count: 12, icon: Inbox },
  { id: "sent", label: "Sent", count: 0, icon: Send },
  { id: "spam", label: "Spam", count: 3, locked: true, icon: Trash2 },
];

function App() {
  const section = signal("overview");
  const folder = signal("inbox");
  const view = signal("List");
  const pane = signal("list");
  const side = signal("overview");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 3));
  const current = () => sections.find((s) => s.id === section())!;

  return (
    <DemoPage title="Tabs">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click a tab, or Tab to a list and move with the arrow keys"
          : "Tap a tab to show its section"}
      </Text>

      <Split
        gap={14}
        inspector={
          <Log
            title={`onChange · ${section()}, ${folder()}, ${view()}`}
            lines={events()}
            minHeight={76}
          />
        }
      >
        <Tabs value={section()} onValueChange={(value) => section.set(value)}>
          {/* A tab list on a sunken track, as wide as its tabs: the indicator is the theme's chosen
              block inside it — a capsule where the theme draws one — a step in from the track's
              corners (`fill` spans the row instead). */}
          <TabsList variant="default" size="md">
            {sections.map((s) => (
              <TabsTrigger value={s.id} onPress={() => log(`${s.label} pressed`)}>
                <TabTitle name={s.label} selected={section() === s.id} />
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* The selected section's content, which the app shows by its value. */}
        <View style={sectionSurface({ padded: true })}>
          <Each of={current().rows} key="index">
            {(row, i) => (
              <View style={plainRow({ first: i() === 0, dense: true })}>
                <Text style={{ flex: 1, fontSize: controlSize.label, color: ui().text }}>
                  {row()[0]}
                </Text>
                <Text
                  style={{
                    fontSize: controlSize.label,
                    fontVariant: ["tabular-nums"],
                    color: ui().muted,
                  }}
                >
                  {row()[1]}
                </Text>
              </View>
            )}
          </Each>
        </View>

        {/* Underlined tabs with counts: the line travels and stretches to the selected one; a disabled one dims.
            Its rule spans the column, not 8 points past it: a pulled-out strip runs into the page margin on
            a 320-point phone. */}
        <View style={{ alignSelf: "stretch" }}>
          <Tabs value={folder()} onValueChange={(value) => folder.set(value)}>
            <TabsList variant="line">
              {folders.map((f) => (
                <TabsTrigger
                  value={f.id}
                  disabled={f.locked}
                  onPress={() => log(`${f.label} pressed`)}
                >
                  <TabTitle name={f.label} icon={f.icon} selected={folder() === f.id} underline>
                    {f.count > 0 ? <Badge size="sm">{String(f.count)}</Badge> : undefined}
                  </TabTitle>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </View>

        {/* A value picker: no `TabsContent`, the app reads the root's value. `sm` is as tall as a
            small button, `fill` shares the row, a `Badge` after the label counts, a disabled tab dims. */}
        <View style={sectionSurface({ padded: true })}>
          <DemoSection title="Value picker · small and filled" axis="block">
            <Tabs
              value={view()}
              onValueChange={(value) => {
                view.set(value);
                log(`${value} chosen`);
              }}
            >
              <TabsList size="sm" fill>
                <TabsTrigger value="List" icon={LayoutList}>
                  List
                  <Badge size="sm">12</Badge>
                </TabsTrigger>
                <TabsTrigger value="Board" icon={Columns3}>
                  Board
                </TabsTrigger>
                <TabsTrigger value="Calendar" icon={CalendarDays} disabled>
                  Calendar
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Tabs
              value={view()}
              onValueChange={(value) => {
                view.set(value);
                log(`${value} chosen`);
              }}
            >
              <TabsList size="lg">
                <TabsTrigger value="List" icon={LayoutList}>
                  List
                </TabsTrigger>
                <TabsTrigger value="Board" icon={Columns3}>
                  Board
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </DemoSection>
        </View>

        {/* Icons alone: no children and an `icon` is a square segment as tall as the plate, the
            icon crossing over as the indicator arrives. Nothing on screen names it, so each tab
            carries its `accessibilityLabel`. */}
        <View style={sectionSurface({ padded: true })}>
          <DemoSection title="Icons · square segments" axis="block">
            <Tabs
              value={pane()}
              onValueChange={(value) => {
                pane.set(value);
                log(`${value} chosen`);
              }}
            >
              <TabsList>
                <TabsTrigger value="list" icon={LayoutList} accessibilityLabel="List" />
                <TabsTrigger value="columns" icon={Columns3} accessibilityLabel="Columns" />
                <TabsTrigger value="calendar" icon={CalendarDays} accessibilityLabel="Calendar" />
              </TabsList>
            </Tabs>
          </DemoSection>
        </View>

        {/* A vertical list: the tabs stack in a column, the panel sits beside them, and Up and
            Down move between the tabs. A vertical list always stays drawn, system or not. */}
        <View style={sectionSurface({ padded: true })}>
          <DemoSection title="Vertical · list beside the panel" axis="block">
            <Tabs
              orientation="vertical"
              value={side()}
              onValueChange={(value) => {
                side.set(value);
                log(`${value} chosen`);
              }}
            >
              <TabsList>
                {sections.map((s) => (
                  <TabsTrigger value={s.id}>{s.label}</TabsTrigger>
                ))}
              </TabsList>
              {sections.map((s) => (
                <TabsContent value={s.id} style={{ flex: 1 }}>
                  <Text style={{ color: ui().text }}>{`${s.label}: ${s.rows.length} rows`}</Text>
                </TabsContent>
              ))}
            </Tabs>
          </DemoSection>
        </View>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
