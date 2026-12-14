// Gallery fixture for meter: a reading with its label, its value's own text, a range that is not
// 0 to 100, readings past the ends of their range, a thickness of the app's, and the three regions
// a meter's thresholds cut.
import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { Meter, MeterLabel, MeterValue } from "../../../packages/ui";

function App() {
  const used = signal(35);
  return (
    <View>
      <Meter testID="meter" value={used()} accessibilityLabel="Storage">
        <MeterLabel>Storage</MeterLabel>
        <MeterValue />
      </Meter>
      <Meter testID="plain" value={35} />
      <Meter testID="range" value={50} min={0} max={200} accessibilityLabel="Range">
        <MeterValue />
      </Meter>
      <Meter testID="over" value={150} accessibilityLabel="Over">
        <MeterValue />
      </Meter>
      <Meter testID="under" value={-40} accessibilityLabel="Under">
        <MeterValue />
      </Meter>
      <Meter testID="owned" value={30} height={10} accessibilityLabel="Owned">
        <MeterValue>3 of 10 seats</MeterValue>
      </Meter>
      <Meter
        testID="bands"
        value={14}
        low={20}
        high={90}
        optimum={100}
        accessibilityLabel="Battery"
      >
        <MeterLabel>Battery</MeterLabel>
        <MeterValue />
      </Meter>
      <BaseButton onPress={() => used.set(78)}>
        <Text>More</Text>
      </BaseButton>
    </View>
  );
}

mount(App);
