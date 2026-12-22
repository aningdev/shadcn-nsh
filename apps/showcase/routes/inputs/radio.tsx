import { colors } from "@shadcn-nsh/theme";
// Radio: the official gallery's scenes (`references/nsh/examples/gallery/demos/Controls.tsx`,
// `Plans`, `Delivery`) with this library's parts — a plan picker of rows, and delivery options as
// choice cards whose whole surface is the radio.
import { signal, Text, View } from "nsh";

import { Button } from "@/packages/ui/button";
import { listRow, RowDivider, RowGroup } from "@/packages/ui/lib/rows";
import { RadioGroupItem, RadioGroup, RadioRing } from "@/packages/ui/radio-group";

import { Caption, DemoCard, DemoPage, DemoRow, RowLabel } from "../../components/kit";
import { controlSize, narrowWindow } from "../../lib/look";

const SIZES = ["sm", "md", "lg"] as const;

const PLANS = [
  { name: "Free", detail: "One device, 5 GB", price: "$0" },
  { name: "Plus", detail: "Three devices, 200 GB", price: "$3 / mo" },
  { name: "Team", detail: "A shared library, 2 TB", price: "$12 / mo" },
  { name: "Enterprise", detail: "Set up by your organization", price: "—", disabled: true },
];

const SPEEDS: { name: string; detail: string; price: string; disabled?: boolean }[] = [
  { name: "Standard", detail: "In 3 to 5 days", price: "Included" },
  { name: "Express", detail: "Tomorrow", price: "$9" },
  { name: "Same day", detail: "Not in your area", price: "$19", disabled: true },
];

function PlanRow(props: { plan: (typeof PLANS)[number]; selected: boolean }) {
  const row = listRow({
    disabled: () => props.plan.disabled,
    style: { alignItems: "flex-start" },
  });
  return (
    <RadioGroupItem value={props.plan.name} disabled={props.plan.disabled} {...row}>
      <RowDivider row={row} />
      <RowLabel column="terminal" label={props.plan.name} detail={props.plan.detail} />
      <Text
        style={{
          fontSize: controlSize.label,
          color: props.selected ? colors.foreground : colors.mutedForeground,
          fontVariant: ["tabular-nums"],
        }}
      >
        {props.plan.price}
      </Text>
    </RadioGroupItem>
  );
}

export function RadioDemo() {
  const last = signal("—");
  const plan = signal("Plus");
  const speed = signal("Standard");
  const size = signal("md");
  const chosen = () => PLANS.find((p) => p.name === plan())!;

  return (
    <DemoPage title="Radio" note={() => last()}>
      <DemoCard title="Plans" subtitle="A plan picker: one of a small set, all in view">
        <RowGroup>
          <RadioGroup
            accessibilityLabel="Plan"
            value={plan()}
            onValueChange={(value) => {
              plan.set(value);
              last.set(`Plan: ${value}`);
            }}
          >
            <Each of={PLANS} key="index">
              {(p) => <PlanRow plan={p()} selected={plan() === p().name} />}
            </Each>
          </RadioGroup>
        </RowGroup>
        <View style={{ alignItems: "flex-end" }}>
          <Button
            size="sm"
            onPress={() => last.set(`Continue: ${chosen().name}, ${chosen().price}`)}
          >
            {`Continue with ${plan()}`}
          </Button>
        </View>
      </DemoCard>

      <DemoCard title="Choice cards" subtitle="The whole card is the radio">
        <RadioGroup
          accessibilityLabel="Delivery"
          value={speed()}
          onValueChange={(value) => {
            speed.set(value);
            last.set(`Delivery: ${value}`);
          }}
          style={{
            flexDirection: narrowWindow() ? "column" : "row",
            gap: 8,
            alignItems: "stretch",
          }}
        >
          <Each of={SPEEDS}>
            {(d) => (
              <RadioGroupItem
                value={d().name}
                variant="tile"
                indicator={false}
                disabled={d().disabled}
                style={{ gap: 2 }}
              >
                {/* In the card's corner, level with the title's line. */}
                <View style={{ position: "absolute", top: 12, right: 11 }}>
                  <RadioRing on={speed() === d().name} scale={0.8} disabled={d().disabled} />
                </View>
                <Text
                  style={{
                    marginRight: 20,
                    fontSize: controlSize.label,
                    fontWeight: "600",
                    color: colors.foreground,
                  }}
                >
                  {d().name}
                </Text>
                <Text style={{ fontSize: controlSize.detail, color: colors.mutedForeground }}>
                  {d().detail}
                </Text>
                {/* At the tile's foot, so the prices line up across tiles whatever the details' lines. */}
                <Text
                  style={{
                    marginTop: "auto",
                    paddingTop: 8,
                    fontSize: controlSize.label,
                    color: speed() === d().name ? colors.primaryInk : colors.foreground,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {d().price}
                </Text>
              </RadioGroupItem>
            )}
          </Each>
        </RadioGroup>
        <Caption>
          {speed() === "Same day"
            ? "Not in your area: that option takes no press"
            : `${speed()} arrives ${SPEEDS.find((s) => s.name === speed())!.detail.toLowerCase()}`}
        </Caption>
      </DemoCard>

      <DemoCard title="Sizes" subtitle="sm, md and lg radios">
        <DemoRow>
          <RadioGroup
            accessibilityLabel="Radio sizes"
            value={size()}
            onValueChange={(value) => {
              size.set(value);
              last.set(`Size: ${value}`);
            }}
            style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 }}
          >
            <Each of={SIZES}>
              {(s) => (
                <RadioGroupItem value={s()} size={s()}>
                  {s()}
                </RadioGroupItem>
              )}
            </Each>
          </RadioGroup>
        </DemoRow>
      </DemoCard>
    </DemoPage>
  );
}
