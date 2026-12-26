// A slider over large numbers with a fraction, as a time in seconds has.
import { mount, signal, Text, View } from "nsh";

import { Slider } from "../../../packages/ui";

function App() {
  const value = signal(1_700_000_000.25);
  return (
    <View style={{ gap: 12, padding: 12 }}>
      <Text>{`value:${value()}`}</Text>
      <Slider
        accessibilityLabel="Time"
        min={1_700_000_000.25}
        max={1_700_000_010.25}
        step={1}
        value={value()}
        onValueChange={(next) => value.set(next)}
        style={{ width: 200 }}
      />
    </View>
  );
}

mount(App);
