import { selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { RadioGroupItem, radioDotEdge } from "../../../packages/ui";

selectTheme(winui);

function App() {
  return (
    <View style={{ padding: 24, gap: 16 }}>
      {/* The radio's own dot, which the test measures as it is drawn. */}
      <RadioGroupItem checked testID="radio" accessibilityLabel="Dot" />
      <Text>{() => `edge=${JSON.stringify(radioDotEdge())}`}</Text>
    </View>
  );
}

mount(App);
