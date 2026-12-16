import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../packages/ui";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8, width: 280 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <Select>
        <SelectTrigger testID="kind-select" accessibilityLabel="Kind select">
          {swapped() ? <SelectValue placeholder="Element select" /> : "String select"}
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Apple</SelectItem>
        </SelectContent>
      </Select>
    </View>
  );
}

mount(App);
