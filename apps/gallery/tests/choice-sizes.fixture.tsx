import { mount, View } from "nsh";

import { Checkbox, RadioGroupItem } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 16 }}>
        <Checkbox testID="box-sm" size="sm" checked />
        <RadioGroupItem checked value="sm" size="sm" testID="radio-sm" />
      </View>
      <View style={{ flexDirection: "row", gap: 16 }}>
        <Checkbox testID="box-default" size="default" checked />
        <RadioGroupItem checked value="default" size="default" testID="radio-default" />
      </View>
      <View style={{ flexDirection: "row", gap: 16 }}>
        <Checkbox testID="box-lg" size="lg" checked />
        <RadioGroupItem checked value="lg" size="lg" testID="radio-lg" />
      </View>
    </View>
  );
}

mount(App);
