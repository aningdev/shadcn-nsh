import { mount, View } from "nsh";

import { Stat, StatGroup } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, width: 320 }}>
      <StatGroup testID="group">
        <Stat testID="latency" label="Latency" value="42" unit="ms" note="p95" />
        <Stat testID="uptime" label="Uptime" value="99.9" unit="%" tone="success" />
        <Stat testID="errors" label="Errors" value="0" tone="destructive" />
      </StatGroup>
    </View>
  );
}

mount(App);
