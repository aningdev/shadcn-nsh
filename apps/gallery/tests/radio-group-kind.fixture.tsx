import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { RadioGroup, RadioGroupItem } from "../../../packages/ui";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <RadioGroup defaultValue="a">
        <RadioGroupItem testID="kind-radio" value="a">
          {swapped() ? <Text>Element radio</Text> : "String radio"}
        </RadioGroupItem>
      </RadioGroup>
    </View>
  );
}

mount(App);
