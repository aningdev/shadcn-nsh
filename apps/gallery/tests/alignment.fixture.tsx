// The alignment board with the default theme and apple a press away, plus role probes the test
// reads alongside the drawn heights and fills.
import { activeSpec, control, currentTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import { Button } from "../../../packages/ui";
import { AlignmentBoard } from "../alignment";

function App() {
  return (
    <View style={{ padding: 12, gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <Button onPress={() => selectTheme(null)}>Theme build-time</Button>
        <Button onPress={() => selectTheme(apple)}>Theme apple</Button>
      </View>
      <Text testID="theme">{`theme:${currentTheme() ?? "build-time"}`}</Text>
      <Text testID="field-role">
        {`field:${control("field").radius}|${control("field").width}|${control("field").trigger}`}
      </Text>
      <Text testID="feedback">{`feedback:${activeSpec().feedback.disabled.contentOpacity}`}</Text>
      <AlignmentBoard />
    </View>
  );
}

mount(App);
