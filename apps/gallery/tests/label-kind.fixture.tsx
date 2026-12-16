import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { Label } from "../../../packages/ui";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <Label testID="kind-label">{swapped() ? <Text>Element label</Text> : "String label"}</Label>
    </View>
  );
}

mount(App);
