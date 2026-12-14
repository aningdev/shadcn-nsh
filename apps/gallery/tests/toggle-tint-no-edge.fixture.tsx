// The scene of `toggle-tint.fixture.tsx` with the pressed toggle's edge set transparent: everything
// else is the same, so a screenshot that differs proves the tinted toggle draws its edge.
import { mount, View } from "nsh";

import { Toggle } from "../../../packages/ui";

function App() {
  return (
    <View testID="page" style={{ gap: 8, padding: 12 }}>
      <Toggle
        variant="tint"
        pressed
        testID="tint-on"
        style={{ alignSelf: "flex-start", borderColor: "transparent" }}
      >
        {"tint on"}
      </Toggle>
      <Toggle variant="tint" testID="tint-off" style={{ alignSelf: "flex-start" }}>
        {"tint off"}
      </Toggle>
      <Toggle variant="outline" pressed testID="outline-on" style={{ alignSelf: "flex-start" }}>
        {"outline on"}
      </Toggle>
    </View>
  );
}

mount(App);
