import { mount, signal, Text, View } from "nsh";

import { NumberInput } from "../../../packages/ui";

function App() {
  const steps = signal<"split" | "pair">("pair");
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{() => `steps ${steps()}`}</Text>
      <NumberInput
        testID="qty"
        accessibilityLabel="Quantity"
        defaultValue={3}
        min={0}
        max={99}
        steps={steps()}
      />
      <Text onPress={() => steps.set(steps() === "pair" ? "split" : "pair")}>Rearrange</Text>
    </View>
  );
}

mount(App);
