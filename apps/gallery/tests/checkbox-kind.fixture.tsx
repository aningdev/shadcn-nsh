import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { Checkbox } from "../../../packages/ui";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <Checkbox testID="kind-checkbox">
        {swapped() ? <Text>Element checkbox</Text> : "String checkbox"}
      </Checkbox>
    </View>
  );
}

mount(App);
