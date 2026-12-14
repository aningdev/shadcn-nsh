// The official radio scene (`references/nsh/website/demos/el-radio.tsx`) with this library's parts:
// the billing cycle as a segmented control, the plans as a list of rows with their prices
// (Team locked), and the inspector holding both values beside the log of every change.
import { mount, signal, Text, View } from "nsh";

import { RadioGroupItem, RadioGroup } from "@/packages/ui/radio-group";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";

import { DemoCard, DemoPage, DemoSection, RowDivider, RowLabel } from "./kit";
import { listRow, sectionSurface } from "./look";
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
          <RadioGroup
            accessibilityLabel="Plan"
            value={plan()}
            onValueChange={(value) => {
              plan.set(value);
              log(`${plans.find((p) => p.id === value)?.label} → ${value}`);
            }}
            style={sectionSurface({ padded: true })}
          >
            {plans.map((item, i) => (
              <RadioGroupItem
                value={item.id}
                variant="default"
                disabled={item.locked}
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

mount(App);
