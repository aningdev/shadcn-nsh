import { colors, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { radioDotClass, radioDotEdge } from "../../../packages/ui";

selectTheme(winui);

function App() {
  return (
    <View style={{ padding: 24, gap: 16 }}>
      {/* The dot's classes inside a row, so the test can measure what the radio's row does. */}
      <View
        testID="row"
        class="group"
        style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}
      >
        <View
          testID="dot"
          class={radioDotClass()}
          style={{ ...radioDotEdge(), backgroundColor: colors.primaryForeground }}
        />
      </View>
      <Text>{() => `edge=${JSON.stringify(radioDotEdge())}`}</Text>
      <Text>{() => `dot=${radioDotClass()}`}</Text>
    </View>
  );
}

mount(App);
