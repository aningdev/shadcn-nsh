import { control, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import { Slider } from "../../../packages/ui";

selectTheme(apple);

/** The theme's knob, as the page reads it: the size it rests at and the size a press asks for. */
function knobLine() {
  const knob = control("slider");
  return `${knob.knobWidth}x${knob.knobHeight}|${knob.knobPressedWidth}x${knob.knobPressedHeight}`;
}

/** Apple's touch knob: a wide one on a horizontal rail, its axes swapped on a vertical one. */
function App() {
  return (
    <View style={{ padding: 24, gap: 16, alignItems: "flex-start" }}>
      <Slider accessibilityLabel="Horizontal" defaultValue={40} style={{ width: 200 }} />
      <Slider accessibilityLabel="Vertical" axis="vertical" defaultValue={40} />
      <Text>{`knob=${knobLine()}`}</Text>
    </View>
  );
}

mount(App);
