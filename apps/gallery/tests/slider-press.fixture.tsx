import { control, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import { Slider } from "../../../packages/ui";

selectTheme(apple);

/** The theme's thumb, as the page reads it: the size it rests at and the size a press asks for. */
function thumbLine() {
  const thumb = control("slider");
  return `${thumb.thumbWidth}x${thumb.thumbHeight}|${thumb.thumbDraggingWidth}x${thumb.thumbDraggingHeight}`;
}

/** Apple's touch thumb: a wide one on a horizontal rail, its axes swapped on a vertical one. */
function App() {
  return (
    <View style={{ padding: 24, gap: 16, alignItems: "flex-start" }}>
      <Slider accessibilityLabel="Horizontal" defaultValue={40} style={{ width: 200 }} />
      <Slider accessibilityLabel="Vertical" axis="vertical" defaultValue={40} />
      <Text>{`thumb=${thumbLine()}`}</Text>
    </View>
  );
}

mount(App);
