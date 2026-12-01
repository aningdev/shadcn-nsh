// The official radio scene (`references/nsh/website/demos/el-radio.tsx`) with this library's parts:
// the billing cycle as a tab list without panels, the plans as a list of rows with their prices
// (Team locked), and the inspector holding both values beside the log of every change.
import { mount, signal, Text, View } from "nsh";

import { listRow, RowDivider, RowLabel } from "@/packages/ui/lib/rows";
import { sectionSurface } from "@/packages/ui/lib/surface";
import { RadioGroupItem, RadioGroup } from "@/packages/ui/radio-group";
import { Tabs, TabsList, TabsTrigger } from "@/packages/ui/tabs";

import { DemoCard, DemoPage, DemoSection } from "./kit";
import { desktop, Log, Panel, Split, ui } from "./stage";

const plans = [
  { id: "starter", label: "Starter", detail: "1 project · 5 GB", price: "Free" },
  { id: "pro", label: "Pro", detail: "Unlimited projects · 100 GB", price: "$12" },
  { id: "team", label: "Team", detail: "Shared workspace · 1 TB", price: "$40", locked: true },
];
const cycles = ["Monthly", "Yearly"];

function App() {
  const plan = signal("pro");
  const cycle = signal("Monthly");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 3));

  return (
    <DemoPage title="Radio">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click an option, or Tab to a group and move with the arrow keys"
          : "Tap an option: its label checks it too"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              <Text style={{ fontSize: 13, color: ui().text }}>{`${plan()} · ${cycle()}`}</Text>
            </Panel>
            <Log title={`change · ${plan()}, ${cycle()}`} lines={events()} minHeight={76} />
          </>
        }
      >
        <View style={{ gap: 14 }}>
          {/* A segmented choice: a tab list without panels, its value the cycle. */}
          <Tabs
            value={cycle()}
            onChange={({ value: next }) => {
              cycle.set(next);
              log(`${next} → checked`);
            }}
          >
            <TabsList>
              {cycles.map((c) => (
                <TabsTrigger value={c}>{c}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* The plans, each row the radio: a ring that lights up, its dot growing in. */}
          <RadioGroup style={sectionSurface({ padded: true })}>
            {plans.map((item, i) => (
              <RadioGroupItem
                variant="default"
                checked={plan() === item.id}
                disabled={item.locked}
                onChange={({ checked }) => {
                  plan.set(item.id);
                  log(`${item.label} → ${checked}`);
                }}
                {...listRow({ first: i === 0, disabled: () => item.locked })}
              >
                <RowDivider show={i > 0} />
                <RowLabel label={item.label} detail={item.detail} />
                <Text
                  style={{
                    fontSize: 13,
                    fontVariant: ["tabular-nums"],
                    color: plan() === item.id ? ui().text : ui().muted,
                  }}
                >
                  {item.price}
                </Text>
              </RadioGroupItem>
            ))}
          </RadioGroup>
        </View>
      </Split>

      {/* The other shape of a radio: a choice card, its whole surface the control (`variant="tile"`). */}
      <DemoCard>
        <DemoSection title="Tile">
          <View style={{ flex: 1, flexDirection: "row", gap: 8 }}>
            {cycles.map((c) => (
              <RadioGroupItem
                variant="tile"
                checked={cycle() === c}
                onChange={({ checked }) => {
                  if (checked) cycle.set(c);
                  log(`${c} → ${checked}`);
                }}
              >
                {c}
              </RadioGroupItem>
            ))}
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

mount(App);
