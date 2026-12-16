import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { Toggle } from "../../../packages/ui";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <Toggle testID="kind-toggle">
        {swapped() ? <Text>Element toggle</Text> : "String toggle"}
      </Toggle>
    </View>
  );
}

mount(App);
