import { control, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { Slider } from "../../../packages/ui";

selectTheme(winui);

/**
 * The theme's ringed knob, as the page reads it: the shared ring's three widths, the dot they leave
 * inside the thumb's disc (the disc less twice the ring), and the dot's colour.
 */
function dotLine() {
  const dot = control("indicator");
  if (dot.color === null) return "none";
  const inner = dot.dot(control("slider").knobWidth);
  return `${dot.inset}/${dot.hover}/${dot.pressed}|${inner.size}/${inner.hover}/${inner.pressed}|${dot.color}`;
}

/**
 * The WinUI slider itself: the disc is the thumb's size and its border, the dot the fill the border
 * leaves open, so one view carries both.
 */
function App() {
  return (
    <View style={{ padding: 24, gap: 16, alignItems: "flex-start" }}>
      <Slider
        testID="slider"
        accessibilityLabel="Slider"
        defaultValue={40}
        style={{ width: 200 }}
      />
      <Text>{`dot=${dotLine()}`}</Text>
    </View>
  );
}

mount(App);
