import { selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import { sliderLook } from "../../../packages/ui";

selectTheme(apple);

/** The thumb `sliderLook` draws: its class carries the press's per-axis scales. */
function Thumb(props: { vertical?: boolean }) {
  const look = () => sliderLook({ vertical: props.vertical });
  return (
    <View
      testID={props.vertical ? "vertical" : "horizontal"}
      class={look().thumbClass}
      style={look().thumbStyle}
    />
  );
}

function App() {
  const horizontal = () => sliderLook();
  const vertical = () => sliderLook({ vertical: true });
  return (
    <View style={{ padding: 24, gap: 16, alignItems: "flex-start" }}>
      <Thumb />
      <Thumb vertical />
      <Text>{() => `horizontal=${horizontal().thumbClass}`}</Text>
      <Text>{() => `vertical=${vertical().thumbClass}`}</Text>
    </View>
  );
}

mount(App);
