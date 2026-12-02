import { mount, signal, Text, View } from "nsh";
import { ColorPicker } from "nsh/base";

import {
  ColorArea,
  ColorPanel,
  ColorSlider,
  type ColorFormat,
} from "../../../packages/ui/color-picker";

/** A custom layout of the area, two sliders and the fields, reporting every change, the one it ends
 * at, and the format the fields' menu picks. */
function App() {
  const value = signal("#3366ccff");
  const ended = signal("—");
  const format = signal<ColorFormat>("hex");
  const reported = signal("—");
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
          <ColorPanel
            name="Fields"
            value={value()}
            format={format()}
            onFormatChange={({ format: next }) => {
              format.set(next);
              reported.set(next);
            }}
          />
        </View>
      </ColorPicker>
      <Text testID="value">{() => value()}</Text>
      <Text testID="ended">{() => ended()}</Text>
      <Text testID="format">{() => reported()}</Text>
    </View>
  );
}

mount(App);
