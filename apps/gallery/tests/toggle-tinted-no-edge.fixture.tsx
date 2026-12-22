// The scene of `toggle-tinted.fixture.tsx` with the pressed toggle's edge set transparent: everything
// else is the same, so a screenshot that differs proves the tinted toggle draws its edge.
import { mount, View } from "nsh";

import { Toggle } from "../../../packages/ui";

function App() {
  return (
    <View testID="page" style={{ gap: 8, padding: 12 }}>
      <Toggle
        variant="tinted"
        pressed
        testID="tinted-on"
        style={{ alignSelf: "flex-start", borderColor: "transparent" }}
      >
        {"tinted on"}
      </Toggle>
      <Toggle variant="tinted" testID="tinted-off" style={{ alignSelf: "flex-start" }}>
        {"tinted off"}
      </Toggle>
      <Toggle variant="outline" pressed testID="outline-on" style={{ alignSelf: "flex-start" }}>
        {"outline on"}
      </Toggle>
    </View>
  );
}

mount(App);
