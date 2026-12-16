import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { Combobox, ComboboxContent, ComboboxItem, ComboboxTrigger } from "../../../packages/ui";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <Combobox>
        <ComboboxTrigger testID="kind-combo">
          {swapped() ? <Text>Element combo</Text> : "String combo"}
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxItem value="apple">Apple</ComboboxItem>
        </ComboboxContent>
      </Combobox>
    </View>
  );
}

mount(App);
