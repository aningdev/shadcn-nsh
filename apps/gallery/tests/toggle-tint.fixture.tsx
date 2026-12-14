// A `tint` toggle's two states, so a test can read the wash on each and the label's ink in both. The
// edge is drawn, not reported headless: `toggle-tint-no-edge.fixture.tsx` is this scene with the
// pressed one's edge taken away, so a screenshot tells the edge is the component's.
import { mount, View } from "nsh";

import { Toggle } from "../../../packages/ui";

function App() {
  return (
    <View testID="page" style={{ gap: 8, padding: 12 }}>
      <Toggle variant="tint" pressed testID="tint-on" style={{ alignSelf: "flex-start" }}>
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
