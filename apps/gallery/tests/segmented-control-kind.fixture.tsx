import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { SegmentedControl, SegmentedControlItem } from "../../../packages/ui";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <SegmentedControl defaultValue="a">
        <SegmentedControlItem testID="kind-segment" value="a">
          {swapped() ? <Text>Element segment</Text> : "String segment"}
        </SegmentedControlItem>
      </SegmentedControl>
    </View>
  );
}

mount(App);
