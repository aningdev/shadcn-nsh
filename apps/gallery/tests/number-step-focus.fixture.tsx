import { mount, signal, Text, View } from "nsh";

import { NumberInput } from "../../../packages/ui";

function App() {
  const focused = signal(false);
  const value = signal<number | null>(3);
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <NumberInput
        testID="qty"
        accessibilityLabel="Quantity"
        value={value()}
        onValueChange={(next) => value.set(next)}
        min={0}
        max={99}
        onFocus={() => focused.set(true)}
        onBlur={() => focused.set(false)}
        incrementButton={<Text>Up</Text>}
      />
      <Text>{() => `value ${value()} focused ${focused()}`}</Text>
    </View>
  );
}

mount(App);
