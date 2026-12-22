// A `tinted` toggle's two states, so a test can read the wash on each and the label's ink in both. The
// edge is drawn, not reported headless: `toggle-tinted-no-edge.fixture.tsx` is this scene with the
// pressed one's edge taken away, so a screenshot tells the edge is the component's.
import { mount, View } from "nsh";

import { Toggle } from "../../../packages/ui";

function App() {
  return (
    <View testID="page" style={{ gap: 8, padding: 12 }}>
      <Toggle variant="tinted" pressed testID="tinted-on" style={{ alignSelf: "flex-start" }}>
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
