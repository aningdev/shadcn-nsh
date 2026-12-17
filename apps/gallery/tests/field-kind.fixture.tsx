import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { FieldSeparator } from "../../../packages/ui";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <FieldSeparator testID="kind-separator">
        {swapped() ? <Text>Element separator</Text> : "String separator"}
      </FieldSeparator>
    </View>
  );
}

mount(App);
