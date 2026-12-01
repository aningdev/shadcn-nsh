import { mount, signal, Text, View } from "nsh";
import { ColorPicker } from "nsh/base";

import { ColorArea, ColorSlider } from "../../../packages/ui/color-picker";

/** A custom layout of the area and two sliders, reporting every change and the one it ends at. */
function App() {
  const value = signal("#3366ccff");
  const ended = signal("—");
  return (
    <View style={{ padding: 24, gap: 12, alignItems: "flex-start" }}>
      <ColorPicker
        value={value()}
        onChange={({ value: next }) => value.set(next)}
        onChangeEnd={({ formatted }) => ended.set(formatted)}
      >
        <View style={{ width: 220, gap: 8 }}>
          <ColorArea accessibilityLabel="Custom area" testID="area" />
          <ColorSlider channel="hue" accessibilityLabel="Custom hue" testID="hue" />
          {/* The caller's style goes over the look's 16-point height. */}
          <ColorSlider
            channel="alpha"
            accessibilityLabel="Custom alpha"
            testID="alpha"
            style={{ height: 24 }}
          />
        </View>
      </ColorPicker>
      <Text testID="value">{() => value()}</Text>
      <Text testID="ended">{() => ended()}</Text>
    </View>
  );
}

mount(App);
