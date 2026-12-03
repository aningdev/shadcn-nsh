import { control, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { RadioGroupItem } from "../../../packages/ui";

selectTheme(winui);

/** The stroke the checked dot is drawn with: the shared `indicator`'s edge, in one color all round. */
const edgeLine = () => {
  const edge = control("indicator").edge;
  return JSON.stringify(edge === null ? {} : { borderWidth: edge.width, borderColor: edge.color });
};

function App() {
  return (
    <View style={{ padding: 24, gap: 16 }}>
      {/* The radio's own dot, which the test measures as it is drawn. */}
      <RadioGroupItem checked testID="radio" accessibilityLabel="Dot" />
      <Text>{() => `edge=${edgeLine()}`}</Text>
    </View>
  );
}

mount(App);
