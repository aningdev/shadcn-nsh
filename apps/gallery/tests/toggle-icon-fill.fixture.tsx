// A pressed `tint` toggle's glyph met its `fill`: the same scene twice, so a screenshot test can
// see that only `iconFill` fills the star. A headless run has no picture and skips the comparison.
import { Star } from "lucide";
import { mount, View } from "nsh";

import { Toggle } from "../../../packages/ui";

function App() {
  return (
    <View testID="page" style={{ gap: 8, padding: 12 }}>
      <Toggle
        testID="star"
        variant="tint"
        pressed
        icon={Star}
        iconFill
        accessibilityLabel="Starred"
        style={{ alignSelf: "flex-start" }}
      />
    </View>
  );
}

mount(App);
