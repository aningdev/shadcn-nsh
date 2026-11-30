import { selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { Slider, sliderLook } from "../../../packages/ui";

selectTheme(winui);

/**
 * The thumb `sliderLook` draws, on one view with its class and its style as the slider's thumb
 * takes them: the disc is its border, and the view inside fills what the border leaves, the dot.
 */
function Thumb() {
  const look = () => sliderLook();
  return (
    <View testID="disc" class={look().thumbClass} style={look().thumbStyle}>
      <View testID="dot" style={{ flex: 1, alignSelf: "stretch" }} />
    </View>
  );
}

function App() {
  const look = () => sliderLook();
  return (
    <View style={{ padding: 24, gap: 16, alignItems: "flex-start" }}>
      <Slider defaultValue={40} style={{ width: 200 }} />
      <Thumb />
      <Text>{() => `thumb=${look().thumbClass}`}</Text>
    </View>
  );
}

mount(App);
