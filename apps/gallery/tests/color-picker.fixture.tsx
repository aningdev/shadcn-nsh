import { mount, signal, Text, View } from "nsh";

import {
  ColorArea,
  type ColorFormat,
  ColorPanel,
  ColorPicker,
  ColorPopover,
  ColorSlider,
} from "../../../packages/ui/color-picker";

/** A custom layout of the area, two sliders and the fields, reporting every change, the one it ends
 * at, and the format the fields' menu picks: the root owns the color, the panel reads it. */
function App() {
  const value = signal("#3366ccff");
  const ended = signal("—");
  const format = signal<ColorFormat>("hex");
  const reported = signal("—");
  return (
    <View style={{ padding: 24, gap: 12, alignItems: "flex-start" }}>
      <ColorPicker
        value={value()}
        format={format()}
        onValueChange={({ value: next }) => value.set(next)}
        onValueCommit={({ formatted }) => ended.set(formatted)}
        onFormatChange={(next) => {
          format.set(next);
          reported.set(next);
        }}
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
          <ColorPanel name="Fields" />
        </View>
      </ColorPicker>
      <Text testID="value">{() => value()}</Text>
      <Text testID="ended">{() => ended()}</Text>
      <Text testID="format">{() => reported()}</Text>
      <ColorPopover name="Accent" testID="accent" />
    </View>
  );
}

mount(App);
