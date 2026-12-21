// The official radio scene (`references/nsh/website/demos/el-radio.tsx`) with this library's parts:
// the billing cycle as a segmented control, the plans as a list of rows with their prices
// (Team locked), and the inspector holding both values beside the log of every change.
import { signal, Text, View } from "nsh";

import { listRow, RowDivider, RowGroup } from "@/packages/ui/lib/rows";
import { RadioGroupItem, RadioGroup } from "@/packages/ui/radio-group";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection, RowLabel } from "./kit";
import { sectionSurface } from "./look";
import { desktop, Log, Panel, Split, ui } from "./stage";

const plans = [
  { id: "starter", label: "Starter", detail: "1 project · 5 GB", price: "Free" },
  { id: "pro", label: "Pro", detail: "Unlimited projects · 100 GB", price: "$12" },
  { id: "team", label: "Team", detail: "Shared workspace · 1 TB", price: "$40", locked: true },
];
const cycles = ["Monthly", "Yearly"];

function PlanRow(props: { item: (typeof plans)[number]; plan: () => string }) {
  const row = listRow({ disabled: () => props.item.locked });
  return (
    <RadioGroupItem value={props.item.id} variant="default" disabled={props.item.locked} {...row}>
      <RowDivider row={row} />
      <RowLabel label={props.item.label} detail={props.item.detail} />
      <Text
        style={{
          fontSize: 13,
          fontVariant: ["tabular-nums"],
          color: props.plan() === props.item.id ? ui().text : ui().muted,
        }}
      >
        {props.item.price}
      </Text>
    </RadioGroupItem>
  );
}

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
          {/* The cycle, as a segmented control: one plate, its value the cycle. */}
          <SegmentedControl
            accessibilityLabel="Billing cycle"
            value={cycle()}
            onValueChange={(next) => {
              cycle.set(next);
              log(`${next} → checked`);
            }}
          >
            {cycles.map((c) => (
              <SegmentedControlItem value={c}>{c}</SegmentedControlItem>
            ))}
          </SegmentedControl>

          {/* The plans, each row the radio: a ring that lights up, its dot growing in. The group
              owns what is checked; the app sets it from the plans it knows. */}
          <RowGroup>
            <RadioGroup
              accessibilityLabel="Plan"
              value={plan()}
              onValueChange={(value) => {
                plan.set(value);
                log(`${plans.find((p) => p.id === value)?.label} → ${value}`);
              }}
              style={sectionSurface({ padded: true })}
            >
              {plans.map((item) => (
                <PlanRow item={item} plan={plan} />
              ))}
            </RadioGroup>
          </RowGroup>
        </View>
      </Split>

      {/* The other shape of a radio: a choice card, its whole surface the control (`variant="tile"`). */}
      <DemoCard>
        <DemoSection title="Tile">
          <RadioGroup
            accessibilityLabel="Billing cycle"
            value={cycle()}
            onValueChange={(value) => {
              cycle.set(value);
              log(`${value} → checked`);
            }}
          >
            <View style={{ flex: 1, flexDirection: "row", gap: 8 }}>
              {cycles.map((c) => (
                <RadioGroupItem value={c} variant="tile">
                  {c}
                </RadioGroupItem>
              ))}
            </View>
          </RadioGroup>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
