// The scene of `toggle-icon-fill.fixture.tsx` with the glyph stroked only: without `iconFill` a
// pressed toggle's icon keeps its outline, so the two screenshots differ in the star alone.
import { Star } from "lucide";
import { mount, View } from "nsh";

import { Toggle } from "../../../packages/ui";

function App() {
  return (
    <View testID="page" style={{ gap: 8, padding: 12 }}>
      <Toggle
        testID="star"
        variant="tinted"
        pressed
        icon={Star}
        accessibilityLabel="Starred"
        style={{ alignSelf: "flex-start" }}
      />
    </View>
  );
}

mount(App);
