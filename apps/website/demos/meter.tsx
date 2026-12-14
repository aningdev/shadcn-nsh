// A meter: a reading on a scale of its own, its tone saying where the reading stands against the
// thresholds the app gives it. The scene is a battery the reader pushes between its regions, a
// disk that is a share of 256 GB, and a rail the app thins.
import { mount, signal, Text, View } from "nsh";

import { Button } from "@/packages/ui/button";
import { Meter, MeterLabel, MeterValue } from "@/packages/ui/meter";

import { DemoCard, DemoPage, DemoSection } from "./kit";
import { controlSize } from "./look";
import { ui } from "./stage";

/** Readings that stand in each of the battery's regions: below `low`, between, above `high`. */
const BATTERY = [
  { label: "12%", value: 12 },
  { label: "54%", value: 54 },
  { label: "97%", value: 97 },
];

function App() {
  const battery = signal(12);
  return (
    <DemoPage title="Meter">
      <Text style={{ color: ui().muted }}>
        {"A reading on a scale of its own, its tone saying whether it stands well on that scale."}
      </Text>

      <DemoCard>
        <DemoSection title="A label and a value" axis="block">
          <Meter value={72} accessibilityLabel="Disk">
            <MeterLabel>Disk</MeterLabel>
            <MeterValue />
          </Meter>
          <Text style={{ fontSize: controlSize.detail, color: ui().muted }}>
            {"The value is the reading as its share of the bar: 72 of 0 to 100, said as 72%."}
          </Text>
        </DemoSection>

        <DemoSection title="Thresholds" axis="block">
          <Meter value={battery()} low={20} high={90} optimum={100} accessibilityLabel="Battery">
            <MeterLabel>Battery</MeterLabel>
            <MeterValue />
          </Meter>
          <View class="flex-row gap-2">
            {BATTERY.map((reading) => (
              <Button variant="secondary" size="sm" onPress={() => battery.set(reading.value)}>
                {reading.label}
              </Button>
            ))}
          </View>
          <Text style={{ fontSize: controlSize.detail, color: ui().muted }}>
            {"Full is the good end here: below 20 is bad, 20 to 90 is fair, 90 and up is good."}
          </Text>
        </DemoSection>

        <DemoSection title="A scale of the app's own" axis="block">
          <Meter value={212} max={256} accessibilityLabel="Photos">
            <MeterLabel>Photos</MeterLabel>
            <MeterValue>212 GB of 256 GB</MeterValue>
          </Meter>
          <Meter value={9} min={6} max={12} accessibilityLabel="Seats">
            <MeterLabel>Seats</MeterLabel>
            <MeterValue>9 of 12 in use</MeterValue>
          </Meter>
        </DemoSection>

        <DemoSection title="A thinner rail" axis="block">
          <Meter value={35} height={4} accessibilityLabel="Profiles">
            <MeterLabel>Profiles</MeterLabel>
            <MeterValue />
          </Meter>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

mount(App);
