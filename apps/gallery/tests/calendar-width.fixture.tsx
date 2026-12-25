// A calendar three ways, each on a month of its own: at its content's width, at a wider one it is given, and in a narrow column.
import { mount, View } from "nsh";

import { Calendar } from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 20, padding: 20 }}>
      <View testID="own" style={{ alignSelf: "flex-start" }}>
        <Calendar value="2026-12-24" />
      </View>
      <View testID="given" style={{ width: 420 }}>
        <Calendar value="2026-11-24" />
      </View>
      <View testID="narrow" style={{ width: 180 }}>
        <Calendar value="2026-10-24" />
      </View>
    </View>
  );
}

mount(App);
